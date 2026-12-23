from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from apps.academics.models import Subject
from apps.academics.views import filter_subjects_by_branch
from apps.questions.models import Question, StudentAttempt, Bookmark
from apps.questions.serializers import (
    QuestionListSerializer,
    QuestionDetailSerializer,
    StudentAttemptSerializer,
    BookmarkSerializer,
)
from apps.students.views import _get_current_student_profile


@api_view(["GET"])
@permission_classes([AllowAny])
def practice_questions_list(request):
    """
    Returns filtered questions for practice or PYQ archive.
    Supports strict branch/paper, subject, topic, type, difficulty, year, and search filters.
    Strips correct answers and explanations for exam integrity.
    """
    student_profile = _get_current_student_profile(request)
    queryset = Question.objects.select_related("topic", "topic__subject", "topic__subject__branch").all()

    branch_param = request.GET.get("branch")
    paper_param = request.GET.get("paper")
    if branch_param or paper_param:
        scoped_subjects = filter_subjects_by_branch(
            Subject.objects.filter(is_active=True, is_published=True),
            branch_param,
            paper_param,
        )
        queryset = queryset.filter(topic__subject__in=scoped_subjects)

    # Filters
    subject_slug = request.GET.get("subject")
    if subject_slug:
        queryset = queryset.filter(topic__subject__slug=subject_slug)

    topic_slug = request.GET.get("topic")
    if topic_slug:
        queryset = queryset.filter(topic__slug=topic_slug).order_by("created_at", "id")

    question_type = request.GET.get("type")
    if question_type:
        queryset = queryset.filter(question_type=question_type.upper())

    difficulty = request.GET.get("difficulty")
    if difficulty:
        queryset = queryset.filter(difficulty__iexact=difficulty)

    is_pyq = request.GET.get("is_pyq")
    if is_pyq is not None:
        queryset = queryset.filter(is_pyq=is_pyq.lower() in ("true", "1", "yes"))

    pyq_year = request.GET.get("year")
    if pyq_year:
        queryset = queryset.filter(pyq_year=int(pyq_year))

    search_q = (request.GET.get("search") or "").strip()
    if search_q:
        queryset = queryset.filter(
            Q(statement__icontains=search_q)
            | Q(topic__name__icontains=search_q)
            | Q(topic__subject__name__icontains=search_q)
        )

    sort_param = request.GET.get("sort")
    if sort_param == "recent":
        queryset = queryset.order_by("-created_at")

    limit_param = request.GET.get("limit")
    if limit_param and limit_param.isdigit():
        queryset = queryset[: max(1, min(int(limit_param), 50))]

    serializer = QuestionListSerializer(
        queryset,
        many=True,
        context={"student_profile": student_profile}
    )
    return Response(serializer.data)


@api_view(["GET"])
@permission_classes([AllowAny])
def question_filters_meta(request):
    """
    Returns available subjects and PYQ years scoped to the requested branch.
    """
    branch_param = request.GET.get("branch")
    paper_param = request.GET.get("paper")
    is_pyq_param = request.GET.get("is_pyq")

    scoped_subjects = filter_subjects_by_branch(
        Subject.objects.filter(is_active=True, is_published=True).order_by("order_index", "name"),
        branch_param,
        paper_param,
    )
    questions_qs = Question.objects.filter(topic__subject__in=scoped_subjects)
    if is_pyq_param is not None:
        questions_qs = questions_qs.filter(is_pyq=is_pyq_param.lower() in ("true", "1", "yes"))

    years = list(
        questions_qs.exclude(pyq_year__isnull=True)
        .values_list("pyq_year", flat=True)
        .distinct()
        .order_by("-pyq_year")
    )
    return Response(
        {
            "subjects": [{"id": s.id, "name": s.name, "slug": s.slug} for s in scoped_subjects],
            "years": years,
            "difficulties": ["Easy", "Medium", "Hard"],
            "types": ["MCQ", "MSQ", "NAT"],
        },
        status=status.HTTP_200_OK,
    )


@api_view(["POST"])
@permission_classes([AllowAny])
def submit_question_answer(request, question_id):
    """
    Evaluates student answer according to official GATE marking criteria.
    Saves attempt record and returns correctness, marks, and detailed solution.
    """
    student_profile = _get_current_student_profile(request)
    question = get_object_or_404(Question, id=question_id)

    selected_answer = request.data.get("selected_answer")
    time_taken_seconds = int(request.data.get("time_taken_seconds", 0))

    if selected_answer is None:
        return Response(
            {"error": "selected_answer is required."},
            status=status.HTTP_400_BAD_REQUEST
        )

    is_correct = False
    marks_awarded = 0.0

    # 1. Multiple Choice Question (Single Option)
    if question.question_type == "MCQ":
        try:
            is_correct = int(selected_answer) == int(question.correct_answer)
        except (ValueError, TypeError):
            is_correct = False

        if is_correct:
            marks_awarded = float(question.marks)
        else:
            marks_awarded = -float(question.negative_mark)

    # 2. Multiple Select Question (One or more options, no negative marks)
    elif question.question_type == "MSQ":
        try:
            student_selection = sorted([int(x) for x in selected_answer]) if isinstance(selected_answer, list) else []
            correct_selection = sorted([int(x) for x in question.correct_answer]) if isinstance(question.correct_answer, list) else []
            is_correct = student_selection == correct_selection
        except (ValueError, TypeError):
            is_correct = False

        marks_awarded = float(question.marks) if is_correct else 0.0

    # 3. Numerical Answer Type (Range/Exact, no negative marks)
    elif question.question_type == "NAT":
        try:
            numeric_val = float(selected_answer)
            if isinstance(question.correct_answer, dict):
                min_val = float(question.correct_answer.get("min", 0.0))
                max_val = float(question.correct_answer.get("max", 0.0))
                is_correct = (min_val <= numeric_val <= max_val)
            else:
                is_correct = abs(numeric_val - float(question.correct_answer)) < 0.001
        except (ValueError, TypeError):
            is_correct = False

        marks_awarded = float(question.marks) if is_correct else 0.0

    # Record or update attempt
    attempt, created = StudentAttempt.objects.update_or_create(
        student=student_profile,
        question=question,
        defaults={
            "selected_answer": selected_answer,
            "is_correct": is_correct,
            "marks_awarded": marks_awarded,
            "time_taken_seconds": time_taken_seconds,
        }
    )

    # Detailed solution payload
    return Response({
        "success": True,
        "is_correct": is_correct,
        "marks_awarded": marks_awarded,
        "correct_answer": question.correct_answer,
        "detailed_explanation": question.detailed_explanation,
        "source_reference": question.source_reference,
        "verification_status": question.verification_status,
        "subtopic": question.subtopic,
        "paper_set": question.paper_set,
        "question_number": question.question_number,
        "message": "Excellent work!" if is_correct else "Concept review recommended.",
        "attempt_id": str(attempt.id),
    })


@api_view(["POST"])
@permission_classes([AllowAny])
def toggle_bookmark(request, question_id):
    """
    Toggles bookmark status on a question for the current student.
    """
    student_profile = _get_current_student_profile(request)
    question = get_object_or_404(Question, id=question_id)

    bookmark = Bookmark.objects.filter(student=student_profile, question=question).first()

    if bookmark:
        bookmark.delete()
        is_bookmarked = False
    else:
        Bookmark.objects.create(student=student_profile, question=question)
        is_bookmarked = True

    return Response({
        "success": True,
        "question_id": str(question.id),
        "is_bookmarked": is_bookmarked,
    })


@api_view(["GET"])
@permission_classes([AllowAny])
def student_bookmarks_list(request):
    """
    Returns all bookmarked questions saved by the student.
    """
    student_profile = _get_current_student_profile(request)
    bookmarks = Bookmark.objects.filter(student=student_profile).select_related(
        "question", "question__topic", "question__topic__subject"
    )
    serializer = BookmarkSerializer(
        bookmarks,
        many=True,
        context={"student_profile": student_profile}
    )
    return Response(serializer.data)

