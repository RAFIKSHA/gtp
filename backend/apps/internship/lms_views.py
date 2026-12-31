import calendar
import json
import uuid
from datetime import date, timedelta

from django.db import transaction
from django.db.models import Count, Q, Sum
from django.utils import timezone
from django.utils.text import slugify
from rest_framework import status
from rest_framework.decorators import (
    api_view,
    authentication_classes,
    parser_classes,
    permission_classes,
)
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.response import Response

from apps.internship.auth import InternshipJWTAuthentication, issue_intern_session
from apps.internship.serializers import InternUserSerializer
from apps.internship.models import (
    CodingProblem,
    DailyProblemSet,
    DailyScheduleDay,
    DailyWorkSubmission,
    InternChapter,
    InternModule,
    InternPointsTransaction,
    InternProfile,
    InternProject,
    InternStepSubmission,
    LearningModule,
    LearningModuleProgress,
    LinkedInActivitySubmission,
    ProjectAssignment,
    ProjectDailyTask,
    ProjectTaskProgress,
    ProjectTaskSubmission,
    StackCategory,
    StudentLearningAssignment,
    StudentProblemProgress,
    StudentStackAssignment,
    TechnologyStack,
)
from apps.internship.permissions import IsInternAdmin, IsInternStudent
from apps.internship.project_serializers import InternProjectSerializer
from apps.internship.project_views import (
    _assignment_progress_metrics,
    sync_assignment_progress,
)
from apps.internship.services import record_points_transaction, store_intern_screenshot
from apps.internship.lms_serializers import (
    CodingProblemSerializer,
    DailyProblemSetSerializer,
    DailyWorkSubmissionSerializer,
    LearningModuleProgressSerializer,
    LearningModuleSerializer,
    LinkedInActivitySubmissionSerializer,
    StackCategorySerializer,
    StudentProblemProgressSerializer,
    StudentStackAssignmentSerializer,
    TechnologyStackSerializer,
)


# -----------------------------------------------------------------------------
# HELPERS
# -----------------------------------------------------------------------------
def _unique_slug(model_cls, name: str, exclude_id=None, **scope_filters) -> str:
    base = slugify(name)[:180] or f"item-{uuid.uuid4().hex[:8]}"
    candidate = base
    counter = 1
    while True:
        qs = model_cls.objects.filter(slug=candidate, **scope_filters)
        if exclude_id:
            qs = qs.exclude(id=exclude_id)
        if not qs.exists():
            return candidate
        counter += 1
        candidate = f"{base}-{counter}"


def _parse_json_field(val, default):
    if val is None or val == "":
        return default
    if isinstance(val, (list, dict)):
        return val
    if isinstance(val, str):
        try:
            return json.loads(val)
        except Exception:
            return default
    return default


def _compute_current_internship_day(intern: InternProfile) -> tuple[int, date | None, int]:
    """
    Returns (current_day_number, start_date, duration_days) based on student's
    individual calendar start_date and today's date, clamped cleanly to [1, duration_days].
    """
    stack_asn = StudentStackAssignment.objects.filter(intern=intern).first()
    if stack_asn and stack_asn.start_date:
        start_d = stack_asn.start_date
        duration = max(1, stack_asn.duration_days)
        delta = (timezone.localdate() - start_d).days + 1
        current_day = max(1, min(duration, delta))
        return current_day, start_d, duration

    first_proj = ProjectAssignment.objects.filter(intern=intern).order_by("created_at").first()
    if first_proj and (first_proj.start_date or first_proj.assigned_date):
        start_d = first_proj.start_date or first_proj.assigned_date
        duration = max(1, first_proj.project.duration_days)
        delta = (timezone.localdate() - start_d).days + 1
        return max(1, min(duration, delta)), start_d, duration

    return 1, None, 30


def _serialize_schedule_day(
    day_obj: DailyScheduleDay,
    intern: InternProfile,
    include_locked_project_details: bool = False,
) -> dict:
    learn_mods = list(day_obj.learning_modules.select_related("stack", "category", "linked_practice_module", "linked_practice_chapter"))
    probs = list(day_obj.coding_problems.select_related("stack"))
    syl_chapters = list(day_obj.syllabus_chapters.select_related("module").prefetch_related("steps").order_by("order_index", "title"))
    approved_step_ids = set()
    if syl_chapters:
        ch_step_ids = [st.id for ch in syl_chapters for st in ch.steps.all()]
        if ch_step_ids:
            approved_step_ids = set(
                InternStepSubmission.objects.filter(
                    intern=intern, step_id__in=ch_step_ids, status="approved"
                ).values_list("step_id", flat=True)
            )
    syl_chapters_out = []
    for ch in syl_chapters:
        pub_steps = [st for st in ch.steps.all() if st.is_published]
        syl_chapters_out.append(
            {
                "id": str(ch.id),
                "module_id": str(ch.module_id),
                "module_title": ch.module.title,
                "title": ch.title,
                "summary": ch.summary,
                "order_index": ch.order_index,
                "total_steps": len(pub_steps),
                "completed_steps": sum(1 for st in pub_steps if st.id in approved_step_ids),
            }
        )

    progress_by_mod = {
        p.learning_module_id: p
        for p in LearningModuleProgress.objects.filter(intern=intern, learning_module__in=learn_mods)
    }
    learning_out = []
    for lm in learn_mods:
        prog = progress_by_mod.get(lm.id)
        item = LearningModuleSerializer(lm).data
        item["progress"] = LearningModuleProgressSerializer(prog).data if prog else None
        learning_out.append(item)

    prob_progress = {
        sp.problem_id: sp
        for sp in StudentProblemProgress.objects.filter(intern=intern, problem__in=probs)
    }
    problems_out = []
    for p in probs:
        sp = prob_progress.get(p.id)
        problems_out.append(
            {
                "progress_id": str(sp.id) if sp else None,
                "problem_id": str(p.id),
                "is_self_solved": sp.is_self_solved if sp else False,
                "is_admin_verified": sp.is_admin_verified if sp else False,
                "solution_notes": sp.solution_notes if sp else "",
                "solution_url": sp.solution_url if sp else "",
                "admin_feedback": sp.admin_feedback if sp else "",
                **CodingProblemSerializer(p).data,
            }
        )

    project_info = None
    if day_obj.project_assignment_id:
        asn = day_obj.project_assignment
        task_info = None
        if day_obj.project_task_id:
            pt = day_obj.project_task
            pt_prog = ProjectTaskProgress.objects.filter(assignment=asn, task=pt).first()
            is_unlocked = bool(pt_prog and pt_prog.is_unlocked)
            task_info = {
                "task_id": str(pt.id),
                "day_number": pt.day_number,
                "title": pt.title,
                "is_unlocked": is_unlocked,
                "status": pt_prog.status if pt_prog else "locked",
            }
            if include_locked_project_details or is_unlocked:
                task_info["instructions"] = pt.instructions
                task_info["expected_deliverables"] = pt.expected_deliverables
                task_info["reference_links"] = pt.reference_links or []

        project_info = {
            "assignment_id": str(asn.id),
            "project_id": str(asn.project_id),
            "project_name": asn.project.name,
            "project_description": asn.project.description,
            "task": task_info,
        }

    return {
        "id": str(day_obj.id),
        "day_number": day_obj.day_number,
        "scheduled_date": day_obj.scheduled_date.isoformat() if day_obj.scheduled_date else None,
        "title": day_obj.title or f"Day {day_obj.day_number:02d}",
        "learning_duration_minutes": day_obj.learning_duration_minutes,
        "start_time": day_obj.start_time,
        "end_time": day_obj.end_time,
        "timing_note": day_obj.timing_note,
        "syllabus_subject": (
            {
                "id": str(day_obj.syllabus_subject.id),
                "title": day_obj.syllabus_subject.title,
                "slug": day_obj.syllabus_subject.slug,
                "order_index": day_obj.syllabus_subject.order_index,
                "estimated_hours": day_obj.syllabus_subject.estimated_hours,
            }
            if day_obj.syllabus_subject_id
            else None
        ),
        "syllabus_chapters": syl_chapters_out,
        "learning_modules": learning_out,
        "linked_practice_chapter": (
            {
                "id": str(day_obj.linked_practice_chapter.id),
                "title": day_obj.linked_practice_chapter.title,
                "module_id": str(day_obj.linked_practice_chapter.module_id),
                "module_title": day_obj.linked_practice_chapter.module.title,
            }
            if day_obj.linked_practice_chapter_id
            else None
        ),
        "coding_problems": problems_out,
        "project": project_info,
        "custom_task_title": day_obj.custom_task_title,
        "custom_task_instructions": day_obj.custom_task_instructions,
        "linkedin_required": day_obj.linkedin_required,
        "linkedin_prompt": day_obj.linkedin_prompt,
        "screenshot_required": day_obj.screenshot_required,
        "requires_approval": day_obj.requires_approval,
        "is_active": day_obj.is_active,
        "deadline_at": day_obj.deadline_at.isoformat() if day_obj.deadline_at else None,
    }


def _build_student_performance_stats(intern: InternProfile) -> dict:
    learn_assignments = StudentLearningAssignment.objects.filter(intern=intern)
    assigned_mod_ids = set(learn_assignments.values_list("learning_module_id", flat=True))
    # Include modules attached via DailyScheduleDay
    scheduled_mod_ids = set(
        DailyScheduleDay.objects.filter(intern=intern).values_list("learning_modules__id", flat=True)
    )
    all_mod_ids = {mid for mid in (assigned_mod_ids | scheduled_mod_ids) if mid is not None}

    mod_progs = LearningModuleProgress.objects.filter(intern=intern, learning_module_id__in=all_mod_ids)
    completed_modules = mod_progs.filter(learning_completed=True).count()
    practice_completed = mod_progs.filter(practice_completed=True).count()

    prob_qs = StudentProblemProgress.objects.filter(intern=intern)
    total_problems = prob_qs.count()
    self_solved = prob_qs.filter(is_self_solved=True).count()
    admin_verified = prob_qs.filter(is_admin_verified=True).count()

    proj_assignments = ProjectAssignment.objects.filter(intern=intern)
    total_milestones = 0
    completed_milestones = 0
    for asn in proj_assignments:
        m = _assignment_progress_metrics(asn)
        m.pop("_rows", None)
        total_milestones += m["total_days"]
        completed_milestones += m["completed_days"]
    project_subs_count = ProjectTaskSubmission.objects.filter(intern=intern).count()

    li_qs = LinkedInActivitySubmission.objects.filter(intern=intern)
    daily_qs = DailyWorkSubmission.objects.filter(intern=intern)

    stack_asn = StudentStackAssignment.objects.select_related("stack").filter(intern=intern).first()
    current_day, start_date, duration = _compute_current_internship_day(intern)

    approved_daily = daily_qs.filter(status="approved").count()
    expected_days_so_far = current_day if stack_asn else approved_daily
    submitted_days_set = set(daily_qs.values_list("day_number", flat=True))
    missing_daily = max(0, expected_days_so_far - len([d for d in submitted_days_set if d <= expected_days_so_far]))

    # Overall completion average across active tracks
    pct_parts = []
    if all_mod_ids:
        pct_parts.append(round((completed_modules / len(all_mod_ids)) * 100))
    if total_problems:
        pct_parts.append(round((self_solved / total_problems) * 100))
    if total_milestones:
        pct_parts.append(round((completed_milestones / total_milestones) * 100))
    overall_pct = round(sum(pct_parts) / len(pct_parts)) if pct_parts else 0

    return {
        "current_day": current_day,
        "start_date": start_date.isoformat() if start_date else None,
        "duration_days": duration,
        "overall_progress_percentage": overall_pct,
        "learning": {
            "assigned": len(all_mod_ids),
            "completed": completed_modules,
            "pending": max(0, len(all_mod_ids) - completed_modules),
            "practice_completed": practice_completed,
        },
        "coding": {
            "assigned": total_problems,
            "self_solved": self_solved,
            "admin_verified": admin_verified,
            "pending": max(0, total_problems - self_solved),
        },
        "projects": {
            "assigned_projects": proj_assignments.count(),
            "total_milestones": total_milestones,
            "completed_milestones": completed_milestones,
            "pending_milestones": max(0, total_milestones - completed_milestones),
            "submissions_count": project_subs_count,
        },
        "linkedin": {
            "submitted": li_qs.count(),
            "approved": li_qs.filter(status="approved").count(),
            "pending": li_qs.filter(status__in=["pending_review", "under_review"]).count(),
            "rejected": li_qs.filter(status__in=["rejected", "resubmission_required"]).count(),
        },
        "daily_submissions": {
            "total": daily_qs.count(),
            "approved": approved_daily,
            "pending": daily_qs.filter(status__in=["pending_review", "under_review"]).count(),
            "rejected": daily_qs.filter(status__in=["rejected", "resubmission_required"]).count(),
            "missing": missing_daily,
        },
    }


# -----------------------------------------------------------------------------
# PART A: ADMIN LMS OVERVIEW, STACKS, LEARNING LIBRARY & PROJECT BANK
# -----------------------------------------------------------------------------
@api_view(["GET"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_lms_overview(request):
    stack_id = (request.GET.get("stack_id") or "").strip()
    student_id = (request.GET.get("student_id") or "").strip()
    batch = (request.GET.get("batch") or "").strip()
    day_number = (request.GET.get("day_number") or "").strip()
    sub_status = (request.GET.get("status") or "").strip()

    students_qs = InternProfile.objects.filter(role="student")
    if batch:
        students_qs = students_qs.filter(batch=batch)
    if student_id:
        students_qs = students_qs.filter(id=student_id)
    if stack_id:
        students_qs = students_qs.filter(stack_assignment__stack_id=stack_id)

    filtered_ids = list(students_qs.values_list("id", flat=True))

    daily_subs_qs = DailyWorkSubmission.objects.filter(intern_id__in=filtered_ids)
    li_subs_qs = LinkedInActivitySubmission.objects.filter(intern_id__in=filtered_ids)
    proj_subs_qs = ProjectTaskSubmission.objects.filter(intern_id__in=filtered_ids)

    if day_number:
        try:
            dnum = int(day_number)
            daily_subs_qs = daily_subs_qs.filter(day_number=dnum)
            li_subs_qs = li_subs_qs.filter(day_number=dnum)
            proj_subs_qs = proj_subs_qs.filter(task__day_number=dnum)
        except ValueError:
            pass

    if sub_status and sub_status != "all":
        daily_subs_qs = daily_subs_qs.filter(status=sub_status)
        li_subs_qs = li_subs_qs.filter(status=sub_status)

    pending_daily = daily_subs_qs.filter(status__in=["pending_review", "under_review"]).count()
    pending_proj = proj_subs_qs.filter(status__in=["submitted", "under_review"]).count()
    pending_li = li_subs_qs.filter(status__in=["pending_review", "under_review"]).count()

    total_students = InternProfile.objects.filter(role="student").count()
    active_students = InternProfile.objects.filter(role="student", is_active=True).count()
    total_daily = daily_subs_qs.count()
    approved_daily = daily_subs_qs.filter(status="approved").count()
    completion_pct = round((approved_daily / total_daily) * 100) if total_daily > 0 else 0

    batches = list(
        InternProfile.objects.filter(role="student")
        .exclude(batch="")
        .values_list("batch", flat=True)
        .distinct()
    )

    return Response(
        {
            "metrics": {
                "total_interns": total_students,
                "active_interns": active_students,
                "filtered_interns": len(filtered_ids),
                "total_stacks": TechnologyStack.objects.filter(is_active=True).count(),
                "total_learning_modules": LearningModule.objects.filter(is_active=True).count(),
                "total_projects": InternProject.objects.exclude(status="archived").count(),
                "total_assigned_projects": ProjectAssignment.objects.filter(intern_id__in=filtered_ids).count(),
                "total_coding_problems": CodingProblem.objects.filter(is_active=True).count(),
                "todays_assigned_tasks": DailyScheduleDay.objects.filter(
                    intern_id__in=filtered_ids, scheduled_date=timezone.localdate()
                ).count(),
                "pending_daily_submissions": pending_daily,
                "pending_project_reviews": pending_proj,
                "pending_linkedin_reviews": pending_li,
                "completion_rate": completion_pct,
            },
            "filters": {
                "stacks": [
                    {"id": str(s.id), "name": s.name}
                    for s in TechnologyStack.objects.filter(is_active=True).order_by("order_index", "name")
                ],
                "batches": batches,
                "students": [
                    {"id": str(st.id), "full_name": st.full_name, "username": st.user.username, "batch": st.batch}
                    for st in InternProfile.objects.select_related("user").filter(role="student").order_by("full_name")
                ],
            },
        },
        status=status.HTTP_200_OK,
    )


@api_view(["GET", "POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_stacks_list_create(request):
    if request.method == "GET":
        stacks = TechnologyStack.objects.prefetch_related("categories", "learning_modules", "projects", "coding_problems").order_by(
            "order_index", "name"
        )
        return Response({"stacks": TechnologyStackSerializer(stacks, many=True).data}, status=status.HTTP_200_OK)

    name = (request.data.get("name") or "").strip()
    if not name:
        return Response({"detail": "Technology stack name is required."}, status=status.HTTP_400_BAD_REQUEST)

    order_index = request.data.get("order_index")
    try:
        order_val = max(1, int(order_index)) if order_index else (TechnologyStack.objects.count() + 1)
    except (TypeError, ValueError):
        order_val = TechnologyStack.objects.count() + 1

    stack = TechnologyStack.objects.create(
        name=name,
        slug=_unique_slug(TechnologyStack, name),
        description=(request.data.get("description") or "").strip(),
        icon=(request.data.get("icon") or "layers").strip(),
        order_index=order_val,
        is_active=bool(request.data.get("is_active", True)),
        created_by=request.intern_profile,
        updated_by=request.intern_profile,
    )

    initial_categories = request.data.get("categories") or []
    if isinstance(initial_categories, list):
        for idx, cat in enumerate(initial_categories, start=1):
            c_name = (cat.get("name") if isinstance(cat, dict) else str(cat)).strip()
            if c_name:
                StackCategory.objects.create(
                    stack=stack,
                    name=c_name,
                    slug=_unique_slug(StackCategory, c_name, stack=stack),
                    order_index=idx,
                )

    return Response({"stack": TechnologyStackSerializer(stack).data}, status=status.HTTP_201_CREATED)


@api_view(["PATCH", "DELETE"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_stack_detail(request, stack_id):
    stack = TechnologyStack.objects.filter(id=stack_id).first()
    if not stack:
        return Response({"detail": "Technology stack not found."}, status=status.HTTP_404_NOT_FOUND)

    if request.method == "DELETE":
        stack.delete()
        return Response({"detail": "Technology stack deleted."}, status=status.HTTP_200_OK)

    if "name" in request.data:
        new_name = (request.data.get("name") or "").strip()
        if new_name:
            stack.name = new_name
            stack.slug = _unique_slug(TechnologyStack, new_name, exclude_id=stack.id)
    if "description" in request.data:
        stack.description = (request.data.get("description") or "").strip()
    if "icon" in request.data:
        stack.icon = (request.data.get("icon") or "layers").strip()
    if "is_active" in request.data:
        stack.is_active = bool(request.data.get("is_active"))
    if "order_index" in request.data:
        try:
            stack.order_index = max(1, int(request.data["order_index"]))
        except (TypeError, ValueError):
            pass
    stack.updated_by = request.intern_profile
    stack.save()
    return Response({"stack": TechnologyStackSerializer(stack).data}, status=status.HTTP_200_OK)


@api_view(["POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_stack_category_create(request, stack_id):
    stack = TechnologyStack.objects.filter(id=stack_id).first()
    if not stack:
        return Response({"detail": "Technology stack not found."}, status=status.HTTP_404_NOT_FOUND)

    name = (request.data.get("name") or "").strip()
    if not name:
        return Response({"detail": "Category name is required."}, status=status.HTTP_400_BAD_REQUEST)

    parent_id = request.data.get("parent") or None
    parent = StackCategory.objects.filter(id=parent_id, stack=stack).first() if parent_id else None

    cat = StackCategory.objects.create(
        stack=stack,
        parent=parent,
        name=name,
        slug=_unique_slug(StackCategory, name, stack=stack),
        description=(request.data.get("description") or "").strip(),
        order_index=stack.categories.count() + 1,
        is_active=bool(request.data.get("is_active", True)),
    )
    return Response({"category": StackCategorySerializer(cat).data}, status=status.HTTP_201_CREATED)


@api_view(["PATCH", "DELETE"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_stack_category_detail(request, category_id):
    cat = StackCategory.objects.select_related("stack").filter(id=category_id).first()
    if not cat:
        return Response({"detail": "Category not found."}, status=status.HTTP_404_NOT_FOUND)

    if request.method == "DELETE":
        cat.delete()
        return Response({"detail": "Category deleted."}, status=status.HTTP_200_OK)

    if "name" in request.data:
        new_name = (request.data.get("name") or "").strip()
        if new_name:
            cat.name = new_name
            cat.slug = _unique_slug(StackCategory, new_name, exclude_id=cat.id, stack=cat.stack)
    if "description" in request.data:
        cat.description = (request.data.get("description") or "").strip()
    if "is_active" in request.data:
        cat.is_active = bool(request.data.get("is_active"))
    cat.save()
    return Response({"category": StackCategorySerializer(cat).data}, status=status.HTTP_200_OK)


@api_view(["GET", "POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_learning_modules_list_create(request):
    if request.method == "GET":
        qs = LearningModule.objects.select_related(
            "stack", "category", "linked_practice_module", "linked_practice_chapter"
        ).order_by("order_index", "title")
        stack_id = (request.GET.get("stack_id") or "").strip()
        category_id = (request.GET.get("category_id") or "").strip()
        diff = (request.GET.get("difficulty") or "").strip()
        if stack_id:
            qs = qs.filter(stack_id=stack_id)
        if category_id:
            qs = qs.filter(category_id=category_id)
        if diff:
            qs = qs.filter(difficulty_level=diff)
        return Response({"modules": LearningModuleSerializer(qs, many=True).data}, status=status.HTTP_200_OK)

    stack_id = request.data.get("stack")
    title = (request.data.get("title") or "").strip()
    stack = TechnologyStack.objects.filter(id=stack_id).first() if stack_id else None
    if not stack or not title:
        return Response({"detail": "stack and title are required."}, status=status.HTTP_400_BAD_REQUEST)

    category_id = request.data.get("category") or None
    category = StackCategory.objects.filter(id=category_id, stack=stack).first() if category_id else None

    pm_id = request.data.get("linked_practice_module") or None
    pc_id = request.data.get("linked_practice_chapter") or None
    practice_mod = InternModule.objects.filter(id=pm_id).first() if pm_id else None
    practice_chap = InternChapter.objects.filter(id=pc_id).first() if pc_id else None

    mod = LearningModule.objects.create(
        stack=stack,
        category=category,
        title=title,
        slug=_unique_slug(LearningModule, title),
        description=(request.data.get("description") or "").strip(),
        learning_objectives=_parse_json_field(request.data.get("learning_objectives"), []),
        video_url=(request.data.get("video_url") or "").strip(),
        text_explanation=(request.data.get("text_explanation") or "").strip(),
        code_examples=_parse_json_field(request.data.get("code_examples"), []),
        notes=(request.data.get("notes") or "").strip(),
        downloadable_resources=_parse_json_field(request.data.get("downloadable_resources"), []),
        practice_questions=_parse_json_field(request.data.get("practice_questions"), []),
        coding_exercises=_parse_json_field(request.data.get("coding_exercises"), []),
        estimated_minutes=max(5, int(request.data.get("estimated_minutes") or 45)),
        difficulty_level=(request.data.get("difficulty_level") or "beginner").strip().lower(),
        linked_practice_module=practice_mod or (practice_chap.module if practice_chap else None),
        linked_practice_chapter=practice_chap,
        order_index=LearningModule.objects.filter(stack=stack).count() + 1,
        is_active=bool(request.data.get("is_active", True)),
        created_by=request.intern_profile,
        updated_by=request.intern_profile,
    )
    return Response({"module": LearningModuleSerializer(mod).data}, status=status.HTTP_201_CREATED)


@api_view(["PATCH", "DELETE"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_learning_module_detail(request, module_id):
    mod = LearningModule.objects.filter(id=module_id).first()
    if not mod:
        return Response({"detail": "Learning module not found."}, status=status.HTTP_404_NOT_FOUND)

    if request.method == "DELETE":
        mod.delete()
        return Response({"detail": "Learning module deleted."}, status=status.HTTP_200_OK)

    if "stack" in request.data and request.data["stack"]:
        st = TechnologyStack.objects.filter(id=request.data["stack"]).first()
        if st:
            mod.stack = st
    if "category" in request.data:
        cid = request.data.get("category")
        mod.category = StackCategory.objects.filter(id=cid).first() if cid else None
    if "title" in request.data and (request.data.get("title") or "").strip():
        mod.title = request.data["title"].strip()
        mod.slug = _unique_slug(LearningModule, mod.title, exclude_id=mod.id)
    for txt_field in ("description", "video_url", "text_explanation", "notes", "difficulty_level"):
        if txt_field in request.data:
            setattr(mod, txt_field, (request.data.get(txt_field) or "").strip())
    for json_field in (
        "learning_objectives",
        "code_examples",
        "downloadable_resources",
        "practice_questions",
        "coding_exercises",
    ):
        if json_field in request.data:
            setattr(mod, json_field, _parse_json_field(request.data.get(json_field), []))
    if "estimated_minutes" in request.data:
        try:
            mod.estimated_minutes = max(5, int(request.data["estimated_minutes"]))
        except (TypeError, ValueError):
            pass
    if "linked_practice_module" in request.data:
        pm_id = request.data.get("linked_practice_module")
        mod.linked_practice_module = InternModule.objects.filter(id=pm_id).first() if pm_id else None
    if "linked_practice_chapter" in request.data:
        pc_id = request.data.get("linked_practice_chapter")
        mod.linked_practice_chapter = InternChapter.objects.filter(id=pc_id).first() if pc_id else None
    if "is_active" in request.data:
        mod.is_active = bool(request.data["is_active"])

    mod.updated_by = request.intern_profile
    mod.save()
    return Response({"module": LearningModuleSerializer(mod).data}, status=status.HTTP_200_OK)


@api_view(["GET"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_practice_modules_index(request):
    include_hidden = str(request.GET.get("include_hidden", "")).lower() in ("1", "true")
    qs = InternModule.objects.prefetch_related("chapters__steps").order_by("order_index", "title")
    if not include_hidden:
        qs = qs.filter(is_published=True)
    out = [
        {
            "id": str(m.id),
            "title": m.title,
            "slug": m.slug,
            "track": m.track,
            "order_index": m.order_index,
            "estimated_hours": m.estimated_hours,
            "is_published": m.is_published,
            "chapters": [
                {
                    "id": str(c.id),
                    "title": c.title,
                    "order_index": c.order_index,
                    "step_count": sum(1 for st in c.steps.all() if st.is_published),
                }
                for c in m.chapters.order_by("order_index", "title")
                if (include_hidden or c.is_published)
            ],
        }
        for m in qs
    ]
    return Response({"practice_modules": out}, status=status.HTTP_200_OK)


@api_view(["POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_project_duplicate(request, project_id):
    src = InternProject.objects.prefetch_related("daily_tasks__checklist_items").filter(id=project_id).first()
    if not src:
        return Response({"detail": "Project template not found."}, status=status.HTTP_404_NOT_FOUND)

    new_name = (request.data.get("name") or f"{src.name} (Copy)").strip()
    with transaction.atomic():
        clone = InternProject.objects.create(
            stack=src.stack,
            name=new_name,
            slug=_unique_slug(InternProject, new_name),
            difficulty_level=src.difficulty_level,
            description=src.description,
            objectives=src.objectives,
            required_technologies=src.required_technologies,
            functional_requirements=src.functional_requirements,
            features_to_implement=src.features_to_implement,
            expected_output=src.expected_output,
            reference_materials=src.reference_materials,
            github_instructions=src.github_instructions,
            submission_requirements=src.submission_requirements,
            evaluation_criteria=src.evaluation_criteria,
            is_template=src.is_template,
            duration_days=src.duration_days,
            status="active",
            created_by=request.intern_profile,
        )
        for task in src.daily_tasks.all():
            t_copy = ProjectDailyTask.objects.create(
                project=clone,
                day_number=task.day_number,
                title=task.title,
                instructions=task.instructions,
                expected_deliverables=task.expected_deliverables,
                reference_links=task.reference_links,
                points_reward=task.points_reward,
            )
            for chk in task.checklist_items.all():
                t_copy.checklist_items.create(
                    title=chk.title,
                    order_index=chk.order_index,
                    is_required=chk.is_required,
                )
    return Response({"project": InternProjectSerializer(clone).data}, status=status.HTTP_201_CREATED)


# -----------------------------------------------------------------------------
# PART B: CODING PROBLEM BANK & DAILY PROBLEM SETS
# -----------------------------------------------------------------------------
@api_view(["GET", "POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_coding_problems_list_create(request):
    if request.method == "GET":
        qs = CodingProblem.objects.select_related("stack").order_by("-created_at")
        for param, field in (
            ("stack_id", "stack_id"),
            ("language", "language__iexact"),
            ("topic", "topic__icontains"),
            ("difficulty", "difficulty_level"),
            ("skill_level", "skill_level"),
        ):
            val = (request.GET.get(param) or "").strip()
            if val:
                qs = qs.filter(**{field: val})
        return Response({"problems": CodingProblemSerializer(qs, many=True).data}, status=status.HTTP_200_OK)

    title = (request.data.get("title") or "").strip()
    statement = (request.data.get("problem_statement") or "").strip()
    if not title or not statement:
        return Response({"detail": "title and problem_statement are required."}, status=status.HTTP_400_BAD_REQUEST)

    stack_id = request.data.get("stack") or None
    stack = TechnologyStack.objects.filter(id=stack_id).first() if stack_id else None

    prob = CodingProblem.objects.create(
        stack=stack,
        language=(request.data.get("language") or "Python").strip(),
        topic=(request.data.get("topic") or "Fundamentals").strip(),
        title=title,
        slug=_unique_slug(CodingProblem, title),
        problem_statement=statement,
        input_description=(request.data.get("input_description") or "").strip(),
        output_description=(request.data.get("output_description") or "").strip(),
        constraints=(request.data.get("constraints") or "").strip(),
        sample_input=(request.data.get("sample_input") or "").strip(),
        sample_output=(request.data.get("sample_output") or "").strip(),
        explanation=(request.data.get("explanation") or "").strip(),
        expected_solution_requirements=(request.data.get("expected_solution_requirements") or "").strip(),
        difficulty_level=(request.data.get("difficulty_level") or "easy").strip().lower(),
        skill_level=(request.data.get("skill_level") or "beginner").strip().lower(),
        points_reward=max(0, int(request.data.get("points_reward") or 10)),
        is_active=bool(request.data.get("is_active", True)),
        created_by=request.intern_profile,
        updated_by=request.intern_profile,
    )
    return Response({"problem": CodingProblemSerializer(prob).data}, status=status.HTTP_201_CREATED)


@api_view(["PATCH", "DELETE"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_coding_problem_detail(request, problem_id):
    prob = CodingProblem.objects.filter(id=problem_id).first()
    if not prob:
        return Response({"detail": "Coding problem not found."}, status=status.HTTP_404_NOT_FOUND)

    if request.method == "DELETE":
        prob.delete()
        return Response({"detail": "Coding problem deleted."}, status=status.HTTP_200_OK)

    if "stack" in request.data:
        sid = request.data.get("stack")
        prob.stack = TechnologyStack.objects.filter(id=sid).first() if sid else None
    if "title" in request.data and (request.data.get("title") or "").strip():
        prob.title = request.data["title"].strip()
        prob.slug = _unique_slug(CodingProblem, prob.title, exclude_id=prob.id)
    for field in (
        "language",
        "topic",
        "problem_statement",
        "input_description",
        "output_description",
        "constraints",
        "sample_input",
        "sample_output",
        "explanation",
        "expected_solution_requirements",
        "difficulty_level",
        "skill_level",
    ):
        if field in request.data:
            setattr(prob, field, (request.data.get(field) or "").strip())
    if "points_reward" in request.data:
        try:
            prob.points_reward = max(0, int(request.data["points_reward"]))
        except (TypeError, ValueError):
            pass
    if "is_active" in request.data:
        prob.is_active = bool(request.data["is_active"])

    prob.updated_by = request.intern_profile
    prob.save()
    return Response({"problem": CodingProblemSerializer(prob).data}, status=status.HTTP_200_OK)


@api_view(["GET", "POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_problem_sets_list_create(request):
    if request.method == "GET":
        sets = DailyProblemSet.objects.select_related("stack").prefetch_related("problems").order_by("-created_at")
        return Response({"problem_sets": DailyProblemSetSerializer(sets, many=True).data}, status=status.HTTP_200_OK)

    title = (request.data.get("title") or "").strip()
    if not title:
        return Response({"detail": "title is required."}, status=status.HTTP_400_BAD_REQUEST)

    stack_id = request.data.get("stack") or None
    stack = TechnologyStack.objects.filter(id=stack_id).first() if stack_id else None
    problem_ids = request.data.get("problem_ids") or []

    pset = DailyProblemSet.objects.create(
        title=title,
        stack=stack,
        skill_level=(request.data.get("skill_level") or "beginner").strip().lower(),
        description=(request.data.get("description") or "").strip(),
        created_by=request.intern_profile,
    )
    if isinstance(problem_ids, list) and problem_ids:
        pset.problems.set(CodingProblem.objects.filter(id__in=problem_ids))
    return Response({"problem_set": DailyProblemSetSerializer(pset).data}, status=status.HTTP_201_CREATED)


@api_view(["DELETE"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_problem_set_detail(request, set_id):
    pset = DailyProblemSet.objects.filter(id=set_id).first()
    if not pset:
        return Response({"detail": "Problem set not found."}, status=status.HTTP_404_NOT_FOUND)
    pset.delete()
    return Response({"detail": "Problem set deleted."}, status=status.HTTP_200_OK)


@api_view(["POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_assign_problems_bulk(request):
    intern_ids = request.data.get("intern_ids") or []
    problem_ids = list(request.data.get("problem_ids") or [])
    set_id = request.data.get("problem_set_id")
    if set_id:
        pset = DailyProblemSet.objects.filter(id=set_id).first()
        if pset:
            problem_ids.extend([str(pid) for pid in pset.problems.values_list("id", flat=True)])

    if not intern_ids or not problem_ids:
        return Response({"detail": "intern_ids and problem_ids (or problem_set_id) are required."}, status=status.HTTP_400_BAD_REQUEST)

    day_number = request.data.get("day_number")
    due_date = request.data.get("due_date") or None
    interns = list(InternProfile.objects.filter(id__in=intern_ids, role="student"))
    problems = list(CodingProblem.objects.filter(id__in=problem_ids))

    assigned_count = 0
    with transaction.atomic():
        for intern in interns:
            for prob in problems:
                _, created = StudentProblemProgress.objects.update_or_create(
                    intern=intern,
                    problem=prob,
                    defaults={
                        "day_number": int(day_number) if day_number else None,
                        "due_date": due_date,
                        "assigned_by": request.intern_profile,
                    },
                )
                if created:
                    assigned_count += 1

    return Response(
        {"detail": f"Assigned {len(problems)} coding problems across {len(interns)} student(s) ({assigned_count} new assignments)."},
        status=status.HTTP_200_OK,
    )


@api_view(["PATCH", "DELETE"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_coding_problem_progress_detail(request, progress_id):
    prog = StudentProblemProgress.objects.select_related("intern", "problem").filter(id=progress_id).first()
    if not prog:
        return Response({"detail": "Assigned coding problem not found."}, status=status.HTTP_404_NOT_FOUND)

    if request.method == "DELETE":
        prog.delete()
        return Response({"detail": "Coding problem unassigned."}, status=status.HTTP_200_OK)

    if "day_number" in request.data:
        dn = request.data.get("day_number")
        prog.day_number = int(dn) if dn else None
    if "due_date" in request.data:
        prog.due_date = request.data.get("due_date") or None
    if "problem" in request.data and request.data["problem"]:
        new_prob = CodingProblem.objects.filter(id=request.data["problem"]).first()
        if new_prob:
            prog.problem = new_prob
    prog.save()
    return Response({"problem_progress": StudentProblemProgressSerializer(prog).data}, status=status.HTTP_200_OK)


@api_view(["POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_verify_problem_progress(request, progress_id):
    prog = StudentProblemProgress.objects.select_related("intern", "problem").filter(id=progress_id).first()
    if not prog:
        return Response({"detail": "Problem progress record not found."}, status=status.HTTP_404_NOT_FOUND)

    verified = bool(request.data.get("is_admin_verified", True))
    feedback = (request.data.get("admin_feedback") or "").strip()
    points_raw = request.data.get("points_awarded")

    with transaction.atomic():
        prog.is_admin_verified = verified
        prog.verified_by = request.intern_profile if verified else None
        prog.verified_at = timezone.now() if verified else None
        if feedback:
            prog.admin_feedback = feedback

        if verified and prog.points_awarded == 0:
            pts = prog.problem.points_reward if (points_raw is None or points_raw == "") else max(0, int(points_raw))
            if pts > 0:
                prog.points_awarded = pts
                record_points_transaction(
                    intern=prog.intern,
                    amount=pts,
                    reason=f"Verified Coding Problem: {prog.problem.title}",
                    source_type="coding_problem_verified",
                    reference_id=str(prog.id),
                    awarded_by=request.intern_profile,
                )
        prog.save()

    return Response({"problem_progress": StudentProblemProgressSerializer(prog).data}, status=status.HTTP_200_OK)


# -----------------------------------------------------------------------------
# PART A/H: INDIVIDUAL STUDENT 360 WORKSPACE, STACK, SCHEDULE PLANNER & ANALYTICS
# -----------------------------------------------------------------------------
@api_view(["GET"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_student_workspace(request, intern_id):
    intern = InternProfile.objects.select_related("user").filter(id=intern_id, role="student").first()
    if not intern:
        return Response({"detail": "Student not found."}, status=status.HTTP_404_NOT_FOUND)

    stack_asn = StudentStackAssignment.objects.select_related("stack").filter(intern=intern).first()
    learning_assignments = StudentLearningAssignment.objects.select_related(
        "learning_module__stack", "learning_module__linked_practice_module"
    ).filter(intern=intern)

    progress_by_mod = {
        p.learning_module_id: p
        for p in LearningModuleProgress.objects.filter(intern=intern)
    }
    learning_out = []
    for la in learning_assignments:
        mod_data = LearningModuleSerializer(la.learning_module).data
        p = progress_by_mod.get(la.learning_module_id)
        learning_out.append(
            {
                "assignment_id": str(la.id),
                "day_number": la.day_number,
                "due_date": la.due_date.isoformat() if la.due_date else None,
                "module": mod_data,
                "progress": LearningModuleProgressSerializer(p).data if p else None,
            }
        )

    project_assignments = []
    for asn in ProjectAssignment.objects.select_related("project").filter(intern=intern):
        metrics = _assignment_progress_metrics(asn)
        metrics.pop("_rows", None)
        project_assignments.append(
            {
                "assignment_id": str(asn.id),
                "project_id": str(asn.project_id),
                "project_name": asn.project.name,
                "difficulty_level": asn.project.difficulty_level,
                "status": asn.status,
                "assigned_date": asn.assigned_date.isoformat() if asn.assigned_date else None,
                "start_date": asn.start_date.isoformat() if asn.start_date else None,
                "due_date": asn.due_date.isoformat() if asn.due_date else None,
                "github_repo_url": asn.github_repo_url,
                "live_url": asn.live_url,
                **metrics,
            }
        )

    problem_progress = StudentProblemProgress.objects.select_related(
        "problem__stack", "verified_by"
    ).filter(intern=intern)

    schedule_days = DailyScheduleDay.objects.filter(intern=intern).prefetch_related(
        "learning_modules", "coding_problems", "syllabus_chapters__steps"
    ).select_related(
        "project_assignment__project",
        "project_task",
        "linked_practice_chapter__module",
        "syllabus_subject",
    )

    daily_submissions = DailyWorkSubmission.objects.select_related("reviewed_by").filter(intern=intern)
    linkedin_submissions = LinkedInActivitySubmission.objects.select_related("reviewed_by").filter(intern=intern)
    performance = _build_student_performance_stats(intern)

    return Response(
        {
            "student": {
                "id": str(intern.id),
                "username": intern.user.username,
                "full_name": intern.full_name,
                "email": intern.email,
                "phone": intern.phone,
                "track": intern.track,
                "batch": intern.batch,
                "total_points": intern.total_points,
                "is_active": intern.is_active,
            },
            "stack_assignment": StudentStackAssignmentSerializer(stack_asn).data if stack_asn else None,
            "performance": performance,
            "learning_assignments": learning_out,
            "project_assignments": project_assignments,
            "problem_assignments": StudentProblemProgressSerializer(problem_progress, many=True).data,
            "schedule_days": [_serialize_schedule_day(d, intern, include_locked_project_details=True) for d in schedule_days],
            "daily_submissions": DailyWorkSubmissionSerializer(daily_submissions, many=True).data,
            "linkedin_submissions": LinkedInActivitySubmissionSerializer(linkedin_submissions, many=True).data,
        },
        status=status.HTTP_200_OK,
    )


@api_view(["PATCH"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_student_stack_update(request, intern_id):
    intern = InternProfile.objects.filter(id=intern_id, role="student").first()
    if not intern:
        return Response({"detail": "Student not found."}, status=status.HTTP_404_NOT_FOUND)

    stack_id = request.data.get("stack") or None
    stack = TechnologyStack.objects.filter(id=stack_id).first() if stack_id else None
    skill_level = (request.data.get("skill_level") or "beginner").strip().lower()
    if skill_level not in ("beginner", "intermediate", "advanced"):
        skill_level = "beginner"

    start_date_raw = request.data.get("start_date")
    if start_date_raw:
        start_d = date.fromisoformat(str(start_date_raw))
    else:
        start_d = timezone.localdate()

    try:
        duration = max(1, int(request.data.get("duration_days") or 30))
    except (TypeError, ValueError):
        duration = 30

    asn_status = (request.data.get("status") or "active").strip().lower()
    if asn_status not in ("active", "paused", "completed"):
        asn_status = "active"

    scaffold_days = bool(request.data.get("scaffold_days", True))

    with transaction.atomic():
        asn, _ = StudentStackAssignment.objects.update_or_create(
            intern=intern,
            defaults={
                "stack": stack,
                "skill_level": skill_level,
                "start_date": start_d,
                "duration_days": duration,
                "status": asn_status,
                "assigned_by": request.intern_profile,
            },
        )
        if stack:
            intern.track = stack.name
            intern.save(update_fields=["track", "updated_at"])

        if scaffold_days:
            for d in range(1, duration + 1):
                cal_date = start_d + timedelta(days=d - 1)
                day_obj, created = DailyScheduleDay.objects.get_or_create(
                    intern=intern,
                    day_number=d,
                    defaults={
                        "scheduled_date": cal_date,
                        "title": f"Day {d:02d}",
                        "created_by": request.intern_profile,
                        "updated_by": request.intern_profile,
                    },
                )
                if not created and not day_obj.scheduled_date:
                    day_obj.scheduled_date = cal_date
                    day_obj.save(update_fields=["scheduled_date", "updated_at"])

    return Response({"stack_assignment": StudentStackAssignmentSerializer(asn).data}, status=status.HTTP_200_OK)


@api_view(["POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_student_assign_learning(request, intern_id):
    intern = InternProfile.objects.filter(id=intern_id, role="student").first()
    if not intern:
        return Response({"detail": "Student not found."}, status=status.HTTP_404_NOT_FOUND)

    module_ids = request.data.get("learning_module_ids") or []
    remove_id = request.data.get("remove_module_id")
    if remove_id:
        StudentLearningAssignment.objects.filter(intern=intern, learning_module_id=remove_id).delete()
        return Response({"detail": "Learning module unassigned."}, status=status.HTTP_200_OK)

    day_number = request.data.get("day_number")
    due_date = request.data.get("due_date") or None
    replace_all = bool(request.data.get("replace_all", False))
    mods = LearningModule.objects.filter(id__in=module_ids)

    with transaction.atomic():
        if replace_all:
            StudentLearningAssignment.objects.filter(intern=intern).exclude(
                learning_module_id__in=[m.id for m in mods]
            ).delete()
        for m in mods:
            StudentLearningAssignment.objects.update_or_create(
                intern=intern,
                learning_module=m,
                defaults={
                    "day_number": int(day_number) if day_number else None,
                    "due_date": due_date,
                    "assigned_by": request.intern_profile,
                },
            )
    return Response({"detail": f"Updated {mods.count()} learning module assignment(s)."}, status=status.HTTP_200_OK)


@api_view(["PUT", "DELETE"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_student_schedule_day_upsert(request, intern_id, day_number):
    intern = InternProfile.objects.filter(id=intern_id, role="student").first()
    if not intern:
        return Response({"detail": "Student not found."}, status=status.HTTP_404_NOT_FOUND)

    if request.method == "DELETE":
        DailyScheduleDay.objects.filter(intern=intern, day_number=day_number).delete()
        return Response({"detail": f"Day {day_number:02d} removed from schedule."}, status=status.HTTP_200_OK)

    stack_asn = StudentStackAssignment.objects.filter(intern=intern).first()
    default_date = (
        stack_asn.start_date + timedelta(days=day_number - 1)
        if stack_asn and stack_asn.start_date
        else timezone.localdate() + timedelta(days=day_number - 1)
    )

    scheduled_date = request.data.get("scheduled_date") or default_date
    proj_asn_id = request.data.get("project_assignment_id") or None
    proj_task_id = request.data.get("project_task_id") or None
    prac_chap_id = request.data.get("linked_practice_chapter_id") or None
    syl_subj_id = request.data.get("syllabus_subject_id") or None
    syl_chap_ids = request.data.get("syllabus_chapter_ids")

    proj_asn = ProjectAssignment.objects.filter(id=proj_asn_id, intern=intern).first() if proj_asn_id else None
    proj_task = (
        ProjectDailyTask.objects.filter(id=proj_task_id, project=proj_asn.project).first()
        if (proj_asn and proj_task_id)
        else None
    )
    prac_chap = InternChapter.objects.filter(id=prac_chap_id).first() if prac_chap_id else None
    syl_subj = InternModule.objects.filter(id=syl_subj_id).first() if syl_subj_id else None
    syl_chaps = list(InternChapter.objects.filter(id__in=syl_chap_ids)) if isinstance(syl_chap_ids, list) else None

    if syl_chaps and not syl_subj:
        syl_subj = syl_chaps[0].module
    if syl_chaps and not prac_chap:
        prac_chap = syl_chaps[0]

    try:
        duration_mins = max(15, int(request.data.get("learning_duration_minutes") or 120))
    except (TypeError, ValueError):
        duration_mins = 120

    with transaction.atomic():
        day_obj, _ = DailyScheduleDay.objects.update_or_create(
            intern=intern,
            day_number=day_number,
            defaults={
                "scheduled_date": scheduled_date,
                "title": (request.data.get("title") or (syl_subj.title if syl_subj else f"Day {day_number:02d}")).strip(),
                "learning_duration_minutes": duration_mins,
                "start_time": (request.data.get("start_time") or "").strip()[:16],
                "end_time": (request.data.get("end_time") or "").strip()[:16],
                "timing_note": (request.data.get("timing_note") or "").strip()[:160],
                "syllabus_subject": syl_subj,
                "linked_practice_chapter": prac_chap,
                "project_assignment": proj_asn,
                "project_task": proj_task,
                "custom_task_title": (request.data.get("custom_task_title") or "").strip(),
                "custom_task_instructions": (request.data.get("custom_task_instructions") or "").strip(),
                "linkedin_required": bool(request.data.get("linkedin_required", False)),
                "linkedin_prompt": (
                    request.data.get("linkedin_prompt")
                    or "Share today's learning takeaway on LinkedIn and submit the post URL."
                ).strip(),
                "screenshot_required": bool(request.data.get("screenshot_required", True)),
                "requires_approval": bool(request.data.get("requires_approval", True)),
                "is_active": bool(request.data.get("is_active", True)),
                "deadline_at": request.data.get("deadline_at") or None,
                "updated_by": request.intern_profile,
            },
        )
        if syl_chaps is not None:
            day_obj.syllabus_chapters.set(syl_chaps)
            if request.data.get("unlock_chapters"):
                InternChapter.objects.filter(id__in=[c.id for c in syl_chaps]).update(unlock_steps=True)
        if not day_obj.created_by_id:
            day_obj.created_by = request.intern_profile
            day_obj.save(update_fields=["created_by"])

        if "learning_module_ids" in request.data:
            lm_ids = request.data.get("learning_module_ids") or []
            lms = list(LearningModule.objects.filter(id__in=lm_ids))
            day_obj.learning_modules.set(lms)
            for lm in lms:
                StudentLearningAssignment.objects.get_or_create(
                    intern=intern,
                    learning_module=lm,
                    defaults={"day_number": day_number, "due_date": day_obj.scheduled_date, "assigned_by": request.intern_profile},
                )

        if "coding_problem_ids" in request.data:
            cp_ids = request.data.get("coding_problem_ids") or []
            cps = list(CodingProblem.objects.filter(id__in=cp_ids))
            day_obj.coding_problems.set(cps)
            for cp in cps:
                StudentProblemProgress.objects.update_or_create(
                    intern=intern,
                    problem=cp,
                    defaults={"day_number": day_number, "due_date": day_obj.scheduled_date, "assigned_by": request.intern_profile},
                )

    return Response(
        {"schedule_day": _serialize_schedule_day(day_obj, intern, include_locked_project_details=True)},
        status=status.HTTP_200_OK,
    )


@api_view(["POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_student_schedule_copy(request, intern_id):
    src_intern = InternProfile.objects.filter(id=intern_id, role="student").first()
    if not src_intern:
        return Response({"detail": "Source student not found."}, status=status.HTTP_404_NOT_FOUND)

    target_ids = request.data.get("target_intern_ids") or []
    targets = list(InternProfile.objects.filter(id__in=target_ids, role="student").exclude(id=src_intern.id))
    if not targets:
        return Response({"detail": "Select at least one target student."}, status=status.HTTP_400_BAD_REQUEST)

    src_days = list(
        DailyScheduleDay.objects.filter(intern=src_intern).prefetch_related(
            "learning_modules", "coding_problems", "syllabus_chapters"
        )
    )
    src_stack = StudentStackAssignment.objects.filter(intern=src_intern).first()

    with transaction.atomic():
        for tgt in targets:
            tgt_stack = StudentStackAssignment.objects.filter(intern=tgt).first()
            base_date = tgt_stack.start_date if (tgt_stack and tgt_stack.start_date) else timezone.localdate()
            if src_stack and not tgt_stack:
                StudentStackAssignment.objects.create(
                    intern=tgt,
                    stack=src_stack.stack,
                    skill_level=src_stack.skill_level,
                    start_date=base_date,
                    duration_days=src_stack.duration_days,
                    assigned_by=request.intern_profile,
                )

            for sday in src_days:
                cal_date = base_date + timedelta(days=sday.day_number - 1)
                d_copy, _ = DailyScheduleDay.objects.update_or_create(
                    intern=tgt,
                    day_number=sday.day_number,
                    defaults={
                        "scheduled_date": cal_date,
                        "title": sday.title,
                        "learning_duration_minutes": sday.learning_duration_minutes,
                        "start_time": sday.start_time,
                        "end_time": sday.end_time,
                        "timing_note": sday.timing_note,
                        "syllabus_subject": sday.syllabus_subject,
                        "linked_practice_chapter": sday.linked_practice_chapter,
                        "custom_task_title": sday.custom_task_title,
                        "custom_task_instructions": sday.custom_task_instructions,
                        "linkedin_required": sday.linkedin_required,
                        "linkedin_prompt": sday.linkedin_prompt,
                        "screenshot_required": sday.screenshot_required,
                        "requires_approval": sday.requires_approval,
                        "is_active": sday.is_active,
                        "created_by": request.intern_profile,
                        "updated_by": request.intern_profile,
                    },
                )
                lms = list(sday.learning_modules.all())
                cps = list(sday.coding_problems.all())
                scs = list(sday.syllabus_chapters.all())
                d_copy.learning_modules.set(lms)
                d_copy.coding_problems.set(cps)
                d_copy.syllabus_chapters.set(scs)
                for lm in lms:
                    StudentLearningAssignment.objects.get_or_create(
                        intern=tgt,
                        learning_module=lm,
                        defaults={"day_number": sday.day_number, "due_date": cal_date, "assigned_by": request.intern_profile},
                    )
                for cp in cps:
                    StudentProblemProgress.objects.get_or_create(
                        intern=tgt,
                        problem=cp,
                        defaults={"day_number": sday.day_number, "due_date": cal_date, "assigned_by": request.intern_profile},
                    )

    return Response(
        {"detail": f"Copied {len(src_days)} scheduled day(s) to {len(targets)} student(s)."},
        status=status.HTTP_200_OK,
    )


@api_view(["POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_assign_syllabus_daily_plan(request):
    """
    Assigns Day-wise Syllabus Subjects, Chapters, and Learning Timing across one or more interns in one call.
    """
    intern_ids = request.data.get("intern_ids") or []
    days_payload = request.data.get("days") or []
    interns = list(InternProfile.objects.filter(id__in=intern_ids, role="student"))
    if not interns:
        return Response({"detail": "Select at least one student."}, status=status.HTTP_400_BAD_REQUEST)
    if not isinstance(days_payload, list) or len(days_payload) == 0:
        return Response({"detail": "Provide at least one day in the schedule."}, status=status.HTTP_400_BAD_REQUEST)

    raw_start = (request.data.get("start_date") or "").strip()
    try:
        start_d = date.fromisoformat(raw_start) if raw_start else timezone.localdate()
    except ValueError:
        start_d = timezone.localdate()

    default_start_time = (request.data.get("default_start_time") or "").strip()[:16]
    default_end_time = (request.data.get("default_end_time") or "").strip()[:16]
    try:
        default_dur = max(15, int(request.data.get("default_duration_minutes") or 120))
    except (TypeError, ValueError):
        default_dur = 120
    default_note = (request.data.get("default_timing_note") or "").strip()[:160]
    replace_existing = bool(request.data.get("replace_existing", False))
    unlock_chapters = bool(request.data.get("unlock_chapters", True))

    all_subj_ids = {row.get("syllabus_subject_id") for row in days_payload if row.get("syllabus_subject_id")}
    all_chap_ids = {
        cid
        for row in days_payload
        for cid in (row.get("syllabus_chapter_ids") or [])
        if cid
    }
    subj_map = {str(s.id): s for s in InternModule.objects.filter(id__in=all_subj_ids)}
    chap_map = {str(c.id): c for c in InternChapter.objects.filter(id__in=all_chap_ids)}

    max_day = max(int(row.get("day_number") or idx + 1) for idx, row in enumerate(days_payload))

    with transaction.atomic():
        if unlock_chapters and chap_map:
            InternChapter.objects.filter(id__in=[c.id for c in chap_map.values()]).update(unlock_steps=True)

        for intern in interns:
            stack_asn = StudentStackAssignment.objects.filter(intern=intern).first()
            if stack_asn:
                stack_asn.start_date = start_d
                stack_asn.duration_days = max(stack_asn.duration_days, max_day)
                stack_asn.save(update_fields=["start_date", "duration_days", "updated_at"])
            else:
                StudentStackAssignment.objects.create(
                    intern=intern,
                    start_date=start_d,
                    duration_days=max(1, max_day),
                    assigned_by=request.intern_profile,
                )

            if replace_existing:
                DailyScheduleDay.objects.filter(intern=intern).delete()

            for idx, row in enumerate(days_payload):
                try:
                    day_num = max(1, int(row.get("day_number") or idx + 1))
                except (TypeError, ValueError):
                    day_num = idx + 1

                row_date_raw = (row.get("scheduled_date") or "").strip()
                try:
                    row_date = date.fromisoformat(row_date_raw) if row_date_raw else start_d + timedelta(days=day_num - 1)
                except ValueError:
                    row_date = start_d + timedelta(days=day_num - 1)

                subj = subj_map.get(str(row.get("syllabus_subject_id") or ""))
                chaps = [chap_map[str(cid)] for cid in (row.get("syllabus_chapter_ids") or []) if str(cid) in chap_map]
                if chaps and not subj:
                    subj = chaps[0].module

                try:
                    dur_mins = max(15, int(row.get("learning_duration_minutes") or default_dur))
                except (TypeError, ValueError):
                    dur_mins = default_dur

                title = (
                    (row.get("title") or "").strip()
                    or (chaps[0].title if len(chaps) == 1 else (subj.title if subj else f"Day {day_num:02d}"))
                )

                day_obj, _ = DailyScheduleDay.objects.update_or_create(
                    intern=intern,
                    day_number=day_num,
                    defaults={
                        "scheduled_date": row_date,
                        "title": title[:220],
                        "learning_duration_minutes": dur_mins,
                        "start_time": (row.get("start_time") if row.get("start_time") is not None else default_start_time).strip()[:16],
                        "end_time": (row.get("end_time") if row.get("end_time") is not None else default_end_time).strip()[:16],
                        "timing_note": (row.get("timing_note") if row.get("timing_note") is not None else default_note).strip()[:160],
                        "syllabus_subject": subj,
                        "linked_practice_chapter": chaps[0] if chaps else None,
                        "custom_task_title": (row.get("custom_task_title") or "").strip()[:220],
                        "custom_task_instructions": (row.get("custom_task_instructions") or "").strip(),
                        "linkedin_required": bool(row.get("linkedin_required", False)),
                        "screenshot_required": bool(row.get("screenshot_required", True)),
                        "requires_approval": bool(row.get("requires_approval", True)),
                        "is_active": True,
                        "updated_by": request.intern_profile,
                    },
                )
                if not day_obj.created_by_id:
                    day_obj.created_by = request.intern_profile
                    day_obj.save(update_fields=["created_by"])
                day_obj.syllabus_chapters.set(chaps)

    return Response(
        {
            "detail": f"Scheduled {len(days_payload)} day(s) of syllabus learning & timing for {len(interns)} student(s)."
        },
        status=status.HTTP_200_OK,
    )


# -----------------------------------------------------------------------------
# PART G: ADMIN DAILY SUBMISSION & LINKEDIN REVIEW QUEUES + COHORT REPORTS
# -----------------------------------------------------------------------------
@api_view(["GET"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_daily_submissions_list(request):
    qs = DailyWorkSubmission.objects.select_related("intern__user", "reviewed_by").order_by("-submitted_at")
    st_filter = (request.GET.get("status") or "").strip().lower()
    student_id = (request.GET.get("student_id") or "").strip()
    day_num = (request.GET.get("day_number") or "").strip()
    stack_id = (request.GET.get("stack_id") or "").strip()

    if st_filter and st_filter != "all":
        qs = qs.filter(status=st_filter)
    if student_id:
        qs = qs.filter(intern_id=student_id)
    if day_num:
        try:
            qs = qs.filter(day_number=int(day_num))
        except ValueError:
            pass
    if stack_id:
        qs = qs.filter(intern__stack_assignment__stack_id=stack_id)

    return Response({"submissions": DailyWorkSubmissionSerializer(qs[:150], many=True).data}, status=status.HTTP_200_OK)


@api_view(["POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_review_daily_submission(request, submission_id):
    sub = DailyWorkSubmission.objects.select_related("intern").filter(id=submission_id).first()
    if not sub:
        return Response({"detail": "Daily submission not found."}, status=status.HTTP_404_NOT_FOUND)

    action = (request.data.get("action") or "").strip().lower()
    if action not in ("under_review", "approve", "reject", "resubmission_required"):
        return Response(
            {"detail": "action must be under_review, approve, reject, or resubmission_required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    feedback = (request.data.get("admin_feedback") or "").strip()
    if action in ("reject", "resubmission_required") and not feedback:
        return Response({"detail": "Feedback is required when rejecting or requesting resubmission."}, status=status.HTTP_400_BAD_REQUEST)

    with transaction.atomic():
        if action == "under_review":
            sub.status = "under_review"
        elif action == "approve":
            pts_raw = request.data.get("points_awarded")
            pts = 20 if (pts_raw is None or pts_raw == "") else max(0, int(pts_raw))
            sub.status = "approved"
            if sub.points_awarded == 0 and pts > 0:
                sub.points_awarded = pts
                record_points_transaction(
                    intern=sub.intern,
                    amount=pts,
                    reason=f"Daily Work Approved (Day {sub.day_number:02d})",
                    source_type="daily_work_approval",
                    reference_id=str(sub.id),
                    awarded_by=request.intern_profile,
                )
        else:
            sub.status = action

        if feedback or action != "under_review":
            sub.admin_feedback = feedback
        sub.reviewed_by = request.intern_profile
        sub.reviewed_at = timezone.now()
        sub.save()

    return Response({"submission": DailyWorkSubmissionSerializer(sub).data}, status=status.HTTP_200_OK)


@api_view(["GET"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_linkedin_submissions_list(request):
    qs = LinkedInActivitySubmission.objects.select_related("intern__user", "reviewed_by").order_by("-submitted_at")
    st_filter = (request.GET.get("status") or "").strip().lower()
    student_id = (request.GET.get("student_id") or "").strip()
    if st_filter and st_filter != "all":
        qs = qs.filter(status=st_filter)
    if student_id:
        qs = qs.filter(intern_id=student_id)
    return Response({"submissions": LinkedInActivitySubmissionSerializer(qs[:150], many=True).data}, status=status.HTTP_200_OK)


@api_view(["POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_review_linkedin_submission(request, submission_id):
    sub = LinkedInActivitySubmission.objects.select_related("intern").filter(id=submission_id).first()
    if not sub:
        return Response({"detail": "LinkedIn submission not found."}, status=status.HTTP_404_NOT_FOUND)

    action = (request.data.get("action") or "").strip().lower()
    if action not in ("under_review", "approve", "reject", "resubmission_required"):
        return Response({"detail": "Invalid action."}, status=status.HTTP_400_BAD_REQUEST)

    feedback = (request.data.get("admin_feedback") or "").strip()
    if action in ("reject", "resubmission_required") and not feedback:
        return Response({"detail": "Feedback is required when rejecting or requesting resubmission."}, status=status.HTTP_400_BAD_REQUEST)

    with transaction.atomic():
        if action == "under_review":
            sub.status = "under_review"
        elif action == "approve":
            pts_raw = request.data.get("points_awarded")
            pts = 15 if (pts_raw is None or pts_raw == "") else max(0, int(pts_raw))
            sub.status = "approved"
            if sub.points_awarded == 0 and pts > 0:
                sub.points_awarded = pts
                record_points_transaction(
                    intern=sub.intern,
                    amount=pts,
                    reason=f"LinkedIn Activity Approved (Day {sub.day_number:02d})",
                    source_type="linkedin_approval",
                    reference_id=str(sub.id),
                    awarded_by=request.intern_profile,
                )
        else:
            sub.status = action
        if feedback or action != "under_review":
            sub.admin_feedback = feedback
        sub.reviewed_by = request.intern_profile
        sub.reviewed_at = timezone.now()
        sub.save()

    return Response({"submission": LinkedInActivitySubmissionSerializer(sub).data}, status=status.HTTP_200_OK)


@api_view(["GET"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_performance_reports(request):
    students = InternProfile.objects.select_related("user").filter(role="student").order_by("full_name")
    stack_id = (request.GET.get("stack_id") or "").strip()
    batch = (request.GET.get("batch") or "").strip()
    if stack_id:
        students = students.filter(stack_assignment__stack_id=stack_id)
    if batch:
        students = students.filter(batch=batch)

    rows = []
    for st in students:
        stack_asn = StudentStackAssignment.objects.select_related("stack").filter(intern=st).first()
        perf = _build_student_performance_stats(st)
        rows.append(
            {
                "intern_id": str(st.id),
                "full_name": st.full_name,
                "username": st.user.username,
                "batch": st.batch,
                "stack_name": stack_asn.stack.name if (stack_asn and stack_asn.stack) else st.track,
                "skill_level": stack_asn.skill_level if stack_asn else "beginner",
                "total_points": st.total_points,
                "performance": perf,
            }
        )
    return Response({"reports": rows}, status=status.HTTP_200_OK)


# -----------------------------------------------------------------------------
# PART C, D, E, F: STUDENT PERSONALIZED LMS WORKSPACE ENDPOINTS
# -----------------------------------------------------------------------------
@api_view(["GET"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternStudent])
def student_lms_dashboard(request):
    intern: InternProfile = request.intern_profile
    stack_asn = StudentStackAssignment.objects.select_related("stack").filter(intern=intern).first()
    perf = _build_student_performance_stats(intern)
    current_day = perf["current_day"]

    today_obj = DailyScheduleDay.objects.filter(intern=intern, day_number=current_day, is_active=True).first()
    if not today_obj:
        today_obj = DailyScheduleDay.objects.filter(intern=intern, is_active=True).order_by("day_number").first()

    upcoming_qs = DailyScheduleDay.objects.filter(
        intern=intern, day_number__gt=current_day, is_active=True
    ).order_by("day_number")[:5]

    return Response(
        {
            "stack_assignment": StudentStackAssignmentSerializer(stack_asn).data if stack_asn else None,
            "performance": perf,
            "today_schedule": _serialize_schedule_day(today_obj, intern) if today_obj else None,
            "upcoming_preview": [_serialize_schedule_day(d, intern) for d in upcoming_qs],
        },
        status=status.HTTP_200_OK,
    )


@api_view(["GET"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternStudent])
def student_today_tasks(request):
    intern: InternProfile = request.intern_profile
    current_day, start_d, duration = _compute_current_internship_day(intern)

    day_param = request.GET.get("day")
    target_day = current_day
    if day_param:
        try:
            requested = int(day_param)
            if requested <= current_day:
                target_day = max(1, requested)
            else:
                return Response(
                    {"detail": "Future days cannot be opened ahead of your current internship day."},
                    status=status.HTTP_403_FORBIDDEN,
                )
        except ValueError:
            pass

    schedule_day = (
        DailyScheduleDay.objects.filter(intern=intern, day_number=target_day, is_active=True)
        .prefetch_related("learning_modules", "coding_problems", "syllabus_chapters__steps")
        .select_related(
            "project_assignment__project",
            "project_task",
            "linked_practice_chapter__module",
            "syllabus_subject",
        )
        .first()
    )

    scheduled_data = _serialize_schedule_day(schedule_day, intern) if schedule_day else None

    # Fallback/supplemental active project task & problems assigned directly to this day
    fallback_problems = []
    if not scheduled_data or not scheduled_data["coding_problems"]:
        prob_rows = StudentProblemProgress.objects.select_related("problem__stack").filter(
            intern=intern, day_number=target_day
        )
        fallback_problems = StudentProblemProgressSerializer(prob_rows, many=True).data

    day_daily_subs = DailyWorkSubmission.objects.filter(intern=intern, day_number=target_day).order_by("-submitted_at")
    day_li_subs = LinkedInActivitySubmission.objects.filter(intern=intern, day_number=target_day).order_by("-submitted_at")

    available_days = list(
        DailyScheduleDay.objects.filter(intern=intern, day_number__lte=current_day, is_active=True)
        .order_by("day_number")
        .values("day_number", "title", "scheduled_date")
    )

    return Response(
        {
            "current_day": current_day,
            "viewing_day": target_day,
            "start_date": start_d.isoformat() if start_d else None,
            "duration_days": duration,
            "available_days": available_days,
            "schedule": scheduled_data,
            "fallback_problems": fallback_problems,
            "daily_submissions": DailyWorkSubmissionSerializer(day_daily_subs, many=True).data,
            "linkedin_submissions": LinkedInActivitySubmissionSerializer(day_li_subs, many=True).data,
        },
        status=status.HTTP_200_OK,
    )


@api_view(["GET"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternStudent])
def student_upcoming_tasks(request):
    intern: InternProfile = request.intern_profile
    current_day, _, _ = _compute_current_internship_day(intern)
    upcoming_days = (
        DailyScheduleDay.objects.filter(intern=intern, day_number__gt=current_day, is_active=True)
        .prefetch_related("learning_modules", "coding_problems", "syllabus_chapters__steps")
        .select_related(
            "project_assignment__project",
            "project_task",
            "linked_practice_chapter__module",
            "syllabus_subject",
        )
        .order_by("day_number")
    )
    return Response(
        {
            "current_day": current_day,
            "upcoming_days": [_serialize_schedule_day(d, intern) for d in upcoming_days],
        },
        status=status.HTTP_200_OK,
    )


@api_view(["GET"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternStudent])
def student_my_learning(request):
    intern: InternProfile = request.intern_profile
    assignments = StudentLearningAssignment.objects.select_related(
        "learning_module__stack",
        "learning_module__category",
        "learning_module__linked_practice_module",
        "learning_module__linked_practice_chapter",
    ).filter(intern=intern)

    assigned_map = {a.learning_module_id: a for a in assignments}
    # Include modules attached via schedule days too
    sched_days = DailyScheduleDay.objects.filter(intern=intern).prefetch_related("learning_modules__stack")
    all_mods = {a.learning_module_id: a.learning_module for a in assignments}
    day_lookup = {a.learning_module_id: a.day_number for a in assignments}
    for sd in sched_days:
        for lm in sd.learning_modules.all():
            all_mods.setdefault(lm.id, lm)
            day_lookup.setdefault(lm.id, sd.day_number)

    progress_map = {
        p.learning_module_id: p
        for p in LearningModuleProgress.objects.filter(intern=intern, learning_module_id__in=all_mods.keys())
    }

    items = []
    for mid, mod in all_mods.items():
        if not mod.is_active:
            continue
        prog = progress_map.get(mid)
        asn = assigned_map.get(mid)
        data = LearningModuleSerializer(mod).data
        data["day_number"] = day_lookup.get(mid)
        data["due_date"] = asn.due_date.isoformat() if (asn and asn.due_date) else None
        data["progress"] = (
            LearningModuleProgressSerializer(prog).data
            if prog
            else {
                "is_opened": False,
                "learning_completed": False,
                "practice_completed": False,
                "quiz_score": None,
            }
        )
        items.append(data)

    items.sort(key=lambda x: ((x["day_number"] or 999), x["order_index"], x["title"]))
    return Response({"modules": items}, status=status.HTTP_200_OK)


@api_view(["POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternStudent])
def student_learning_module_open(request, module_id):
    intern: InternProfile = request.intern_profile
    mod = LearningModule.objects.filter(id=module_id, is_active=True).first()
    if not mod:
        return Response({"detail": "Learning module not found."}, status=status.HTTP_404_NOT_FOUND)

    prog, _ = LearningModuleProgress.objects.get_or_create(intern=intern, learning_module=mod)
    if not prog.is_opened:
        prog.is_opened = True
        prog.opened_at = timezone.now()
        # CRITICAL RULE: Opening a module must NOT mark it complete automatically.
        prog.save(update_fields=["is_opened", "opened_at", "updated_at"])
    return Response({"progress": LearningModuleProgressSerializer(prog).data}, status=status.HTTP_200_OK)


@api_view(["POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternStudent])
def student_learning_module_complete(request, module_id):
    intern: InternProfile = request.intern_profile
    mod = LearningModule.objects.filter(id=module_id, is_active=True).first()
    if not mod:
        return Response({"detail": "Learning module not found."}, status=status.HTTP_404_NOT_FOUND)

    prog, _ = LearningModuleProgress.objects.get_or_create(intern=intern, learning_module=mod)
    prog.is_opened = True
    prog.opened_at = prog.opened_at or timezone.now()
    if "learning_completed" in request.data:
        prog.learning_completed = bool(request.data["learning_completed"])
    else:
        prog.learning_completed = True
    if "practice_completed" in request.data:
        prog.practice_completed = bool(request.data["practice_completed"])
    if "quiz_score" in request.data and request.data["quiz_score"] is not None:
        try:
            prog.quiz_score = int(request.data["quiz_score"])
        except (TypeError, ValueError):
            pass
    if prog.learning_completed and not prog.completed_at:
        prog.completed_at = timezone.now()
    prog.save()
    return Response({"progress": LearningModuleProgressSerializer(prog).data}, status=status.HTTP_200_OK)


@api_view(["GET"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternStudent])
def student_coding_problems(request):
    intern: InternProfile = request.intern_profile
    qs = StudentProblemProgress.objects.select_related(
        "problem__stack", "verified_by"
    ).filter(intern=intern).order_by("day_number", "-created_at")

    day_param = (request.GET.get("day") or "").strip()
    if day_param:
        try:
            qs = qs.filter(day_number=int(day_param))
        except ValueError:
            pass

    items = StudentProblemProgressSerializer(qs, many=True).data
    return Response(
        {
            "problems": items,
            "stats": {
                "total": len(items),
                "self_solved": sum(1 for i in items if i["is_self_solved"]),
                "admin_verified": sum(1 for i in items if i["is_admin_verified"]),
            },
        },
        status=status.HTTP_200_OK,
    )


@api_view(["POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternStudent])
def student_coding_problem_toggle_solved(request, progress_id):
    intern: InternProfile = request.intern_profile
    prog = StudentProblemProgress.objects.select_related("problem").filter(id=progress_id, intern=intern).first()
    if not prog:
        return Response({"detail": "Assigned coding problem not found."}, status=status.HTTP_404_NOT_FOUND)

    # CRITICAL RULE: Students can ONLY toggle their self-declared solved status;
    # students must NEVER be able to set is_admin_verified.
    is_solved = bool(request.data.get("is_self_solved", not prog.is_self_solved))
    prog.is_self_solved = is_solved
    prog.self_solved_at = timezone.now() if is_solved else None
    if "solution_notes" in request.data:
        prog.solution_notes = (request.data.get("solution_notes") or "").strip()
    if "solution_url" in request.data:
        prog.solution_url = (request.data.get("solution_url") or "").strip()
    prog.save(
        update_fields=[
            "is_self_solved",
            "self_solved_at",
            "solution_notes",
            "solution_url",
            "updated_at",
        ]
    )
    return Response({"problem_progress": StudentProblemProgressSerializer(prog).data}, status=status.HTTP_200_OK)


@api_view(["GET", "POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternStudent])
def student_linkedin_activities(request):
    intern: InternProfile = request.intern_profile
    if request.method == "GET":
        subs = LinkedInActivitySubmission.objects.select_related("reviewed_by").filter(intern=intern).order_by("-submitted_at")
        return Response({"submissions": LinkedInActivitySubmissionSerializer(subs, many=True).data}, status=status.HTTP_200_OK)

    day_number = max(1, int(request.data.get("day_number") or 1))
    learning_summary = (request.data.get("learning_summary") or "").strip()
    post_url = (request.data.get("post_url") or "").strip()
    additional_notes = (request.data.get("additional_notes") or "").strip()

    if not learning_summary or not post_url:
        return Response({"detail": "learning_summary and post_url are required."}, status=status.HTTP_400_BAD_REQUEST)
    if not (post_url.startswith("http://") or post_url.startswith("https://")):
        return Response({"detail": "Enter a valid LinkedIn post URL starting with http:// or https://."}, status=status.HTTP_400_BAD_REQUEST)

    sched = DailyScheduleDay.objects.filter(intern=intern, day_number=day_number).first()
    sub = LinkedInActivitySubmission.objects.create(
        intern=intern,
        schedule_day=sched,
        day_number=day_number,
        learning_summary=learning_summary,
        post_url=post_url,
        additional_notes=additional_notes,
        status="pending_review",
    )
    return Response({"submission": LinkedInActivitySubmissionSerializer(sub).data}, status=status.HTTP_201_CREATED)


@api_view(["GET", "POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternStudent])
@parser_classes([MultiPartParser, FormParser])
def student_daily_submissions(request):
    intern: InternProfile = request.intern_profile
    if request.method == "GET":
        subs = DailyWorkSubmission.objects.select_related("reviewed_by").filter(intern=intern).order_by("-submitted_at")
        return Response({"submissions": DailyWorkSubmissionSerializer(subs, many=True).data}, status=status.HTTP_200_OK)

    try:
        day_number = max(1, int(request.data.get("day_number") or 1))
    except (TypeError, ValueError):
        return Response({"detail": "Invalid day_number."}, status=status.HTTP_400_BAD_REQUEST)

    learning_summary = (request.data.get("learning_summary") or "").strip()
    if not learning_summary:
        return Response({"detail": "Today's learning summary is required."}, status=status.HTTP_400_BAD_REQUEST)

    screenshot = request.FILES.get("screenshot")
    if not screenshot:
        return Response({"detail": "Screenshot upload is mandatory for daily work submission."}, status=status.HTTP_400_BAD_REQUEST)

    # Duplicate check: prevent overwriting or spamming when pending/under_review/approved already exists
    blocking = DailyWorkSubmission.objects.filter(
        intern=intern,
        day_number=day_number,
        status__in=["pending_review", "under_review", "approved"],
    ).exists()
    if blocking:
        return Response(
            {"detail": f"A submission for Day {day_number:02d} is already pending review or approved."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    sched = DailyScheduleDay.objects.filter(intern=intern, day_number=day_number).first()
    linkedin_url = (request.data.get("linkedin_url") or "").strip()
    if sched and sched.linkedin_required and not linkedin_url:
        has_li = LinkedInActivitySubmission.objects.filter(intern=intern, day_number=day_number).exists()
        if not has_li:
            return Response(
                {"detail": f"LinkedIn activity is marked mandatory for Day {day_number:02d}. Provide a LinkedIn post URL."},
                status=status.HTTP_400_BAD_REQUEST,
            )

    try:
        problems_solved = max(0, int(request.data.get("problems_solved_count") or 0))
    except (TypeError, ValueError):
        problems_solved = 0
    try:
        problems_assigned = max(0, int(request.data.get("problems_assigned_count") or 0))
    except (TypeError, ValueError):
        problems_assigned = 0

    try:
        asset, url = store_intern_screenshot(screenshot, intern)
    except ValueError as exc:
        return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)

    sub = DailyWorkSubmission.objects.create(
        intern=intern,
        schedule_day=sched,
        day_number=day_number,
        learning_summary=learning_summary,
        problems_solved_count=problems_solved,
        problems_assigned_count=problems_assigned,
        project_work_summary=(request.data.get("project_work_summary") or "").strip(),
        linkedin_url=linkedin_url,
        screenshot_asset=asset,
        screenshot_url=url,
        additional_remarks=(request.data.get("additional_remarks") or "").strip(),
        status="pending_review",
    )
    return Response({"submission": DailyWorkSubmissionSerializer(sub).data}, status=status.HTTP_201_CREATED)


@api_view(["POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternStudent])
def student_project_repo_submit(request, assignment_id):
    intern: InternProfile = request.intern_profile
    asn = ProjectAssignment.objects.filter(id=assignment_id, intern=intern).first()
    if not asn:
        return Response({"detail": "Project assignment not found."}, status=status.HTTP_404_NOT_FOUND)

    asn.github_repo_url = (request.data.get("github_repo_url") or "").strip()
    asn.live_url = (request.data.get("live_url") or "").strip()
    asn.submission_notes = (request.data.get("submission_notes") or "").strip()
    asn.submitted_final_at = timezone.now()
    asn.save(update_fields=["github_repo_url", "live_url", "submission_notes", "submitted_final_at", "updated_at"])
    return Response(
        {
            "detail": "Project repository & deployment links saved.",
            "github_repo_url": asn.github_repo_url,
            "live_url": asn.live_url,
        },
        status=status.HTTP_200_OK,
    )


@api_view(["GET"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternStudent])
def student_performance_summary(request):
    intern: InternProfile = request.intern_profile
    return Response({"performance": _build_student_performance_stats(intern)}, status=status.HTTP_200_OK)


@api_view(["POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_impersonate_intern(request):
    """
    Issues a student-scoped InternSession for Admin live preview / testing.
    If intern_id is omitted, ensures a dedicated Admin Sandbox Intern account exists.
    """
    from django.contrib.auth import get_user_model

    intern_id = (request.data.get("intern_id") or "").strip()
    admin_prof: InternProfile = request.intern_profile

    if intern_id:
        target = InternProfile.objects.select_related("user").filter(id=intern_id, role="student").first()
        if not target:
            return Response({"detail": "Student intern profile not found."}, status=status.HTTP_404_NOT_FOUND)
    else:
        User = get_user_model()
        sandbox_username = f"{admin_prof.user.username}_intern"[:140]
        sandbox_email = f"intern+{admin_prof.user.username}@codexpetra.com".lower()
        target = InternProfile.objects.select_related("user").filter(user__username=sandbox_username).first()
        if not target:
            with transaction.atomic():
                user = User.objects.filter(username=sandbox_username).first()
                if not user:
                    user = User.objects.create_user(
                        username=sandbox_username,
                        email=sandbox_email,
                        password=uuid.uuid4().hex,
                        first_name=f"{admin_prof.full_name} (Intern)"[:150],
                        is_active=True,
                        is_staff=False,
                    )
                target, _ = InternProfile.objects.get_or_create(
                    user=user,
                    defaults={
                        "role": "student",
                        "full_name": f"{admin_prof.full_name} (Intern)",
                        "email": sandbox_email,
                        "track": "Full-Stack Engineering",
                        "batch": "Admin Sandbox",
                        "is_active": True,
                    },
                )

    tokens = issue_intern_session(target)
    return Response(
        {
            **tokens,
            "user": InternUserSerializer(target).data,
            "redirect_to": "/intern/dashboard",
        },
        status=status.HTTP_200_OK,
    )


# -----------------------------------------------------------------------------
# SIMPLE 1-CLICK COURSE ASSIGNMENT & WEEKLY / MONTHLY DATE RECORDS (100+ SCALE)
# -----------------------------------------------------------------------------
def _next_schedule_dates(start_d: date, count: int, skip_weekends: bool = True) -> list[date]:
    dates: list[date] = []
    cur = start_d
    while len(dates) < max(1, count):
        if not skip_weekends or cur.weekday() < 5:
            dates.append(cur)
        cur = cur + timedelta(days=1)
    return dates


def _resolve_intern_targets(payload: dict) -> list[InternProfile]:
    intern_ids = payload.get("intern_ids") or []
    batches = payload.get("batches") or []
    tracks = payload.get("tracks") or []
    assign_all = bool(payload.get("assign_all", False))

    qs = InternProfile.objects.filter(role="student")
    if assign_all:
        return list(qs)
    q_filter = Q()
    if intern_ids:
        q_filter |= Q(id__in=intern_ids)
    if batches:
        q_filter |= Q(batch__in=batches)
    if tracks:
        q_filter |= Q(track__in=tracks)
    if not q_filter:
        return []
    return list(qs.filter(q_filter).distinct())


@api_view(["POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_simple_course_assign(request):
    """
    1-click course connection: selects interns/batches/tracks + ordered Syllabus Subjects
    and automatically maps dates cleanly without manual day-by-day form filling.
    """
    interns = _resolve_intern_targets(request.data)
    if not interns:
        return Response(
            {"detail": "Select at least one intern, batch, or track."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    subject_ids = request.data.get("subject_ids") or []
    if not isinstance(subject_ids, list) or not subject_ids:
        return Response(
            {"detail": "Select at least one course subject."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    subjects_by_id = {
        str(s.id): s
        for s in InternModule.objects.prefetch_related("chapters").filter(id__in=subject_ids)
    }
    ordered_subjects = [subjects_by_id[str(sid)] for sid in subject_ids if str(sid) in subjects_by_id]
    if not ordered_subjects:
        return Response({"detail": "No valid subjects found."}, status=status.HTTP_404_NOT_FOUND)

    raw_start = (request.data.get("start_date") or "").strip()
    try:
        start_d = date.fromisoformat(raw_start) if raw_start else timezone.localdate()
    except ValueError:
        start_d = timezone.localdate()

    schedule_mode = (request.data.get("schedule_mode") or "auto_chapters").strip().lower()
    if schedule_mode not in ("auto_chapters", "one_subject_per_day"):
        schedule_mode = "auto_chapters"

    skip_weekends = bool(request.data.get("skip_weekends", True))
    unlock_chapters = bool(request.data.get("unlock_chapters", True))
    replace_existing = bool(request.data.get("replace_existing", False))
    start_time = (request.data.get("start_time") or "10:00").strip()[:16]
    end_time = (request.data.get("end_time") or "12:00").strip()[:16]
    timing_note = (request.data.get("timing_note") or "Daily Guided Concept + Practice").strip()[:160]
    try:
        duration_mins = max(15, int(request.data.get("learning_duration_minutes") or 120))
    except (TypeError, ValueError):
        duration_mins = 120

    # Build day entries automatically from ordered subjects & their chapters
    day_plan: list[dict] = []
    chapter_ids_to_unlock: list = []

    if schedule_mode == "one_subject_per_day":
        for subj in ordered_subjects:
            chaps = list(subj.chapters.filter(is_published=True).order_by("order_index", "title"))
            if not chaps:
                chaps = list(subj.chapters.order_by("order_index", "title"))
            chapter_ids_to_unlock.extend([c.id for c in chaps])
            day_plan.append(
                {
                    "title": subj.title,
                    "subject": subj,
                    "chapters": chaps,
                }
            )
    else:
        for subj in ordered_subjects:
            chaps = list(subj.chapters.filter(is_published=True).order_by("order_index", "title"))
            if not chaps:
                chaps = list(subj.chapters.order_by("order_index", "title"))
            if chaps:
                for ch in chaps:
                    chapter_ids_to_unlock.append(ch.id)
                    day_plan.append(
                        {
                            "title": f"{subj.title} — {ch.title}",
                            "subject": subj,
                            "chapters": [ch],
                        }
                    )
            else:
                day_plan.append(
                    {
                        "title": subj.title,
                        "subject": subj,
                        "chapters": [],
                    }
                )

    cal_dates = _next_schedule_dates(start_d, len(day_plan), skip_weekends=skip_weekends)

    with transaction.atomic():
        if unlock_chapters and chapter_ids_to_unlock:
            InternChapter.objects.filter(id__in=chapter_ids_to_unlock).update(unlock_steps=True)

        for intern in interns:
            if replace_existing:
                DailyScheduleDay.objects.filter(intern=intern).delete()
                start_day_num = 1
            else:
                last_day = (
                    DailyScheduleDay.objects.filter(intern=intern)
                    .order_by("-day_number")
                    .values_list("day_number", flat=True)
                    .first()
                )
                start_day_num = (last_day or 0) + 1

            total_days_after = start_day_num + len(day_plan) - 1
            stack_asn = StudentStackAssignment.objects.filter(intern=intern).first()
            if stack_asn:
                if replace_existing or not stack_asn.start_date:
                    stack_asn.start_date = start_d
                stack_asn.duration_days = max(stack_asn.duration_days, total_days_after)
                stack_asn.save(update_fields=["start_date", "duration_days", "updated_at"])
            else:
                StudentStackAssignment.objects.create(
                    intern=intern,
                    start_date=start_d,
                    duration_days=max(1, total_days_after),
                    assigned_by=request.intern_profile,
                )

            for offset, item in enumerate(day_plan):
                day_num = start_day_num + offset
                chaps = item["chapters"]
                subj = item["subject"]
                day_obj, _ = DailyScheduleDay.objects.update_or_create(
                    intern=intern,
                    day_number=day_num,
                    defaults={
                        "scheduled_date": cal_dates[offset],
                        "title": item["title"][:220],
                        "learning_duration_minutes": duration_mins,
                        "start_time": start_time,
                        "end_time": end_time,
                        "timing_note": timing_note,
                        "syllabus_subject": subj,
                        "linked_practice_chapter": chaps[0] if chaps else None,
                        "screenshot_required": True,
                        "requires_approval": True,
                        "is_active": True,
                        "updated_by": request.intern_profile,
                    },
                )
                if not day_obj.created_by_id:
                    day_obj.created_by = request.intern_profile
                    day_obj.save(update_fields=["created_by"])
                day_obj.syllabus_chapters.set(chaps)

    return Response(
        {
            "detail": (
                f"Connected {len(ordered_subjects)} course(s) across {len(day_plan)} day(s) "
                f"({cal_dates[0].isoformat()} to {cal_dates[-1].isoformat()}) for {len(interns)} intern(s)."
            ),
            "days_scheduled": len(day_plan),
            "interns_updated": len(interns),
            "start_date": cal_dates[0].isoformat(),
            "end_date": cal_dates[-1].isoformat(),
        },
        status=status.HTTP_200_OK,
    )


def _resolve_record_period(request) -> tuple[str, date, date]:
    period = (request.GET.get("period") or "weekly").strip().lower()
    if period not in ("weekly", "monthly", "custom"):
        period = "weekly"

    today = timezone.localdate()

    if period == "custom":
        raw_s = (request.GET.get("start_date") or "").strip()
        raw_e = (request.GET.get("end_date") or "").strip()
        try:
            s_d = date.fromisoformat(raw_s) if raw_s else today - timedelta(days=6)
        except ValueError:
            s_d = today - timedelta(days=6)
        try:
            e_d = date.fromisoformat(raw_e) if raw_e else today
        except ValueError:
            e_d = today
        if e_d < s_d:
            s_d, e_d = e_d, s_d
        return period, s_d, e_d

    if period == "monthly":
        raw_month = (request.GET.get("month") or "").strip()
        raw_anchor = (request.GET.get("anchor_date") or "").strip()
        anchor = today
        if raw_month and len(raw_month) >= 7:
            try:
                yr, mo = map(int, raw_month[:7].split("-"))
                anchor = date(yr, mo, 1)
            except Exception:
                anchor = today
        elif raw_anchor:
            try:
                anchor = date.fromisoformat(raw_anchor)
            except ValueError:
                anchor = today
        last_day = calendar.monthrange(anchor.year, anchor.month)[1]
        return period, date(anchor.year, anchor.month, 1), date(anchor.year, anchor.month, last_day)

    # Weekly: Monday .. Sunday containing anchor_date
    raw_anchor = (request.GET.get("anchor_date") or "").strip()
    try:
        anchor = date.fromisoformat(raw_anchor) if raw_anchor else today
    except ValueError:
        anchor = today
    week_start = anchor - timedelta(days=anchor.weekday())
    week_end = week_start + timedelta(days=6)
    return "weekly", week_start, week_end


@api_view(["GET"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_intern_records(request):
    """
    Scalable cohort weekly / monthly / custom date-range summary across 100+ interns.
    """
    period, start_d, end_d = _resolve_record_period(request)

    search = (request.GET.get("search") or "").strip().lower()
    batch = (request.GET.get("batch") or "").strip()
    track = (request.GET.get("track") or "").strip()

    students_qs = InternProfile.objects.select_related("user").filter(role="student").order_by("full_name")
    if batch:
        students_qs = students_qs.filter(batch=batch)
    if track:
        students_qs = students_qs.filter(track=track)
    if search:
        students_qs = students_qs.filter(
            Q(full_name__icontains=search)
            | Q(email__icontains=search)
            | Q(user__username__icontains=search)
            | Q(phone__icontains=search)
        )

    interns = list(students_qs)
    intern_ids = [i.id for i in interns]

    # Bulk date-ranged aggregations (O(1) query count regardless of 100+ interns)
    sched_rows = (
        DailyScheduleDay.objects.filter(
            intern_id__in=intern_ids,
            scheduled_date__gte=start_d,
            scheduled_date__lte=end_d,
            is_active=True,
        )
        .values("intern_id", "scheduled_date", "syllabus_subject_id")
    )
    daily_rows = (
        DailyWorkSubmission.objects.filter(
            intern_id__in=intern_ids,
            submitted_at__date__gte=start_d,
            submitted_at__date__lte=end_d,
        )
        .values("intern_id", "status", "submitted_at__date")
    )
    proj_rows = (
        ProjectTaskSubmission.objects.filter(
            intern_id__in=intern_ids,
            submitted_at__date__gte=start_d,
            submitted_at__date__lte=end_d,
        )
        .values("intern_id", "status", "submitted_at__date")
    )
    step_rows = (
        InternStepSubmission.objects.filter(
            intern_id__in=intern_ids,
            submitted_at__date__gte=start_d,
            submitted_at__date__lte=end_d,
        )
        .values("intern_id", "status", "submitted_at__date")
    )
    li_rows = (
        LinkedInActivitySubmission.objects.filter(
            intern_id__in=intern_ids,
            submitted_at__date__gte=start_d,
            submitted_at__date__lte=end_d,
        )
        .values("intern_id", "status", "submitted_at__date")
    )
    pts_rows = (
        InternPointsTransaction.objects.filter(
            intern_id__in=intern_ids,
            created_at__date__gte=start_d,
            created_at__date__lte=end_d,
        )
        .values("intern_id")
        .annotate(total_pts=Sum("amount"))
    )
    proj_asn_counts = dict(
        ProjectAssignment.objects.filter(intern_id__in=intern_ids)
        .values_list("intern_id")
        .annotate(cnt=Count("id"))
    )
    total_sched_subjects = {}
    for iid, sid in (
        DailyScheduleDay.objects.filter(intern_id__in=intern_ids, syllabus_subject__isnull=False)
        .values_list("intern_id", "syllabus_subject_id")
        .distinct()
    ):
        total_sched_subjects.setdefault(iid, set()).add(sid)

    pts_map = {row["intern_id"]: int(row["total_pts"] or 0) for row in pts_rows}

    sched_by_intern: dict = {}
    for r in sched_rows:
        sched_by_intern.setdefault(r["intern_id"], []).append(r)

    daily_by_intern: dict = {}
    active_dates_map: dict = {}
    for r in daily_rows:
        daily_by_intern.setdefault(r["intern_id"], []).append(r)
        active_dates_map.setdefault(r["intern_id"], set()).add(r["submitted_at__date"])

    proj_by_intern: dict = {}
    for r in proj_rows:
        proj_by_intern.setdefault(r["intern_id"], []).append(r)
        active_dates_map.setdefault(r["intern_id"], set()).add(r["submitted_at__date"])

    step_by_intern: dict = {}
    for r in step_rows:
        step_by_intern.setdefault(r["intern_id"], []).append(r)
        active_dates_map.setdefault(r["intern_id"], set()).add(r["submitted_at__date"])

    li_by_intern: dict = {}
    for r in li_rows:
        li_by_intern.setdefault(r["intern_id"], []).append(r)
        active_dates_map.setdefault(r["intern_id"], set()).add(r["submitted_at__date"])

    records_out = []
    for st in interns:
        iid = st.id
        s_list = sched_by_intern.get(iid, [])
        d_list = daily_by_intern.get(iid, [])
        p_list = proj_by_intern.get(iid, [])
        st_list = step_by_intern.get(iid, [])
        l_list = li_by_intern.get(iid, [])
        act_dates = sorted(active_dates_map.get(iid, set()))

        records_out.append(
            {
                "intern_id": str(iid),
                "full_name": st.full_name,
                "username": st.user.username,
                "email": st.email,
                "track": st.track,
                "batch": st.batch,
                "is_active": st.is_active,
                "total_points": st.total_points,
                "assigned_subjects_count": len(total_sched_subjects.get(iid, set())),
                "assigned_projects_count": proj_asn_counts.get(iid, 0),
                "period_summary": {
                    "scheduled_days": len(s_list),
                    "active_dates_count": len(act_dates),
                    "last_active_date": act_dates[-1].isoformat() if act_dates else None,
                    "daily_total": len(d_list),
                    "daily_approved": sum(1 for x in d_list if x["status"] == "approved"),
                    "daily_pending": sum(1 for x in d_list if x["status"] in ("pending_review", "under_review")),
                    "project_total": len(p_list),
                    "project_approved": sum(1 for x in p_list if x["status"] == "approved"),
                    "project_pending": sum(1 for x in p_list if x["status"] in ("submitted", "under_review")),
                    "step_total": len(st_list),
                    "step_approved": sum(1 for x in st_list if x["status"] == "approved"),
                    "linkedin_count": len(l_list),
                    "points_earned": pts_map.get(iid, 0),
                },
            }
        )

    all_batches = list(
        InternProfile.objects.filter(role="student")
        .exclude(batch="")
        .values_list("batch", flat=True)
        .distinct()
        .order_by("batch")
    )
    all_tracks = list(
        InternProfile.objects.filter(role="student")
        .exclude(track="")
        .values_list("track", flat=True)
        .distinct()
        .order_by("track")
    )

    return Response(
        {
            "period": period,
            "start_date": start_d.isoformat(),
            "end_date": end_d.isoformat(),
            "total_interns": len(records_out),
            "filters": {
                "batches": all_batches,
                "tracks": all_tracks,
            },
            "records": records_out,
        },
        status=status.HTTP_200_OK,
    )


@api_view(["GET"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_student_records_detail(request, intern_id):
    """
    Complete day-by-day dated record sheet for one intern across a Week / Month / Custom Date Range.
    """
    intern = InternProfile.objects.select_related("user").filter(id=intern_id, role="student").first()
    if not intern:
        return Response({"detail": "Intern student not found."}, status=status.HTTP_404_NOT_FOUND)

    period, start_d, end_d = _resolve_record_period(request)
    today = timezone.localdate()

    schedule_days = list(
        DailyScheduleDay.objects.filter(
            intern=intern,
            scheduled_date__gte=start_d,
            scheduled_date__lte=end_d,
        )
        .select_related("syllabus_subject", "project_assignment__project", "project_task")
        .prefetch_related("syllabus_chapters")
        .order_by("scheduled_date", "day_number")
    )
    daily_subs = list(
        DailyWorkSubmission.objects.filter(
            intern=intern,
            submitted_at__date__gte=start_d,
            submitted_at__date__lte=end_d,
        ).order_by("submitted_at")
    )
    proj_subs = list(
        ProjectTaskSubmission.objects.filter(
            intern=intern,
            submitted_at__date__gte=start_d,
            submitted_at__date__lte=end_d,
        )
        .select_related("assignment__project", "task")
        .prefetch_related("attachments")
        .order_by("submitted_at")
    )
    step_subs = list(
        InternStepSubmission.objects.filter(
            intern=intern,
            submitted_at__date__gte=start_d,
            submitted_at__date__lte=end_d,
        )
        .select_related("step__chapter__module")
        .order_by("submitted_at")
    )
    li_subs = list(
        LinkedInActivitySubmission.objects.filter(
            intern=intern,
            submitted_at__date__gte=start_d,
            submitted_at__date__lte=end_d,
        ).order_by("submitted_at")
    )
    pts_txs = list(
        InternPointsTransaction.objects.filter(
            intern=intern,
            created_at__date__gte=start_d,
            created_at__date__lte=end_d,
        ).order_by("created_at")
    )

    sched_map: dict[date, list] = {}
    for sd in schedule_days:
        if sd.scheduled_date:
            sched_map.setdefault(sd.scheduled_date, []).append(
                {
                    "day_number": sd.day_number,
                    "title": sd.title,
                    "subject_title": sd.syllabus_subject.title if sd.syllabus_subject else None,
                    "chapters": [c.title for c in sd.syllabus_chapters.all()],
                    "start_time": sd.start_time,
                    "end_time": sd.end_time,
                    "project_name": sd.project_assignment.project.name if sd.project_assignment_id else None,
                }
            )

    daily_map: dict[date, list] = {}
    for sub in daily_subs:
        d_key = timezone.localtime(sub.submitted_at).date()
        daily_map.setdefault(d_key, []).append(
            {
                "id": str(sub.id),
                "day_number": sub.day_number,
                "status": sub.status,
                "learning_summary": sub.learning_summary,
                "project_work_summary": sub.project_work_summary,
                "screenshot_url": sub.screenshot_url,
                "points_awarded": sub.points_awarded,
                "submitted_at": sub.submitted_at.isoformat(),
            }
        )

    proj_map: dict[date, list] = {}
    for psub in proj_subs:
        d_key = timezone.localtime(psub.submitted_at).date()
        proj_map.setdefault(d_key, []).append(
            {
                "id": str(psub.id),
                "project_name": psub.assignment.project.name,
                "day_number": psub.task.day_number,
                "task_title": psub.task.title,
                "status": psub.status,
                "work_summary": psub.work_summary,
                "points_awarded": psub.points_awarded,
                "attachments": [a.file_url for a in psub.attachments.all()],
                "submitted_at": psub.submitted_at.isoformat(),
            }
        )

    step_map: dict[date, list] = {}
    for ssub in step_subs:
        d_key = timezone.localtime(ssub.submitted_at).date()
        step_map.setdefault(d_key, []).append(
            {
                "id": str(ssub.id),
                "module_title": ssub.step.chapter.module.title,
                "chapter_title": ssub.step.chapter.title,
                "step_title": ssub.step.title,
                "status": ssub.status,
                "screenshot_url": ssub.screenshot_url,
                "points_awarded": ssub.points_awarded,
                "submitted_at": ssub.submitted_at.isoformat(),
            }
        )

    li_map: dict[date, list] = {}
    for lsub in li_subs:
        d_key = timezone.localtime(lsub.submitted_at).date()
        li_map.setdefault(d_key, []).append(
            {
                "id": str(lsub.id),
                "day_number": lsub.day_number,
                "post_url": lsub.post_url,
                "learning_summary": lsub.learning_summary,
                "status": lsub.status,
                "points_awarded": lsub.points_awarded,
                "submitted_at": lsub.submitted_at.isoformat(),
            }
        )

    pts_map: dict[date, list] = {}
    for tx in pts_txs:
        d_key = timezone.localtime(tx.created_at).date()
        pts_map.setdefault(d_key, []).append(
            {
                "id": str(tx.id),
                "amount": tx.amount,
                "reason": tx.reason,
                "source_type": tx.source_type,
                "created_at": tx.created_at.isoformat(),
            }
        )

    days_list = []
    cur = start_d
    while cur <= end_d:
        tx_day = pts_map.get(cur, [])
        days_list.append(
            {
                "date": cur.isoformat(),
                "weekday": cur.strftime("%a"),
                "is_today": cur == today,
                "scheduled": sched_map.get(cur, []),
                "daily_submissions": daily_map.get(cur, []),
                "project_submissions": proj_map.get(cur, []),
                "step_submissions": step_map.get(cur, []),
                "linkedin_submissions": li_map.get(cur, []),
                "points_transactions": tx_day,
                "day_points": sum(t["amount"] for t in tx_day),
            }
        )
        cur += timedelta(days=1)

    assigned_projects = [
        {
            "assignment_id": str(pa.id),
            "project_id": str(pa.project_id),
            "project_name": pa.project.name,
            "folder_name": pa.project.folder.name if pa.project.folder_id else None,
            "status": pa.status,
            "start_date": pa.start_date.isoformat() if pa.start_date else None,
        }
        for pa in ProjectAssignment.objects.select_related("project__folder").filter(intern=intern)
    ]

    assigned_subjects = [
        {
            "subject_id": str(sid),
            "title": title,
        }
        for sid, title in (
            DailyScheduleDay.objects.filter(intern=intern, syllabus_subject__isnull=False)
            .values_list("syllabus_subject_id", "syllabus_subject__title")
            .distinct()
        )
    ]

    return Response(
        {
            "period": period,
            "start_date": start_d.isoformat(),
            "end_date": end_d.isoformat(),
            "intern": InternUserSerializer(intern).data,
            "assigned_projects": assigned_projects,
            "assigned_subjects": assigned_subjects,
            "totals": {
                "scheduled_days": len(schedule_days),
                "daily_submissions": len(daily_subs),
                "project_submissions": len(proj_subs),
                "step_submissions": len(step_subs),
                "linkedin_submissions": len(li_subs),
                "points_earned": sum(t.amount for t in pts_txs),
            },
            "days": days_list,
        },
        status=status.HTTP_200_OK,
    )
