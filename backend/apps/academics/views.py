from django.db import models
from django.utils import timezone
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from apps.academics.models import Branch, BranchGatePaper, GatePaper, Subject, Topic, TopicProgress
from apps.academics.serializers import GatePaperSerializer, SubjectSerializer, TopicSerializer
from apps.mock_tests.models import MockTest
from apps.questions.models import Question
from apps.questions.serializers import QuestionListSerializer
from apps.students.views import _get_current_student_profile

PAPER_TO_BRANCH_CODE = {
    "CS": "CSE",
    "DA": "DA",
    "EC": "ECE",
    "EE": "EE",
    "ME": "ME",
    "CE": "CE",
}

BRANCH_TO_PAPER_CODE = {
    "CSE": "CS",
    "CS": "CS",
    "DA": "DA",
    "ECE": "EC",
    "EC": "EC",
    "EE": "EE",
    "ME": "ME",
    "CE": "CE",
}


def resolve_branch_and_paper_codes(branch_param: str | None, paper_param: str | None) -> tuple[str | None, str | None]:
    raw = (branch_param or paper_param or "").strip()
    if not raw:
        return "CSE", "CS"
    upper = raw.upper()
    branch_code = PAPER_TO_BRANCH_CODE.get(upper, upper)
    paper_code = BRANCH_TO_PAPER_CODE.get(upper, upper)
    return branch_code, paper_code


def filter_subjects_by_branch(queryset, branch_param: str | None = None, paper_param: str | None = None):
    raw_branch = (branch_param or "").strip()
    if raw_branch and len(raw_branch) == 36 and "-" in raw_branch:
        return queryset.filter(branch_id=raw_branch).distinct()

    branch_code, paper_code = resolve_branch_and_paper_codes(branch_param, paper_param)
    q_filter = models.Q(branch__code__iexact=branch_code)
    if paper_code:
        q_filter |= models.Q(paper__code__iexact=paper_code)
        q_filter |= models.Q(
            branch__paper_mappings__gate_paper__code__iexact=paper_code,
            branch__paper_mappings__is_active=True,
        )
    return queryset.filter(q_filter).distinct()


@api_view(["GET"])
@permission_classes([AllowAny])
def gate_papers_list(request):
    """
    Returns all active GATE examination papers with their allowed secondary combinations.
    """
    papers = GatePaper.objects.filter(is_active=True).prefetch_related("allowed_secondary_papers")
    serializer = GatePaperSerializer(papers, many=True)
    return Response(serializer.data)


@api_view(["GET"])
@permission_classes([AllowAny])
def subject_list(request):
    """
    Returns subjects for a specific GATE branch/paper without mixing across branches.
    """
    branch_param = request.GET.get("branch")
    paper_code = request.GET.get("paper")

    subjects = (
        Subject.objects.filter(is_active=True, is_published=True)
        .select_related("branch", "paper")
        .prefetch_related("topics")
        .order_by("order_index", "name")
    )
    subjects = filter_subjects_by_branch(subjects, branch_param, paper_code)

    student_profile = _get_current_student_profile(request)
    request.student_profile = student_profile

    serializer = SubjectSerializer(subjects, many=True, context={"request": request})
    return Response(serializer.data)


@api_view(["GET"])
@permission_classes([AllowAny])
def learning_branches_list(request):
    """
    Returns active academic branches eligible for student selection.
    """
    paper_code = request.GET.get("paper_code")
    if paper_code:
        mappings = (
            BranchGatePaper.objects.filter(
                gate_paper__code=paper_code.upper(),
                is_active=True,
                branch__is_active=True,
                branch__is_published=True,
            )
            .select_related("branch", "gate_paper")
            .order_by("-is_primary", "branch__display_order")
        )

        data = [
            {
                "id": str(m.branch.id),
                "name": m.branch.name,
                "code": m.branch.code,
                "slug": m.branch.slug,
                "description": m.branch.description,
                "icon_name": m.branch.icon_name,
                "is_primary": m.is_primary,
                "subjects_count": m.branch.subjects.filter(is_active=True, is_published=True).count(),
                "gate_paper_code": m.gate_paper.code,
                "gate_paper_name": m.gate_paper.name,
            }
            for m in mappings
        ]
        return Response(data, status=status.HTTP_200_OK)

    branches = Branch.objects.filter(is_active=True, is_published=True).order_by("display_order")
    data = [
        {
            "id": str(b.id),
            "name": b.name,
            "code": b.code,
            "slug": b.slug,
            "description": b.description,
            "icon_name": b.icon_name,
            "is_primary": True,
            "subjects_count": b.subjects.filter(is_active=True, is_published=True).count(),
            "gate_paper_code": b.gate_paper.code if b.gate_paper else BRANCH_TO_PAPER_CODE.get(b.code.upper()),
            "gate_paper_name": b.gate_paper.name if b.gate_paper else None,
        }
        for b in branches
    ]
    return Response(data, status=status.HTTP_200_OK)


@api_view(["GET"])
@permission_classes([AllowAny])
def portal_overview(request):
    """
    Public overview endpoint powering the Homepage and Branch Dashboards:
    returns all active branches, branch-scoped popular subjects, recently added
    sanitized questions, and aggregate branch counts.
    """
    branch_param = request.GET.get("branch")
    paper_param = request.GET.get("paper")
    branch_code, paper_code = resolve_branch_and_paper_codes(branch_param, paper_param)

    student_profile = _get_current_student_profile(request)
    request.student_profile = student_profile

    branches = Branch.objects.filter(is_active=True, is_published=True).order_by("display_order")
    branches_data = []
    selected_branch_data = None
    for b in branches:
        b_paper = b.gate_paper.code if b.gate_paper else BRANCH_TO_PAPER_CODE.get(b.code.upper(), b.code.upper())
        b_subjects = filter_subjects_by_branch(
            Subject.objects.filter(is_active=True, is_published=True),
            b.code,
            b_paper,
        )
        b_topics_count = Topic.objects.filter(subject__in=b_subjects, is_active=True, is_published=True).count()
        b_questions_count = Question.objects.filter(topic__subject__in=b_subjects).count()
        item = {
            "id": str(b.id),
            "name": b.name,
            "code": b.code,
            "paper_code": b_paper,
            "slug": b.slug,
            "description": b.description,
            "icon_name": b.icon_name,
            "subjects_count": b_subjects.count(),
            "topics_count": b_topics_count,
            "questions_count": b_questions_count,
        }
        branches_data.append(item)
        if b.code.upper() == (branch_code or "").upper() or b_paper == (paper_code or "").upper():
            selected_branch_data = item

    scoped_subjects = filter_subjects_by_branch(
        Subject.objects.filter(is_active=True, is_published=True)
        .select_related("branch", "paper")
        .prefetch_related("topics")
        .order_by("order_index", "name"),
        branch_param,
        paper_param,
    )
    popular_subjects = SubjectSerializer(scoped_subjects[:8], many=True, context={"request": request}).data

    scoped_questions = (
        Question.objects.filter(topic__subject__in=scoped_subjects)
        .select_related("topic", "topic__subject")
        .order_by("-created_at")[:6]
    )
    recent_questions = QuestionListSerializer(
        scoped_questions,
        many=True,
        context={"student_profile": student_profile},
    ).data

    total_topics = Topic.objects.filter(subject__in=scoped_subjects, is_active=True, is_published=True).count()
    total_questions = Question.objects.filter(topic__subject__in=scoped_subjects).count()
    total_pyqs = Question.objects.filter(topic__subject__in=scoped_subjects, is_pyq=True).count()
    total_mock_tests = MockTest.objects.filter(is_published=True, paper__code__iexact=paper_code).count()

    return Response(
        {
            "selected_branch": selected_branch_data or {
                "code": branch_code,
                "paper_code": paper_code,
                "name": f"GATE {paper_code}",
            },
            "branches": branches_data,
            "popular_subjects": popular_subjects,
            "recent_questions": recent_questions,
            "stats": {
                "total_subjects": scoped_subjects.count(),
                "total_topics": total_topics,
                "total_questions": total_questions,
                "total_pyqs": total_pyqs,
                "total_mock_tests": total_mock_tests,
            },
        },
        status=status.HTTP_200_OK,
    )


@api_view(["GET"])
@permission_classes([AllowAny])
def subject_detail(request, slug):
    """
    Returns detailed subject information, including syllabus topics, question/PYQ counts,
    and sanitized topic-wise PYQ/practice previews.
    """
    try:
        subject = (
            Subject.objects.select_related("branch", "paper")
            .prefetch_related("topics")
            .get(slug=slug, is_active=True, is_published=True)
        )
    except Subject.DoesNotExist:
        return Response(
            {"error": f"Subject with slug '{slug}' not found."},
            status=status.HTTP_404_NOT_FOUND,
        )

    student_profile = _get_current_student_profile(request)
    request.student_profile = student_profile

    data = SubjectSerializer(subject, context={"request": request}).data
    subject_questions = Question.objects.filter(topic__subject=subject).select_related("topic", "topic__subject")
    data["total_questions"] = subject_questions.count()
    data["total_pyqs"] = subject_questions.filter(is_pyq=True).count()
    data["recent_pyqs"] = QuestionListSerializer(
        subject_questions.filter(is_pyq=True).order_by("-pyq_year", "-created_at")[:6],
        many=True,
        context={"student_profile": student_profile},
    ).data
    data["sample_practice"] = QuestionListSerializer(
        subject_questions.order_by("-created_at")[:6],
        many=True,
        context={"student_profile": student_profile},
    ).data
    return Response(data)


@api_view(["POST"])
@permission_classes([AllowAny])
def toggle_topic_completion(request, topic_id):
    """
    Toggles completion status for a student on a specific topic.
    """
    student_profile = _get_current_student_profile(request)
    try:
        topic = Topic.objects.get(id=topic_id)
    except Topic.DoesNotExist:
        return Response(
            {"error": f"Topic with id '{topic_id}' not found."},
            status=status.HTTP_404_NOT_FOUND,
        )

    progress, _ = TopicProgress.objects.get_or_create(
        student=student_profile,
        topic=topic,
    )

    progress.is_completed = not progress.is_completed
    progress.completed_at = timezone.now() if progress.is_completed else None
    progress.save()

    return Response(
        {
            "success": True,
            "topic_id": topic.id,
            "topic_name": topic.name,
            "is_completed": progress.is_completed,
        }
    )


@api_view(["GET"])
@permission_classes([AllowAny])
def topic_detail(request, subject_slug, topic_slug):
    """
    Returns full learning notes for a single published active topic, including
    subject metadata, diagrams, quick revision, completion state, and prev/next navigation.
    """
    try:
        subject = Subject.objects.select_related("branch", "paper").get(
            slug=subject_slug,
            is_active=True,
            is_published=True,
        )
    except Subject.DoesNotExist:
        return Response(
            {"error": f"Subject '{subject_slug}' not found."},
            status=status.HTTP_404_NOT_FOUND,
        )

    visible_topics = list(
        Topic.objects.filter(subject=subject, is_active=True, is_published=True).order_by("order_index", "name")
    )

    current_idx = next((i for i, t in enumerate(visible_topics) if t.slug == topic_slug), None)
    if current_idx is None:
        return Response(
            {"error": f"Topic '{topic_slug}' not found in '{subject.name}'."},
            status=status.HTTP_404_NOT_FOUND,
        )

    topic = visible_topics[current_idx]
    prev_topic = visible_topics[current_idx - 1] if current_idx > 0 else None
    next_topic = visible_topics[current_idx + 1] if current_idx < len(visible_topics) - 1 else None

    student_profile = _get_current_student_profile(request)
    request.student_profile = student_profile

    completed_count = (
        TopicProgress.objects.filter(
            student=student_profile,
            topic__in=visible_topics,
            is_completed=True,
        ).count()
        if student_profile
        else 0
    )

    data = TopicSerializer(topic, context={"request": request}).data
    topic_questions = Question.objects.filter(topic=topic)
    data["pyq_count"] = topic_questions.filter(is_pyq=True).count()
    data["subject"] = {
        "id": subject.id,
        "name": subject.name,
        "slug": subject.slug,
        "code": subject.code,
        "branch_code": subject.branch.code if subject.branch else None,
        "branch_name": subject.branch.name if subject.branch else None,
        "paper_code": subject.paper.code if subject.paper else BRANCH_TO_PAPER_CODE.get((subject.branch.code if subject.branch else "").upper()),
        "total_topics": len(visible_topics),
        "completed_topics": completed_count,
    }
    data["topic_position"] = current_idx + 1
    data["previous_topic"] = (
        {"id": prev_topic.id, "name": prev_topic.name, "slug": prev_topic.slug}
        if prev_topic
        else None
    )
    data["next_topic"] = (
        {"id": next_topic.id, "name": next_topic.name, "slug": next_topic.slug}
        if next_topic
        else None
    )
    return Response(data, status=status.HTTP_200_OK)
