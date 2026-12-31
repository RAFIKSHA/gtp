import json
import re
import uuid

from django.db import transaction
from django.db.models import Count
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

from apps.internship.auth import InternshipJWTAuthentication
from apps.internship.models import (
    InternProfile,
    InternProject,
    ProjectAssignment,
    ProjectDailyTask,
    ProjectFolder,
    ProjectSubmissionAttachment,
    ProjectTaskChecklist,
    ProjectTaskProgress,
    ProjectTaskSubmission,
    TechnologyStack,
)
from apps.internship.permissions import IsInternAdmin, IsInternStudent
from apps.internship.project_serializers import (
    InternProjectSerializer,
    ProjectAssignmentSummarySerializer,
    ProjectDailyTaskAdminSerializer,
    ProjectFolderSerializer,
    ProjectTaskChecklistSerializer,
    ProjectTaskSubmissionSerializer,
)
from apps.internship.services import record_points_transaction, store_intern_screenshot


# -----------------------------------------------------------------------------
# HELPERS & SYNCHRONIZATION
# -----------------------------------------------------------------------------
def _unique_folder_slug(name: str, exclude_id=None) -> str:
    base = slugify(name)[:160] or f"folder-{uuid.uuid4().hex[:8]}"
    candidate = base
    counter = 1
    while True:
        qs = ProjectFolder.objects.filter(slug=candidate)
        if exclude_id:
            qs = qs.exclude(id=exclude_id)
        if not qs.exists():
            return candidate
        counter += 1
        candidate = f"{base}-{counter}"


def _unique_project_slug(name: str, exclude_id=None) -> str:
    base = slugify(name)[:200] or f"project-{uuid.uuid4().hex[:8]}"
    candidate = base
    counter = 1
    while True:
        qs = InternProject.objects.filter(slug=candidate)
        if exclude_id:
            qs = qs.exclude(id=exclude_id)
        if not qs.exists():
            return candidate
        counter += 1
        candidate = f"{base}-{counter}"


def _normalize_reference_links(raw_links) -> list[dict]:
    if not raw_links:
        return []
    if isinstance(raw_links, str):
        try:
            raw_links = json.loads(raw_links)
        except Exception:
            raw_links = [line.strip() for line in raw_links.splitlines() if line.strip()]
    if not isinstance(raw_links, list):
        return []

    out = []
    for item in raw_links:
        if isinstance(item, str):
            url = item.strip()
            if url:
                out.append({"label": url, "url": url})
        elif isinstance(item, dict):
            url = str(item.get("url") or "").strip()
            label = str(item.get("label") or url).strip()
            if url:
                out.append({"label": label, "url": url})
    return out


def _sync_task_checklist(task: ProjectDailyTask, raw_items):
    if raw_items is None:
        return
    if not isinstance(raw_items, list):
        return

    task.checklist_items.all().delete()
    to_create = []
    for idx, item in enumerate(raw_items, start=1):
        if isinstance(item, str):
            title = item.strip()
            is_required = True
        elif isinstance(item, dict):
            title = str(item.get("title") or "").strip()
            is_required = bool(item.get("is_required", True))
        else:
            continue
        if title:
            to_create.append(
                ProjectTaskChecklist(
                    task=task,
                    title=title[:255],
                    order_index=idx,
                    is_required=is_required,
                )
            )
    if to_create:
        ProjectTaskChecklist.objects.bulk_create(to_create)


def sync_assignment_progress(assignment: ProjectAssignment) -> list[ProjectTaskProgress]:
    """
    Ensures every ProjectDailyTask on the project has a corresponding ProjectTaskProgress row.
    CRITICAL RULE:
    - When initialized (no day unlocked yet), ONLY the first day (lowest day_number) is unlocked.
    - All subsequent days start LOCKED (`is_unlocked=False`, `status="locked"`).
    - Future days added later remain LOCKED until an admin explicitly unlocks them.
    """
    tasks = list(assignment.project.daily_tasks.order_by("day_number", "created_at"))
    existing = {p.task_id: p for p in assignment.task_progress.select_related("task")}
    has_any_active_progress = any(p.is_unlocked or p.status != "locked" for p in existing.values())

    to_create = []
    now = timezone.now()
    for idx, task in enumerate(tasks):
        if task.id not in existing:
            should_unlock = (idx == 0) and (not has_any_active_progress)
            if should_unlock:
                has_any_active_progress = True
            to_create.append(
                ProjectTaskProgress(
                    assignment=assignment,
                    task=task,
                    is_unlocked=should_unlock,
                    status="unlocked" if should_unlock else "locked",
                    unlocked_at=now if should_unlock else None,
                    unlocked_by=assignment.assigned_by if should_unlock else None,
                )
            )

    if to_create:
        ProjectTaskProgress.objects.bulk_create(to_create)

    return list(
        assignment.task_progress.select_related("task", "unlocked_by").order_by("task__day_number", "task__created_at")
    )


def _assignment_progress_metrics(assignment: ProjectAssignment) -> dict:
    rows = sync_assignment_progress(assignment)
    total_days = len(rows)
    completed_days = sum(1 for r in rows if r.status == "approved")
    locked_days = sum(1 for r in rows if not r.is_unlocked or r.status == "locked")
    submitted_tasks = sum(1 for r in rows if r.status in ("submitted", "under_review"))
    rejected_tasks = sum(1 for r in rows if r.status in ("rejected", "changes_requested"))
    pending_days = total_days - completed_days

    unlocked_rows = [r for r in rows if r.is_unlocked]
    current_row = None
    if unlocked_rows:
        # Prefer the most recent non-approved unlocked day; otherwise the highest unlocked day.
        non_approved = [r for r in unlocked_rows if r.status != "approved"]
        current_row = non_approved[-1] if non_approved else unlocked_rows[-1]

    progress_pct = round((completed_days / total_days) * 100) if total_days > 0 else 0

    return {
        "total_days": total_days,
        "completed_days": completed_days,
        "pending_days": pending_days,
        "locked_days": locked_days,
        "submitted_tasks": submitted_tasks,
        "rejected_tasks": rejected_tasks,
        "progress_percentage": progress_pct,
        "current_day": (
            {
                "task_id": str(current_row.task_id),
                "day_number": current_row.task.day_number,
                "title": current_row.task.title,
                "status": current_row.status,
                "is_unlocked": current_row.is_unlocked,
            }
            if current_row
            else None
        ),
        "_rows": rows,
    }


def _parse_schedule_text(raw_text: str) -> list[dict]:
    """
    Parses multi-line daily schedule tables pasted by admins (TSV, pipe-separated,
    CSV, or '01  Task Title  Expected Output') into normalized task dicts.
    """
    if not raw_text or not isinstance(raw_text, str):
        return []

    parsed = []
    auto_day = 1
    for raw_line in raw_text.splitlines():
        line = raw_line.strip()
        if not line:
            continue
        # Skip markdown separator rows (e.g., |---|---|---|)
        if re.match(r"^[\|\-\s:]+$", line):
            continue

        if "\t" in line:
            cols = [c.strip() for c in line.split("\t") if c.strip() != ""]
        elif "|" in line:
            cols = [c.strip() for c in line.strip("|").split("|")]
        else:
            # Try splitting "01   Task   Expected output" on 2+ spaces or comma
            cols = [c.strip() for c in re.split(r"\s{2,}", line) if c.strip()]
            if len(cols) < 2 and "," in line:
                cols = [c.strip() for c in line.split(",")]

        if not cols:
            continue

        # Skip header rows like "Day | Assigned task | Expected output"
        first_lower = cols[0].lower().strip()
        if first_lower in ("day", "day no", "day #", "sr", "sr no") or (
            len(cols) >= 2 and "assigned task" in cols[1].lower()
        ):
            continue

        day_match = re.match(r"^(?:day\s*)?0*(\d+)$", first_lower)
        if day_match and len(cols) >= 2:
            day_num = int(day_match.group(1))
            title = cols[1].strip()
            expected = cols[2].strip() if len(cols) >= 3 else ""
            instructions = cols[3].strip() if len(cols) >= 4 else ""
        else:
            day_num = auto_day
            title = cols[0].strip()
            expected = cols[1].strip() if len(cols) >= 2 else ""
            instructions = cols[2].strip() if len(cols) >= 3 else ""

        if not title:
            continue

        if not instructions:
            instructions = f"Complete Day {day_num:02d}: {title}."
            if expected:
                instructions += f"\n\nExpected Output:\n{expected}"

        parsed.append(
            {
                "day_number": day_num,
                "title": title[:255],
                "expected_deliverables": expected,
                "instructions": instructions,
                "points_reward": 25,
            }
        )
        auto_day = max(auto_day + 1, day_num + 1)

    return parsed


def _create_project_daily_tasks(project: InternProject, task_items: list[dict], default_start_day: int = 1):
    created = []
    next_day = default_start_day
    for item in task_items:
        if not isinstance(item, dict):
            continue
        t_title = (item.get("title") or "").strip()
        if not t_title:
            continue
        t_deliverables = (item.get("expected_deliverables") or "").strip()
        t_instructions = (item.get("instructions") or "").strip()
        day_num = int(item.get("day_number") or next_day)
        if not t_instructions:
            t_instructions = f"Complete Day {day_num:02d}: {t_title}."
            if t_deliverables:
                t_instructions += f"\n\nExpected Output:\n{t_deliverables}"

        task = ProjectDailyTask.objects.create(
            project=project,
            day_number=max(1, day_num),
            title=t_title[:255],
            instructions=t_instructions,
            expected_deliverables=t_deliverables,
            reference_links=_normalize_reference_links(item.get("reference_links")),
            points_reward=max(0, int(item.get("points_reward") or 25)),
        )
        _sync_task_checklist(task, item.get("checklist_items"))
        created.append(task)
        next_day = max(next_day + 1, day_num + 1)
    return created


def _resequence_project_days(project: InternProject):
    tasks = list(project.daily_tasks.order_by("day_number", "created_at"))
    changed = []
    for idx, t in enumerate(tasks, start=1):
        if t.day_number != idx:
            t.day_number = idx
            changed.append(t)
    if changed:
        ProjectDailyTask.objects.bulk_update(changed, ["day_number"])


def _next_day_context(assignment: ProjectAssignment, current_task: ProjectDailyTask) -> dict | None:
    next_task = (
        assignment.project.daily_tasks.filter(day_number__gt=current_task.day_number)
        .order_by("day_number", "created_at")
        .first()
    )
    if not next_task:
        return None
    prog = ProjectTaskProgress.objects.filter(assignment=assignment, task=next_task).first()
    return {
        "task_id": str(next_task.id),
        "day_number": next_task.day_number,
        "title": next_task.title,
        "is_unlocked": bool(prog and prog.is_unlocked),
        "status": prog.status if prog else "locked",
    }


# -----------------------------------------------------------------------------
# ADMIN PROJECT FOLDERS & PROJECT MANAGEMENT ENDPOINTS
# -----------------------------------------------------------------------------
@api_view(["GET", "POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_project_folders_list_create(request):
    if request.method == "GET":
        folders = ProjectFolder.objects.annotate(_projects_count=Count("projects")).order_by(
            "order_index", "name"
        )
        unfiled_count = InternProject.objects.filter(folder__isnull=True).count()
        return Response(
            {
                "folders": ProjectFolderSerializer(folders, many=True).data,
                "unfiled_count": unfiled_count,
                "total_projects": InternProject.objects.count(),
            },
            status=status.HTTP_200_OK,
        )

    name = (request.data.get("name") or "").strip()
    if not name:
        return Response({"detail": "Folder name is required."}, status=status.HTTP_400_BAD_REQUEST)

    order_val = ProjectFolder.objects.count() + 1
    if request.data.get("order_index"):
        try:
            order_val = max(1, int(request.data.get("order_index")))
        except (TypeError, ValueError):
            pass

    folder = ProjectFolder.objects.create(
        name=name[:160],
        slug=_unique_folder_slug(name),
        description=(request.data.get("description") or "").strip(),
        color=(request.data.get("color") or "violet").strip()[:32] or "violet",
        order_index=order_val,
        is_active=bool(request.data.get("is_active", True)),
        created_by=request.intern_profile,
    )
    return Response({"folder": ProjectFolderSerializer(folder).data}, status=status.HTTP_201_CREATED)


@api_view(["PATCH", "DELETE"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_project_folder_detail(request, folder_id):
    folder = ProjectFolder.objects.filter(id=folder_id).first()
    if not folder:
        return Response({"detail": "Project folder not found."}, status=status.HTTP_404_NOT_FOUND)

    if request.method == "DELETE":
        with transaction.atomic():
            InternProject.objects.filter(folder=folder).update(folder=None)
            folder.delete()
        return Response(
            {"detail": "Folder deleted. Existing projects were moved to Unfiled."},
            status=status.HTTP_200_OK,
        )

    if "name" in request.data:
        new_name = (request.data.get("name") or "").strip()
        if new_name:
            folder.name = new_name[:160]
            folder.slug = _unique_folder_slug(new_name, exclude_id=folder.id)
    if "description" in request.data:
        folder.description = (request.data.get("description") or "").strip()
    if "color" in request.data:
        folder.color = (request.data.get("color") or "violet").strip()[:32] or "violet"
    if "order_index" in request.data:
        try:
            folder.order_index = max(1, int(request.data.get("order_index")))
        except (TypeError, ValueError):
            pass
    if "is_active" in request.data:
        folder.is_active = bool(request.data.get("is_active"))
    folder.save()
    return Response({"folder": ProjectFolderSerializer(folder).data}, status=status.HTTP_200_OK)


@api_view(["GET", "POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_projects_list_create(request):
    if request.method == "GET":
        folder_filter = (request.GET.get("folder") or "").strip()
        projects = InternProject.objects.select_related("folder", "stack").prefetch_related(
            "daily_tasks__checklist_items",
            "assignments__intern__user",
        ).order_by("-created_at")
        if folder_filter == "unfiled":
            projects = projects.filter(folder__isnull=True)
        elif folder_filter:
            projects = projects.filter(folder_id=folder_filter)

        out = []
        for proj in projects:
            proj_data = InternProjectSerializer(proj).data
            assignments_out = []
            for asn in proj.assignments.all():
                metrics = _assignment_progress_metrics(asn)
                metrics.pop("_rows", None)
                assignments_out.append(
                    {
                        **ProjectAssignmentSummarySerializer(asn).data,
                        **metrics,
                    }
                )
            proj_data["assignments"] = assignments_out
            proj_data["task_count"] = len(proj_data["daily_tasks"])
            proj_data["assigned_count"] = len(assignments_out)
            proj_data["pending_reviews"] = ProjectTaskSubmission.objects.filter(
                assignment__project=proj,
                status__in=["submitted", "under_review"],
            ).count()
            out.append(proj_data)

        return Response({"projects": out}, status=status.HTTP_200_OK)

    name = (request.data.get("name") or "").strip()
    if not name:
        return Response({"detail": "Project name is required."}, status=status.HTTP_400_BAD_REQUEST)

    description = (request.data.get("description") or "").strip()
    objectives = (request.data.get("objectives") or "").strip()
    start_date = request.data.get("start_date") or None
    if start_date == "":
        start_date = None
    try:
        duration_days = max(1, int(request.data.get("duration_days") or 15))
    except (TypeError, ValueError):
        return Response({"detail": "duration_days must be a positive integer."}, status=status.HTTP_400_BAD_REQUEST)

    proj_status = (request.data.get("status") or "active").strip().lower()
    if proj_status not in ("active", "paused", "archived"):
        proj_status = "active"

    initial_tasks = request.data.get("daily_tasks") or []
    raw_schedule = request.data.get("raw_schedule") or ""
    if not initial_tasks and raw_schedule:
        initial_tasks = _parse_schedule_text(str(raw_schedule))
    assigned_intern_ids = request.data.get("assigned_intern_ids") or []

    if initial_tasks and "duration_days" not in request.data:
        duration_days = len(initial_tasks)

    folder_id = request.data.get("folder") or None
    folder = ProjectFolder.objects.filter(id=folder_id).first() if folder_id else None
    stack_id = request.data.get("stack") or None
    stack = TechnologyStack.objects.filter(id=stack_id).first() if stack_id else None
    difficulty_level = (request.data.get("difficulty_level") or "beginner").strip().lower()
    if difficulty_level not in ("beginner", "intermediate", "advanced"):
        difficulty_level = "beginner"

    with transaction.atomic():
        project = InternProject.objects.create(
            folder=folder,
            stack=stack,
            name=name,
            slug=_unique_project_slug(name),
            difficulty_level=difficulty_level,
            description=description,
            objectives=objectives,
            required_technologies=request.data.get("required_technologies") or [],
            functional_requirements=(request.data.get("functional_requirements") or "").strip(),
            features_to_implement=request.data.get("features_to_implement") or [],
            expected_output=(request.data.get("expected_output") or "").strip(),
            reference_materials=request.data.get("reference_materials") or [],
            github_instructions=(request.data.get("github_instructions") or "").strip(),
            submission_requirements=(request.data.get("submission_requirements") or "").strip(),
            evaluation_criteria=(request.data.get("evaluation_criteria") or "").strip(),
            is_template=bool(request.data.get("is_template", True)),
            start_date=start_date,
            duration_days=duration_days,
            status=proj_status,
            created_by=request.intern_profile,
        )

        if isinstance(initial_tasks, list) and initial_tasks:
            _create_project_daily_tasks(project, initial_tasks)

        if isinstance(assigned_intern_ids, list) and assigned_intern_ids:
            interns = InternProfile.objects.filter(id__in=assigned_intern_ids, role="student")
            for intern in interns:
                asn, _ = ProjectAssignment.objects.get_or_create(
                    project=project,
                    intern=intern,
                    defaults={
                        "start_date": project.start_date,
                        "assigned_by": request.intern_profile,
                    },
                )
                sync_assignment_progress(asn)

    return Response({"project": InternProjectSerializer(project).data}, status=status.HTTP_201_CREATED)


@api_view(["GET", "PATCH", "DELETE"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_project_detail(request, project_id):
    project = InternProject.objects.prefetch_related("daily_tasks__checklist_items", "assignments__intern__user").filter(
        id=project_id
    ).first()
    if not project:
        return Response({"detail": "Project not found."}, status=status.HTTP_404_NOT_FOUND)

    if request.method == "GET":
        data = InternProjectSerializer(project).data
        assignments_out = []
        for asn in project.assignments.all():
            metrics = _assignment_progress_metrics(asn)
            metrics.pop("_rows", None)
            assignments_out.append({**ProjectAssignmentSummarySerializer(asn).data, **metrics})
        data["assignments"] = assignments_out
        return Response({"project": data}, status=status.HTTP_200_OK)

    if request.method == "DELETE":
        project.delete()
        return Response({"detail": "Project deleted."}, status=status.HTTP_200_OK)

    for field in (
        "name",
        "description",
        "objectives",
        "functional_requirements",
        "expected_output",
        "github_instructions",
        "submission_requirements",
        "evaluation_criteria",
    ):
        if field in request.data:
            setattr(project, field, (request.data.get(field) or "").strip())
    for json_field in ("required_technologies", "features_to_implement", "reference_materials"):
        if json_field in request.data and isinstance(request.data[json_field], list):
            setattr(project, json_field, request.data[json_field])
    if "folder" in request.data:
        fid = request.data.get("folder")
        project.folder = ProjectFolder.objects.filter(id=fid).first() if fid else None
    if "stack" in request.data:
        sid = request.data.get("stack")
        project.stack = TechnologyStack.objects.filter(id=sid).first() if sid else None
    if "difficulty_level" in request.data:
        dl = (request.data.get("difficulty_level") or "").strip().lower()
        if dl in ("beginner", "intermediate", "advanced"):
            project.difficulty_level = dl
    if "is_template" in request.data:
        project.is_template = bool(request.data["is_template"])
    if "start_date" in request.data:
        sd = request.data.get("start_date")
        project.start_date = sd if sd else None
    if "duration_days" in request.data:
        try:
            project.duration_days = max(1, int(request.data["duration_days"]))
        except (TypeError, ValueError):
            return Response({"detail": "duration_days must be a positive integer."}, status=status.HTTP_400_BAD_REQUEST)
    if "status" in request.data:
        st = (request.data.get("status") or "").strip().lower()
        if st in ("active", "paused", "archived"):
            project.status = st

    if "name" in request.data and project.name:
        project.slug = _unique_project_slug(project.name, exclude_id=project.id)

    project.save()
    return Response({"project": InternProjectSerializer(project).data}, status=status.HTTP_200_OK)


@api_view(["POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_project_task_create(request, project_id):
    project = InternProject.objects.filter(id=project_id).first()
    if not project:
        return Response({"detail": "Project not found."}, status=status.HTTP_404_NOT_FOUND)

    title = (request.data.get("title") or "").strip()
    instructions = (request.data.get("instructions") or "").strip()
    if not title or not instructions:
        return Response({"detail": "Task title and instructions are required."}, status=status.HTTP_400_BAD_REQUEST)

    existing_count = project.daily_tasks.count()
    try:
        day_number = int(request.data.get("day_number") or (existing_count + 1))
    except (TypeError, ValueError):
        day_number = existing_count + 1
    day_number = max(1, day_number)

    try:
        points_reward = max(0, int(request.data.get("points_reward") or 25))
    except (TypeError, ValueError):
        points_reward = 25

    with transaction.atomic():
        task = ProjectDailyTask.objects.create(
            project=project,
            day_number=day_number,
            title=title,
            instructions=instructions,
            expected_deliverables=(request.data.get("expected_deliverables") or "").strip(),
            reference_links=_normalize_reference_links(request.data.get("reference_links")),
            points_reward=points_reward,
        )
        _sync_task_checklist(task, request.data.get("checklist_items"))
        for asn in project.assignments.all():
            sync_assignment_progress(asn)

    return Response({"task": ProjectDailyTaskAdminSerializer(task).data}, status=status.HTTP_201_CREATED)


@api_view(["PATCH", "DELETE"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_project_task_detail(request, task_id):
    task = ProjectDailyTask.objects.select_related("project").filter(id=task_id).first()
    if not task:
        return Response({"detail": "Daily task not found."}, status=status.HTTP_404_NOT_FOUND)

    if request.method == "DELETE":
        project = task.project
        with transaction.atomic():
            task.delete()
            _resequence_project_days(project)
        return Response({"detail": "Daily task deleted and sequence updated."}, status=status.HTTP_200_OK)

    with transaction.atomic():
        if "title" in request.data:
            task.title = (request.data.get("title") or "").strip() or task.title
        if "instructions" in request.data:
            task.instructions = (request.data.get("instructions") or "").strip() or task.instructions
        if "expected_deliverables" in request.data:
            task.expected_deliverables = (request.data.get("expected_deliverables") or "").strip()
        if "reference_links" in request.data:
            task.reference_links = _normalize_reference_links(request.data.get("reference_links"))
        if "points_reward" in request.data:
            try:
                task.points_reward = max(0, int(request.data["points_reward"]))
            except (TypeError, ValueError):
                pass
        if "day_number" in request.data:
            try:
                task.day_number = max(1, int(request.data["day_number"]))
            except (TypeError, ValueError):
                pass
        task.save()

        if "checklist_items" in request.data:
            _sync_task_checklist(task, request.data.get("checklist_items"))

    return Response({"task": ProjectDailyTaskAdminSerializer(task).data}, status=status.HTTP_200_OK)


@api_view(["POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_project_tasks_bulk_create(request, project_id):
    project = InternProject.objects.filter(id=project_id).first()
    if not project:
        return Response({"detail": "Project not found."}, status=status.HTTP_404_NOT_FOUND)

    raw_schedule = request.data.get("raw_schedule") or ""
    items = request.data.get("daily_tasks")
    if (not items or not isinstance(items, list)) and raw_schedule:
        items = _parse_schedule_text(str(raw_schedule))

    if not items or not isinstance(items, list):
        return Response(
            {"detail": "Provide a valid daily_tasks list or paste a daily schedule table."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    replace_existing = bool(request.data.get("replace_existing", False))
    update_duration = bool(request.data.get("update_duration", True))

    with transaction.atomic():
        if replace_existing:
            project.daily_tasks.all().delete()
            start_day = 1
        else:
            last_task = project.daily_tasks.order_by("-day_number").first()
            start_day = (last_task.day_number + 1) if last_task else 1

        _create_project_daily_tasks(project, items, default_start_day=start_day)
        _resequence_project_days(project)

        if update_duration:
            total_tasks = project.daily_tasks.count()
            if total_tasks > 0:
                project.duration_days = total_tasks
                project.save(update_fields=["duration_days", "updated_at"])

        for asn in project.assignments.all():
            sync_assignment_progress(asn)

    tasks_qs = project.daily_tasks.prefetch_related("checklist_items").order_by("day_number", "created_at")
    return Response(
        {
            "detail": f"Saved {tasks_qs.count()} daily tasks on {project.name}.",
            "daily_tasks": ProjectDailyTaskAdminSerializer(tasks_qs, many=True).data,
            "duration_days": project.duration_days,
        },
        status=status.HTTP_201_CREATED,
    )


@api_view(["POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_project_tasks_reorder(request, project_id):
    project = InternProject.objects.filter(id=project_id).first()
    if not project:
        return Response({"detail": "Project not found."}, status=status.HTTP_404_NOT_FOUND)

    ordered_ids = request.data.get("ordered_task_ids")
    if not isinstance(ordered_ids, list) or not ordered_ids:
        return Response({"detail": "ordered_task_ids list is required."}, status=status.HTTP_400_BAD_REQUEST)

    tasks_by_id = {str(t.id): t for t in project.daily_tasks.all()}
    updated = []
    seen = set()
    idx = 1
    for tid in ordered_ids:
        t = tasks_by_id.get(str(tid))
        if t and str(t.id) not in seen:
            t.day_number = idx
            updated.append(t)
            seen.add(str(t.id))
            idx += 1

    # Append any remaining tasks not included in payload cleanly
    for t in project.daily_tasks.order_by("day_number", "created_at"):
        if str(t.id) not in seen:
            t.day_number = idx
            updated.append(t)
            idx += 1

    with transaction.atomic():
        ProjectDailyTask.objects.bulk_update(updated, ["day_number"])

    tasks_qs = project.daily_tasks.prefetch_related("checklist_items").order_by("day_number", "created_at")
    return Response({"daily_tasks": ProjectDailyTaskAdminSerializer(tasks_qs, many=True).data}, status=status.HTTP_200_OK)


@api_view(["POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_project_assign_interns(request, project_id):
    project = InternProject.objects.filter(id=project_id).first()
    if not project:
        return Response({"detail": "Project not found."}, status=status.HTTP_404_NOT_FOUND)

    intern_ids = request.data.get("intern_ids") or []
    batches = request.data.get("batches") or []
    tracks = request.data.get("tracks") or []
    assign_all = bool(request.data.get("assign_all", False))

    if not assign_all and not intern_ids and not batches and not tracks:
        return Response(
            {"detail": "Provide intern_ids, batches, tracks, or assign_all=true."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    mode = (request.data.get("mode") or "add").strip().lower()
    start_date = request.data.get("start_date") or project.start_date
    if start_date == "":
        start_date = None
    due_date = request.data.get("due_date") or None
    if due_date == "":
        due_date = None

    with transaction.atomic():
        qs = InternProfile.objects.filter(role="student")
        if not assign_all:
            from django.db.models import Q

            q_filter = Q()
            if intern_ids:
                q_filter |= Q(id__in=intern_ids)
            if batches:
                q_filter |= Q(batch__in=batches)
            if tracks:
                q_filter |= Q(track__in=tracks)
            qs = qs.filter(q_filter).distinct()
        interns = list(qs)
        target_ids = {i.id for i in interns}

        if mode == "sync":
            ProjectAssignment.objects.filter(project=project).exclude(intern_id__in=target_ids).delete()

        assignments = []
        for intern in interns:
            asn, created = ProjectAssignment.objects.get_or_create(
                project=project,
                intern=intern,
                defaults={
                    "start_date": start_date,
                    "due_date": due_date,
                    "assigned_by": request.intern_profile,
                },
            )
            if not created and (start_date or due_date):
                updated_fields = []
                if start_date and asn.start_date != start_date:
                    asn.start_date = start_date
                    updated_fields.append("start_date")
                if due_date and asn.due_date != due_date:
                    asn.due_date = due_date
                    updated_fields.append("due_date")
                if updated_fields:
                    asn.save(update_fields=[*updated_fields, "updated_at"])
            sync_assignment_progress(asn)
            assignments.append(asn)

    all_assignments = project.assignments.select_related("intern__user", "project").all()
    return Response(
        {"assignments": ProjectAssignmentSummarySerializer(all_assignments, many=True).data},
        status=status.HTTP_200_OK,
    )


@api_view(["GET", "PATCH", "DELETE"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_project_assignment_detail(request, assignment_id):
    assignment = ProjectAssignment.objects.select_related("project", "intern__user").filter(id=assignment_id).first()
    if not assignment:
        return Response({"detail": "Project assignment not found."}, status=status.HTTP_404_NOT_FOUND)

    if request.method == "DELETE":
        assignment.delete()
        return Response({"detail": "Assignment removed."}, status=status.HTTP_200_OK)

    if request.method == "PATCH":
        st = (request.data.get("status") or "").strip().lower()
        if st in ("active", "paused", "completed"):
            assignment.status = st
        if "start_date" in request.data:
            assignment.start_date = request.data.get("start_date") or None
        if "due_date" in request.data:
            assignment.due_date = request.data.get("due_date") or None
        if "assigned_date" in request.data and request.data.get("assigned_date"):
            assignment.assigned_date = request.data.get("assigned_date")
        assignment.save()

    metrics = _assignment_progress_metrics(assignment)
    rows = metrics.pop("_rows", [])

    submissions_by_task = {}
    for sub in (
        ProjectTaskSubmission.objects.filter(assignment=assignment)
        .select_related("reviewed_by", "task")
        .prefetch_related("attachments")
        .order_by("-submitted_at")
    ):
        submissions_by_task.setdefault(sub.task_id, []).append(ProjectTaskSubmissionSerializer(sub).data)

    timeline = []
    for row in rows:
        task = row.task
        task_subs = submissions_by_task.get(task.id, [])
        timeline.append(
            {
                "progress_id": str(row.id),
                "task_id": str(task.id),
                "day_number": task.day_number,
                "title": task.title,
                "points_reward": task.points_reward,
                "is_unlocked": row.is_unlocked,
                "status": row.status,
                "unlocked_at": row.unlocked_at.isoformat() if row.unlocked_at else None,
                "unlocked_by_name": row.unlocked_by.full_name if row.unlocked_by else None,
                "completed_checklist_ids": row.completed_checklist_ids or [],
                "checklist_total": task.checklist_items.count(),
                "latest_submission": task_subs[0] if task_subs else None,
                "submissions_count": len(task_subs),
            }
        )

    return Response(
        {
            "assignment": {**ProjectAssignmentSummarySerializer(assignment).data, **metrics},
            "timeline": timeline,
        },
        status=status.HTTP_200_OK,
    )


@api_view(["POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_assignment_unlock_next_day(request, assignment_id):
    assignment = ProjectAssignment.objects.select_related("project", "intern").filter(id=assignment_id).first()
    if not assignment:
        return Response({"detail": "Project assignment not found."}, status=status.HTTP_404_NOT_FOUND)

    force = bool(request.data.get("force", False))

    with transaction.atomic():
        rows = sync_assignment_progress(assignment)
        if not rows:
            return Response({"detail": "This project has no daily tasks configured yet."}, status=status.HTTP_400_BAD_REQUEST)

        next_locked = next((r for r in rows if not r.is_unlocked), None)
        if not next_locked:
            return Response({"detail": "All project days are already unlocked for this intern."}, status=status.HTTP_400_BAD_REQUEST)

        prev_rows = [r for r in rows if r.task.day_number < next_locked.task.day_number]
        if prev_rows and not force:
            prev = prev_rows[-1]
            if prev.status != "approved":
                return Response(
                    {
                        "detail": (
                            f"Day {prev.task.day_number:02d} must be approved before unlocking "
                            f"Day {next_locked.task.day_number:02d} (pass force=true to override)."
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

        next_locked.is_unlocked = True
        if next_locked.status == "locked":
            next_locked.status = "unlocked"
        next_locked.unlocked_at = timezone.now()
        next_locked.unlocked_by = request.intern_profile
        next_locked.save(update_fields=["is_unlocked", "status", "unlocked_at", "unlocked_by", "updated_at"])

    return Response(
        {
            "detail": f"Day {next_locked.task.day_number:02d} ({next_locked.task.title}) unlocked.",
            "unlocked_task": {
                "task_id": str(next_locked.task_id),
                "day_number": next_locked.task.day_number,
                "title": next_locked.task.title,
                "status": next_locked.status,
                "is_unlocked": True,
            },
        },
        status=status.HTTP_200_OK,
    )


@api_view(["POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_assignment_unlock_task(request, assignment_id, task_id):
    assignment = ProjectAssignment.objects.select_related("project", "intern").filter(id=assignment_id).first()
    if not assignment:
        return Response({"detail": "Project assignment not found."}, status=status.HTTP_404_NOT_FOUND)

    sync_assignment_progress(assignment)
    progress = ProjectTaskProgress.objects.select_related("task").filter(
        assignment=assignment, task_id=task_id
    ).first()
    if not progress:
        return Response({"detail": "Task not found on this project."}, status=status.HTTP_404_NOT_FOUND)

    with transaction.atomic():
        progress.is_unlocked = True
        if progress.status == "locked":
            progress.status = "unlocked"
        progress.unlocked_at = progress.unlocked_at or timezone.now()
        progress.unlocked_by = request.intern_profile
        progress.save(update_fields=["is_unlocked", "status", "unlocked_at", "unlocked_by", "updated_at"])

    return Response(
        {
            "detail": f"Day {progress.task.day_number:02d} unlocked.",
            "task_id": str(progress.task_id),
            "day_number": progress.task.day_number,
            "status": progress.status,
            "is_unlocked": True,
        },
        status=status.HTTP_200_OK,
    )


@api_view(["POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_assignment_lock_task(request, assignment_id, task_id):
    """Explicitly session-locks a daily task for an intern so it stays locked until admin unlocks it."""
    assignment = ProjectAssignment.objects.select_related("project", "intern").filter(id=assignment_id).first()
    if not assignment:
        return Response({"detail": "Project assignment not found."}, status=status.HTTP_404_NOT_FOUND)

    sync_assignment_progress(assignment)
    progress = ProjectTaskProgress.objects.select_related("task").filter(
        assignment=assignment, task_id=task_id
    ).first()
    if not progress:
        return Response({"detail": "Task not found on this project."}, status=status.HTTP_404_NOT_FOUND)

    with transaction.atomic():
        progress.is_unlocked = False
        progress.status = "locked"
        progress.unlocked_at = None
        progress.unlocked_by = None
        progress.save(update_fields=["is_unlocked", "status", "unlocked_at", "unlocked_by", "updated_at"])

    return Response(
        {
            "detail": f"Day {progress.task.day_number:02d} session locked.",
            "task_id": str(progress.task_id),
            "day_number": progress.task.day_number,
            "status": progress.status,
            "is_unlocked": False,
        },
        status=status.HTTP_200_OK,
    )


@api_view(["POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_assignment_lock_future_tasks(request, assignment_id):
    """Locks all coming days (after current/approved day or keep_until_day) for an assignment."""
    assignment = ProjectAssignment.objects.select_related("project", "intern").filter(id=assignment_id).first()
    if not assignment:
        return Response({"detail": "Project assignment not found."}, status=status.HTTP_404_NOT_FOUND)

    try:
        keep_until_day = int(request.data.get("keep_until_day") or 1)
    except (TypeError, ValueError):
        keep_until_day = 1

    with transaction.atomic():
        rows = sync_assignment_progress(assignment)
        locked_count = 0
        for row in rows:
            if row.task.day_number > keep_until_day and row.status != "approved":
                if row.is_unlocked or row.status != "locked":
                    row.is_unlocked = False
                    row.status = "locked"
                    row.unlocked_at = None
                    row.unlocked_by = None
                    row.save(update_fields=["is_unlocked", "status", "unlocked_at", "unlocked_by", "updated_at"])
                    locked_count += 1

    return Response(
        {
            "detail": f"Session-locked {locked_count} coming daily tasks after Day {keep_until_day:02d}.",
            "locked_count": locked_count,
        },
        status=status.HTTP_200_OK,
    )


@api_view(["POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_assignment_reopen_task(request, assignment_id, task_id):
    assignment = ProjectAssignment.objects.select_related("project", "intern").filter(id=assignment_id).first()
    if not assignment:
        return Response({"detail": "Project assignment not found."}, status=status.HTTP_404_NOT_FOUND)

    sync_assignment_progress(assignment)
    progress = ProjectTaskProgress.objects.select_related("task").filter(
        assignment=assignment, task_id=task_id
    ).first()
    if not progress:
        return Response({"detail": "Task not found on this project."}, status=status.HTTP_404_NOT_FOUND)

    feedback = (request.data.get("feedback") or "").strip()
    target_status = "changes_requested" if feedback else "unlocked"

    with transaction.atomic():
        progress.is_unlocked = True
        progress.status = target_status
        if not progress.unlocked_at:
            progress.unlocked_at = timezone.now()
            progress.unlocked_by = request.intern_profile
        progress.save(update_fields=["is_unlocked", "status", "unlocked_at", "unlocked_by", "updated_at"])

        if feedback:
            latest_sub = (
                ProjectTaskSubmission.objects.filter(assignment=assignment, task_id=task_id)
                .order_by("-submitted_at")
                .first()
            )
            if latest_sub:
                latest_sub.status = "changes_requested"
                latest_sub.admin_feedback = feedback
                latest_sub.reviewed_by = request.intern_profile
                latest_sub.reviewed_at = timezone.now()
                latest_sub.save(update_fields=["status", "admin_feedback", "reviewed_by", "reviewed_at"])

        if assignment.status == "completed":
            assignment.status = "active"
            assignment.save(update_fields=["status", "updated_at"])

    return Response(
        {
            "detail": f"Day {progress.task.day_number:02d} reopened for resubmission.",
            "task_id": str(progress.task_id),
            "status": progress.status,
            "is_unlocked": True,
        },
        status=status.HTTP_200_OK,
    )


@api_view(["GET"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_project_submissions_list(request):
    status_filter = (request.GET.get("status") or "").strip().lower()
    project_id = (request.GET.get("project_id") or "").strip()
    intern_id = (request.GET.get("intern_id") or "").strip()

    qs = (
        ProjectTaskSubmission.objects.select_related(
            "assignment__project",
            "task",
            "intern__user",
            "reviewed_by",
        )
        .prefetch_related("attachments")
        .order_by("-submitted_at")
    )

    if status_filter and status_filter != "all":
        qs = qs.filter(status=status_filter)
    if project_id:
        qs = qs.filter(assignment__project_id=project_id)
    if intern_id:
        qs = qs.filter(intern_id=intern_id)

    items = []
    for sub in qs[:120]:
        row = ProjectTaskSubmissionSerializer(sub).data
        row["next_day"] = _next_day_context(sub.assignment, sub.task)
        items.append(row)

    return Response({"submissions": items}, status=status.HTTP_200_OK)


@api_view(["POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_review_project_submission(request, submission_id):
    sub = (
        ProjectTaskSubmission.objects.select_related("assignment__project", "task", "intern")
        .prefetch_related("attachments")
        .filter(id=submission_id)
        .first()
    )
    if not sub:
        return Response({"detail": "Project submission not found."}, status=status.HTTP_404_NOT_FOUND)

    action = (request.data.get("action") or "").strip().lower()
    if action not in ("under_review", "approve", "reject", "request_changes"):
        return Response(
            {"detail": "action must be under_review, approve, reject, or request_changes."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    feedback = (request.data.get("admin_feedback") or "").strip()
    if action in ("reject", "request_changes") and not feedback:
        return Response(
            {"detail": "Please provide feedback explaining why the submission is rejected or needs changes."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    progress, _ = ProjectTaskProgress.objects.get_or_create(
        assignment=sub.assignment,
        task=sub.task,
        defaults={"is_unlocked": True, "status": "submitted"},
    )

    with transaction.atomic():
        if action == "under_review":
            sub.status = "under_review"
            progress.status = "under_review"
        elif action == "approve":
            points_raw = request.data.get("points_awarded")
            if points_raw is None or points_raw == "":
                points_to_award = sub.task.points_reward
            else:
                try:
                    points_to_award = max(0, int(points_raw))
                except (TypeError, ValueError):
                    return Response({"detail": "Invalid points_awarded value."}, status=status.HTTP_400_BAD_REQUEST)

            sub.status = "approved"
            progress.status = "approved"

            already_awarded = sub.points_awarded > 0
            if not already_awarded and points_to_award > 0:
                sub.points_awarded = points_to_award
                record_points_transaction(
                    intern=sub.intern,
                    amount=points_to_award,
                    reason=f"{sub.assignment.project.name} - Day {sub.task.day_number:02d}: {sub.task.title}",
                    source_type="project_task_approval",
                    reference_id=str(sub.id),
                    awarded_by=request.intern_profile,
                )
        elif action == "reject":
            sub.status = "rejected"
            progress.status = "rejected"
        elif action == "request_changes":
            sub.status = "changes_requested"
            progress.status = "changes_requested"

        if feedback or action != "under_review":
            sub.admin_feedback = feedback
        sub.reviewed_by = request.intern_profile
        sub.reviewed_at = timezone.now()
        sub.save()

        progress.is_unlocked = True
        progress.save(update_fields=["is_unlocked", "status", "updated_at"])

        # CRITICAL: Do NOT unlock the next day automatically on approval.
        # Admin retains explicit control via admin_assignment_unlock_next_day.

    out = ProjectTaskSubmissionSerializer(sub).data
    out["next_day"] = _next_day_context(sub.assignment, sub.task)
    return Response({"submission": out}, status=status.HTTP_200_OK)


# -----------------------------------------------------------------------------
# STUDENT PROJECT & DAILY TASK WORKSPACE ENDPOINTS
# -----------------------------------------------------------------------------
def _serialize_unlocked_task_detail(assignment: ProjectAssignment, progress: ProjectTaskProgress) -> dict:
    task = progress.task
    checklist = list(task.checklist_items.order_by("order_index", "created_at"))
    submissions = (
        ProjectTaskSubmission.objects.filter(assignment=assignment, task=task)
        .select_related("reviewed_by")
        .prefetch_related("attachments")
        .order_by("-submitted_at")
    )
    can_edit = (
        assignment.project.status == "active"
        and assignment.status == "active"
        and progress.is_unlocked
        and progress.status in ("unlocked", "in_progress", "changes_requested", "rejected")
    )
    return {
        "task_id": str(task.id),
        "day_number": task.day_number,
        "title": task.title,
        "instructions": task.instructions,
        "expected_deliverables": task.expected_deliverables,
        "reference_links": task.reference_links or [],
        "points_reward": task.points_reward,
        "is_unlocked": True,
        "status": progress.status,
        "unlocked_at": progress.unlocked_at.isoformat() if progress.unlocked_at else None,
        "checklist_items": ProjectTaskChecklistSerializer(checklist, many=True).data,
        "completed_checklist_ids": progress.completed_checklist_ids or [],
        "can_edit": can_edit,
        "submissions": ProjectTaskSubmissionSerializer(submissions, many=True).data,
    }


@api_view(["GET"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternStudent])
def student_projects_list(request):
    intern: InternProfile = request.intern_profile
    assignments = (
        ProjectAssignment.objects.filter(intern=intern)
        .exclude(project__status="archived")
        .select_related("project")
        .order_by("-created_at")
    )

    projects_out = []
    for asn in assignments:
        metrics = _assignment_progress_metrics(asn)
        rows = metrics.pop("_rows", [])
        current_day_num = metrics["current_day"]["day_number"] if metrics.get("current_day") else 0
        upcoming_days = [
            {
                "task_id": str(row.task_id),
                "day_number": row.task.day_number,
                "title": row.task.title,
                "points_reward": row.task.points_reward,
                "is_unlocked": row.is_unlocked,
                "status": row.status,
                "unlocked_at": row.unlocked_at.isoformat() if (row.is_unlocked and row.unlocked_at) else None,
            }
            for row in rows
            if (not row.is_unlocked) or (row.task.day_number > current_day_num)
        ]
        projects_out.append(
            {
                "assignment_id": str(asn.id),
                "project_id": str(asn.project_id),
                "project_name": asn.project.name,
                "project_description": asn.project.description,
                "project_objectives": asn.project.objectives,
                "project_status": asn.project.status,
                "assignment_status": asn.status,
                "assigned_date": asn.assigned_date.isoformat() if asn.assigned_date else None,
                "start_date": (asn.start_date or asn.project.start_date).isoformat()
                if (asn.start_date or asn.project.start_date)
                else None,
                "duration_days": asn.project.duration_days,
                "upcoming_days": upcoming_days,
                **metrics,
            }
        )

    return Response({"projects": projects_out}, status=status.HTTP_200_OK)


@api_view(["GET"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternStudent])
def student_project_detail(request, assignment_id):
    intern: InternProfile = request.intern_profile
    assignment = (
        ProjectAssignment.objects.filter(id=assignment_id, intern=intern)
        .exclude(project__status="archived")
        .select_related("project")
        .first()
    )
    if not assignment:
        return Response({"detail": "Project assignment not found."}, status=status.HTTP_404_NOT_FOUND)

    metrics = _assignment_progress_metrics(assignment)
    rows: list[ProjectTaskProgress] = metrics.pop("_rows", [])

    requested_task_id = (request.GET.get("task_id") or "").strip()
    selected_row = None

    if requested_task_id:
        selected_row = next((r for r in rows if str(r.task_id) == requested_task_id), None)
        if not selected_row:
            return Response({"detail": "Requested task does not belong to this project."}, status=status.HTTP_404_NOT_FOUND)
        if not selected_row.is_unlocked:
            return Response(
                {"detail": "This task is locked. Only admin can unlock future daily tasks."},
                status=status.HTTP_403_FORBIDDEN,
            )
    else:
        unlocked_rows = [r for r in rows if r.is_unlocked]
        if unlocked_rows:
            non_approved = [r for r in unlocked_rows if r.status != "approved"]
            selected_row = non_approved[-1] if non_approved else unlocked_rows[-1]

    # CRITICAL VISIBILITY GUARD:
    # Future locked days expose ONLY day_number, title (or locked status), and lock indicator;
    # instructions, expected_deliverables, reference_links, and checklist_items are NEVER sent for locked days.
    timeline = []
    for row in rows:
        timeline.append(
            {
                "task_id": str(row.task_id),
                "day_number": row.task.day_number,
                "title": row.task.title,
                "points_reward": row.task.points_reward,
                "is_unlocked": row.is_unlocked,
                "status": row.status,
                "unlocked_at": row.unlocked_at.isoformat() if (row.is_unlocked and row.unlocked_at) else None,
            }
        )

    return Response(
        {
            "project": {
                "assignment_id": str(assignment.id),
                "project_id": str(assignment.project_id),
                "name": assignment.project.name,
                "difficulty_level": assignment.project.difficulty_level,
                "description": assignment.project.description,
                "objectives": assignment.project.objectives,
                "required_technologies": assignment.project.required_technologies or [],
                "functional_requirements": assignment.project.functional_requirements,
                "features_to_implement": assignment.project.features_to_implement or [],
                "expected_output": assignment.project.expected_output,
                "reference_materials": assignment.project.reference_materials or [],
                "github_instructions": assignment.project.github_instructions,
                "submission_requirements": assignment.project.submission_requirements,
                "evaluation_criteria": assignment.project.evaluation_criteria,
                "github_repo_url": assignment.github_repo_url,
                "live_url": assignment.live_url,
                "submission_notes": assignment.submission_notes,
                "submitted_final_at": assignment.submitted_final_at.isoformat() if assignment.submitted_final_at else None,
                "project_status": assignment.project.status,
                "assignment_status": assignment.status,
                "assigned_date": assignment.assigned_date.isoformat() if assignment.assigned_date else None,
                "start_date": (assignment.start_date or assignment.project.start_date).isoformat()
                if (assignment.start_date or assignment.project.start_date)
                else None,
                "duration_days": assignment.project.duration_days,
                **metrics,
            },
            "timeline": timeline,
            "active_task": _serialize_unlocked_task_detail(assignment, selected_row) if selected_row else None,
        },
        status=status.HTTP_200_OK,
    )


@api_view(["GET"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternStudent])
def student_project_task_detail(request, assignment_id, task_id):
    intern: InternProfile = request.intern_profile
    assignment = (
        ProjectAssignment.objects.filter(id=assignment_id, intern=intern)
        .exclude(project__status="archived")
        .select_related("project")
        .first()
    )
    if not assignment:
        return Response({"detail": "Project assignment not found."}, status=status.HTTP_404_NOT_FOUND)

    sync_assignment_progress(assignment)
    progress = ProjectTaskProgress.objects.select_related("task").filter(
        assignment=assignment, task_id=task_id
    ).first()
    if not progress:
        return Response({"detail": "Task not found on this project."}, status=status.HTTP_404_NOT_FOUND)

    if not progress.is_unlocked:
        return Response(
            {"detail": "Access denied: this task is currently locked."},
            status=status.HTTP_403_FORBIDDEN,
        )

    return Response(
        {"task": _serialize_unlocked_task_detail(assignment, progress)},
        status=status.HTTP_200_OK,
    )


@api_view(["PATCH"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternStudent])
def student_project_task_checklist(request, assignment_id, task_id):
    intern: InternProfile = request.intern_profile
    assignment = (
        ProjectAssignment.objects.filter(id=assignment_id, intern=intern)
        .exclude(project__status="archived")
        .select_related("project")
        .first()
    )
    if not assignment:
        return Response({"detail": "Project assignment not found."}, status=status.HTTP_404_NOT_FOUND)

    sync_assignment_progress(assignment)
    progress = ProjectTaskProgress.objects.select_related("task").filter(
        assignment=assignment, task_id=task_id
    ).first()
    if not progress:
        return Response({"detail": "Task not found on this project."}, status=status.HTTP_404_NOT_FOUND)

    if not progress.is_unlocked:
        return Response({"detail": "Task is locked."}, status=status.HTTP_403_FORBIDDEN)

    if assignment.project.status != "active" or assignment.status != "active":
        return Response({"detail": "This project is currently paused."}, status=status.HTTP_400_BAD_REQUEST)

    if progress.status in ("submitted", "under_review", "approved"):
        return Response(
            {"detail": "Submitted or approved tasks cannot be edited unless reopened by admin."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    raw_ids = request.data.get("completed_checklist_ids")
    if not isinstance(raw_ids, list):
        return Response({"detail": "completed_checklist_ids must be a list."}, status=status.HTTP_400_BAD_REQUEST)

    valid_ids = {str(cid) for cid in progress.task.checklist_items.values_list("id", flat=True)}
    cleaned_ids = [str(cid) for cid in raw_ids if str(cid) in valid_ids]

    progress.completed_checklist_ids = cleaned_ids
    if progress.status == "unlocked":
        progress.status = "in_progress"
    progress.save(update_fields=["completed_checklist_ids", "status", "updated_at"])

    return Response(
        {
            "completed_checklist_ids": progress.completed_checklist_ids,
            "status": progress.status,
        },
        status=status.HTTP_200_OK,
    )


@api_view(["POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternStudent])
@parser_classes([MultiPartParser, FormParser])
def student_project_task_submit(request, assignment_id, task_id):
    intern: InternProfile = request.intern_profile
    assignment = (
        ProjectAssignment.objects.filter(id=assignment_id, intern=intern)
        .exclude(project__status="archived")
        .select_related("project")
        .first()
    )
    if not assignment:
        return Response({"detail": "Project assignment not found."}, status=status.HTTP_404_NOT_FOUND)

    sync_assignment_progress(assignment)
    progress = ProjectTaskProgress.objects.select_related("task").filter(
        assignment=assignment, task_id=task_id
    ).first()
    if not progress:
        return Response({"detail": "Task not found on this project."}, status=status.HTTP_404_NOT_FOUND)

    if not progress.is_unlocked:
        return Response({"detail": "Access denied: this task is currently locked."}, status=status.HTTP_403_FORBIDDEN)

    if assignment.project.status != "active" or assignment.status != "active":
        return Response({"detail": "This project is currently paused."}, status=status.HTTP_400_BAD_REQUEST)

    if progress.status in ("submitted", "under_review", "approved"):
        return Response(
            {"detail": "This task has already been submitted or approved. Wait for admin review or reopen."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    work_summary = (request.data.get("work_summary") or "").strip()
    if not work_summary:
        return Response({"detail": "Work summary is required."}, status=status.HTTP_400_BAD_REQUEST)

    screenshots = request.FILES.getlist("screenshots")
    if not screenshots and "screenshot" in request.FILES:
        screenshots = [request.FILES["screenshot"]]
    if not screenshots:
        return Response(
            {"detail": "Please upload at least one screenshot as task evidence."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    raw_urls = request.data.get("reference_urls")
    ref_urls = []
    if isinstance(raw_urls, str):
        try:
            parsed = json.loads(raw_urls)
            if isinstance(parsed, list):
                ref_urls = [str(u).strip() for u in parsed if str(u).strip()]
        except Exception:
            ref_urls = [line.strip() for line in raw_urls.splitlines() if line.strip()]
    elif isinstance(raw_urls, list):
        ref_urls = [str(u).strip() for u in raw_urls if str(u).strip()]

    raw_checklist = request.data.get("completed_checklist_ids")
    completed_checklist_ids = progress.completed_checklist_ids or []
    if raw_checklist is not None:
        if isinstance(raw_checklist, str):
            try:
                raw_checklist = json.loads(raw_checklist)
            except Exception:
                raw_checklist = []
        if isinstance(raw_checklist, list):
            valid_ids = {str(cid) for cid in progress.task.checklist_items.values_list("id", flat=True)}
            completed_checklist_ids = [str(cid) for cid in raw_checklist if str(cid) in valid_ids]

    required_ids = {
        str(cid)
        for cid in progress.task.checklist_items.filter(is_required=True).values_list("id", flat=True)
    }
    if required_ids and not required_ids.issubset(set(completed_checklist_ids)):
        return Response(
            {"detail": "Please complete all required checklist items before submitting."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    stored_files = []
    try:
        with transaction.atomic():
            # Lock progress row against duplicate concurrent submissions
            locked_progress = ProjectTaskProgress.objects.select_for_update().get(id=progress.id)
            if locked_progress.status in ("submitted", "under_review", "approved"):
                return Response(
                    {"detail": "This task has already been submitted."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            submission = ProjectTaskSubmission.objects.create(
                assignment=assignment,
                task=progress.task,
                intern=intern,
                work_summary=work_summary,
                reference_urls=ref_urls,
                completed_checklist_ids=completed_checklist_ids,
                status="submitted",
            )

            for f in screenshots:
                asset, url = store_intern_screenshot(f, intern)
                stored_files.append(
                    ProjectSubmissionAttachment(
                        submission=submission,
                        media_asset=asset,
                        file_url=url,
                        filename=f.name[:255],
                        content_type=(f.content_type or "image/png")[:100],
                        size_bytes=f.size or 0,
                    )
                )

            ProjectSubmissionAttachment.objects.bulk_create(stored_files)

            locked_progress.completed_checklist_ids = completed_checklist_ids
            locked_progress.status = "submitted"
            locked_progress.save(update_fields=["completed_checklist_ids", "status", "updated_at"])
    except ValueError as exc:
        return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)

    return Response(
        {
            "submission": ProjectTaskSubmissionSerializer(submission).data,
            "task_status": "submitted",
        },
        status=status.HTTP_201_CREATED,
    )
