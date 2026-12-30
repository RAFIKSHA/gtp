from django.contrib.auth import get_user_model
from django.db import transaction
from django.db.models import Q
from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.utils.text import slugify
from rest_framework import status
from rest_framework.decorators import (
    api_view,
    authentication_classes,
    parser_classes,
    permission_classes,
)
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from apps.internship.auth import (
    InternshipJWTAuthentication,
    issue_intern_session,
    mint_intern_access_token,
    sha256_hex,
)
from apps.internship.models import (
    InternChapter,
    InternChapterAssessmentAttempt,
    InternDailyTask,
    InternMediaAsset,
    InternModule,
    InternPointsTransaction,
    InternProfile,
    InternSession,
    InternStep,
    InternStepSubmission,
    InternTaskSubmission,
)
from apps.internship.permissions import IsInternAdmin, IsInternAuthenticated, IsInternStudent
from apps.internship.serializers import (
    InternChapterAdminSerializer,
    InternDailyTaskSerializer,
    InternModuleAdminSerializer,
    InternPointsTransactionSerializer,
    InternStepAdminSerializer,
    InternStepSubmissionSerializer,
    InternTaskSubmissionSerializer,
    InternUserSerializer,
)
from apps.internship.services import (
    build_student_curriculum,
    compute_leaderboard,
    get_student_rank,
    record_points_transaction,
    store_intern_screenshot,
)

User = get_user_model()


def _unique_slug(model_cls, base_title: str, scope_kwargs: dict | None = None) -> str:
    base = slugify(base_title) or "item"
    candidate = base[:180]
    suffix = 1
    scope = scope_kwargs or {}
    while model_cls.objects.filter(slug=candidate, **scope).exists():
        candidate = f"{base[:170]}-{suffix}"
        suffix += 1
    return candidate


# -----------------------------------------------------------------------------
# 1. AUTHENTICATION ENDPOINTS (Isolated from GATE OIDC)
# -----------------------------------------------------------------------------
@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
def intern_login(request):
    identifier = (request.data.get("identifier") or request.data.get("username") or "").strip()
    password = request.data.get("password") or ""

    if not identifier or not password:
        return Response(
            {"error": "Username/email and password are required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    profile = (
        InternProfile.objects.select_related("user")
        .filter(Q(user__username__iexact=identifier) | Q(email__iexact=identifier) | Q(user__email__iexact=identifier))
        .first()
    )

    if not profile or not profile.user.check_password(password):
        return Response(
            {"error": "Invalid username/email or password."},
            status=status.HTTP_401_UNAUTHORIZED,
        )

    if not profile.is_active or not profile.user.is_active:
        return Response(
            {"error": "Your internship account is currently disabled. Contact your administrator."},
            status=status.HTTP_403_FORBIDDEN,
        )

    profile.last_login_at = timezone.now()
    profile.save(update_fields=["last_login_at"])

    tokens = issue_intern_session(profile)
    redirect_to = "/intern/admin/dashboard" if profile.role == "admin" else "/intern/dashboard"

    return Response(
        {
            "user": InternUserSerializer(profile).data,
            "redirect_to": redirect_to,
            **tokens,
        },
        status=status.HTTP_200_OK,
    )


@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
def intern_refresh(request):
    raw_refresh = (request.data.get("refresh_token") or "").strip()
    if not raw_refresh:
        return Response({"error": "refresh_token is required."}, status=status.HTTP_400_BAD_REQUEST)

    session = (
        InternSession.objects.select_related("intern", "intern__user")
        .filter(
            refresh_token_hash=sha256_hex(raw_refresh),
            revoked_at__isnull=True,
            expires_at__gt=timezone.now(),
        )
        .first()
    )
    if not session or not session.intern.is_active or not session.intern.user.is_active:
        return Response({"error": "Session expired or revoked."}, status=status.HTTP_401_UNAUTHORIZED)

    import secrets
    from datetime import timedelta

    new_raw_refresh = secrets.token_urlsafe(48)
    session.refresh_token_hash = sha256_hex(new_raw_refresh)
    session.expires_at = timezone.now() + timedelta(days=7)
    session.save(update_fields=["refresh_token_hash", "expires_at", "last_seen_at"])

    access_token = mint_intern_access_token(session.intern, session.id)
    return Response(
        {
            "access_token": access_token,
            "refresh_token": new_raw_refresh,
            "expires_in": 1800,
            "user": InternUserSerializer(session.intern).data,
        },
        status=status.HTTP_200_OK,
    )


@api_view(["POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([AllowAny])
def intern_logout(request):
    session = getattr(request, "intern_session", None)
    if session and session.revoked_at is None:
        session.revoked_at = timezone.now()
        session.save(update_fields=["revoked_at"])

    raw_refresh = (request.data.get("refresh_token") or "").strip()
    if raw_refresh:
        InternSession.objects.filter(
            refresh_token_hash=sha256_hex(raw_refresh),
            revoked_at__isnull=True,
        ).update(revoked_at=timezone.now())

    return Response({"logged_out": True}, status=status.HTTP_200_OK)


@api_view(["GET"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAuthenticated])
def intern_me(request):
    profile: InternProfile = request.intern_profile
    return Response(InternUserSerializer(profile).data, status=status.HTTP_200_OK)


@api_view(["GET"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAuthenticated])
def intern_media_serve(request, asset_id):
    asset = get_object_or_404(InternMediaAsset, id=asset_id)
    if asset.file_data is not None:
        response = HttpResponse(bytes(asset.file_data), content_type=asset.content_type or "image/png")
        response["Cache-Control"] = "private, max-age=86400"
        return response
    return Response({"error": "Media binary not stored locally."}, status=status.HTTP_404_NOT_FOUND)


# -----------------------------------------------------------------------------
# 2. STUDENT PORTAL ENDPOINTS
# -----------------------------------------------------------------------------
@api_view(["GET"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternStudent])
def student_dashboard(request):
    intern: InternProfile = request.intern_profile
    curriculum = build_student_curriculum(intern)

    total_steps = sum(m["total_steps"] for m in curriculum)
    completed_steps = sum(m["completed_steps"] for m in curriculum)
    overall_progress = round((completed_steps / total_steps) * 100) if total_steps > 0 else 0

    assigned_tasks = (
        InternDailyTask.objects.filter(is_active=True)
        .filter(Q(assign_to_all=True) | Q(assigned_interns=intern))
        .distinct()
        .order_by("-created_at")
    )
    task_submissions = (
        InternTaskSubmission.objects.filter(intern=intern)
        .select_related("task", "reviewed_by")
        .order_by("-submitted_at")
    )
    latest_task_sub = {}
    for sub in task_submissions:
        tid = str(sub.task_id)
        if tid not in latest_task_sub:
            latest_task_sub[tid] = sub

    daily_tasks_out = []
    completed_tasks = 0
    for task in assigned_tasks:
        sub = latest_task_sub.get(str(task.id))
        t_status = sub.status if sub else "not_submitted"
        if t_status == "approved":
            completed_tasks += 1
        daily_tasks_out.append(
            {
                "id": str(task.id),
                "title": task.title,
                "instructions": task.instructions,
                "due_date": task.due_date.isoformat() if task.due_date else None,
                "points_reward": task.points_reward,
                "status": t_status,
                "latest_submission": InternTaskSubmissionSerializer(sub).data if sub else None,
            }
        )

    pending_step_count = InternStepSubmission.objects.filter(intern=intern, status="pending").count()
    pending_task_count = InternTaskSubmission.objects.filter(intern=intern, status="pending").count()
    rank, total_interns = get_student_rank(intern, period="overall")

    # Build Recent Activity timeline
    recent_activity = []
    for sub in InternStepSubmission.objects.filter(intern=intern).select_related("step__chapter__module")[:8]:
        recent_activity.append(
            {
                "id": f"step-{sub.id}",
                "type": "step_submission",
                "title": f"{sub.step.chapter.module.title} · {sub.step.title}",
                "status": sub.status,
                "feedback": sub.admin_feedback,
                "points": sub.points_awarded,
                "timestamp": (sub.reviewed_at or sub.submitted_at).isoformat(),
            }
        )
    for sub in task_submissions[:8]:
        recent_activity.append(
            {
                "id": f"task-{sub.id}",
                "type": "task_submission",
                "title": f"Daily Task: {sub.task.title}",
                "status": sub.status,
                "feedback": sub.admin_feedback,
                "points": sub.points_awarded,
                "timestamp": (sub.reviewed_at or sub.submitted_at).isoformat(),
            }
        )
    for tx in InternPointsTransaction.objects.filter(intern=intern)[:8]:
        recent_activity.append(
            {
                "id": f"pts-{tx.id}",
                "type": "points",
                "title": tx.reason,
                "status": "awarded" if tx.amount >= 0 else "deducted",
                "feedback": "",
                "points": tx.amount,
                "timestamp": tx.created_at.isoformat(),
            }
        )
    recent_activity.sort(key=lambda x: x["timestamp"], reverse=True)

    return Response(
        {
            "intern": InternUserSerializer(intern).data,
            "metrics": {
                "total_points": intern.total_points,
                "current_rank": rank,
                "total_interns": total_interns,
                "completed_steps": completed_steps,
                "total_steps": total_steps,
                "overall_progress": overall_progress,
                "completed_tasks": completed_tasks,
                "total_tasks": len(daily_tasks_out),
                "pending_submissions": pending_step_count + pending_task_count,
            },
            "modules": [
                {
                    "id": m["id"],
                    "title": m["title"],
                    "slug": m["slug"],
                    "description": m["description"],
                    "track": m["track"],
                    "estimated_hours": m["estimated_hours"],
                    "total_steps": m["total_steps"],
                    "completed_steps": m["completed_steps"],
                    "progress_percentage": m["progress_percentage"],
                    "chapters_count": len(m["chapters"]),
                }
                for m in curriculum
            ],
            "daily_tasks": daily_tasks_out,
            "recent_activity": recent_activity[:12],
        },
        status=status.HTTP_200_OK,
    )


@api_view(["GET"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternStudent])
def student_curriculum(request):
    intern: InternProfile = request.intern_profile
    return Response({"modules": build_student_curriculum(intern)}, status=status.HTTP_200_OK)


@api_view(["POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternStudent])
@parser_classes([MultiPartParser, FormParser])
def student_submit_step(request, step_id):
    intern: InternProfile = request.intern_profile
    step = get_object_or_404(InternStep.objects.select_related("chapter__module"), id=step_id, is_published=True)

    # Enforce sequential unlock rule from curriculum
    curriculum = build_student_curriculum(intern)
    target_step_info = None
    for mod in curriculum:
        for ch in mod["chapters"]:
            for st in ch["steps"]:
                if st["id"] == str(step.id):
                    target_step_info = st
                    break

    if not target_step_info or not target_step_info["is_unlocked"]:
        return Response(
            {"error": "This step is locked. Wait for admin approval on the previous step first."},
            status=status.HTTP_403_FORBIDDEN,
        )

    if target_step_info["status"] == "approved":
        return Response(
            {"error": "This step is already approved."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if target_step_info["status"] == "pending":
        return Response(
            {"error": "A submission for this step is already pending admin review."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    screenshot = request.FILES.get("screenshot")
    description = (request.data.get("description") or "").strip()
    github_url = (request.data.get("github_url") or "").strip()
    if not screenshot:
        return Response({"error": "Screenshot evidence is required."}, status=status.HTTP_400_BAD_REQUEST)
    if not description:
        return Response({"error": "Submission description is required."}, status=status.HTTP_400_BAD_REQUEST)
    if github_url:
        if not (github_url.startswith("http://") or github_url.startswith("https://")):
            return Response(
                {"error": "GitHub URL must start with http:// or https://."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        description = f"GitHub Repository: {github_url}\n\n{description}"

    try:
        asset, served_url = store_intern_screenshot(screenshot, intern)
    except ValueError as exc:
        return Response({"error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)

    submission = InternStepSubmission.objects.create(
        intern=intern,
        step=step,
        screenshot_asset=asset,
        screenshot_url=served_url,
        description=description,
        status="pending",
    )

    return Response(InternStepSubmissionSerializer(submission).data, status=status.HTTP_201_CREATED)


@api_view(["GET"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternStudent])
def student_daily_tasks(request):
    intern: InternProfile = request.intern_profile
    tasks = (
        InternDailyTask.objects.filter(is_active=True)
        .filter(Q(assign_to_all=True) | Q(assigned_interns=intern))
        .distinct()
        .order_by("-created_at")
    )
    subs = (
        InternTaskSubmission.objects.filter(intern=intern)
        .select_related("task", "reviewed_by")
        .order_by("-submitted_at")
    )
    history_map: dict = {}
    for s in subs:
        history_map.setdefault(str(s.task_id), []).append(InternTaskSubmissionSerializer(s).data)

    out = []
    for task in tasks:
        tid = str(task.id)
        history = history_map.get(tid, [])
        latest = history[0] if history else None
        out.append(
            {
                "id": tid,
                "title": task.title,
                "instructions": task.instructions,
                "due_date": task.due_date.isoformat() if task.due_date else None,
                "points_reward": task.points_reward,
                "status": latest["status"] if latest else "not_submitted",
                "latest_submission": latest,
                "submission_history": history,
            }
        )

    return Response({"tasks": out}, status=status.HTTP_200_OK)


@api_view(["POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternStudent])
@parser_classes([MultiPartParser, FormParser])
def student_submit_daily_task(request, task_id):
    intern: InternProfile = request.intern_profile
    task = get_object_or_404(InternDailyTask, id=task_id, is_active=True)

    if not task.assign_to_all and not task.assigned_interns.filter(id=intern.id).exists():
        return Response({"error": "This task is not assigned to you."}, status=status.HTTP_403_FORBIDDEN)

    latest = InternTaskSubmission.objects.filter(task=task, intern=intern).order_by("-submitted_at").first()
    if latest and latest.status == "pending":
        return Response(
            {"error": "A submission for this task is already pending review."},
            status=status.HTTP_400_BAD_REQUEST,
        )
    if latest and latest.status == "approved":
        return Response(
            {"error": "This daily task is already approved."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    screenshot = request.FILES.get("screenshot")
    notes = (request.data.get("notes") or request.data.get("description") or "").strip()
    if not screenshot:
        return Response({"error": "Screenshot evidence is required."}, status=status.HTTP_400_BAD_REQUEST)
    if not notes:
        return Response({"error": "Task completion notes are required."}, status=status.HTTP_400_BAD_REQUEST)

    try:
        asset, served_url = store_intern_screenshot(screenshot, intern)
    except ValueError as exc:
        return Response({"error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)

    submission = InternTaskSubmission.objects.create(
        task=task,
        intern=intern,
        screenshot_asset=asset,
        screenshot_url=served_url,
        notes=notes,
        status="pending",
    )
    return Response(InternTaskSubmissionSerializer(submission).data, status=status.HTTP_201_CREATED)


@api_view(["POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternStudent])
def student_save_chapter_assessment(request, chapter_id):
    intern: InternProfile = request.intern_profile
    chapter = get_object_or_404(InternChapter, id=chapter_id, is_published=True)

    quiz_answers = request.data.get("quiz_answers")
    if not isinstance(quiz_answers, dict):
        quiz_answers = {}
    passed_challenges = request.data.get("passed_challenges")
    if not isinstance(passed_challenges, list):
        passed_challenges = []

    mcqs = (chapter.assessment_data or {}).get("mcqs", [])
    quiz_total = len(mcqs)
    quiz_score = 0
    for idx, q in enumerate(mcqs):
        chosen = quiz_answers.get(str(idx))
        if chosen is not None and int(chosen) == int(q.get("correct_index", -1)):
            quiz_score += 1

    attempt, _ = InternChapterAssessmentAttempt.objects.get_or_create(
        intern=intern,
        chapter=chapter,
    )
    attempt.quiz_answers = quiz_answers
    attempt.quiz_score = quiz_score
    attempt.quiz_total = quiz_total
    attempt.passed_challenges = list(dict.fromkeys([str(x) for x in passed_challenges]))

    challenges_total = len((chapter.assessment_data or {}).get("coding_challenges", []))
    if (quiz_total == 0 or quiz_score >= max(1, int(quiz_total * 0.6))) and len(attempt.passed_challenges) >= challenges_total:
        if attempt.completed_at is None:
            attempt.completed_at = timezone.now()
    attempt.save()

    return Response(
        {
            "quiz_score": attempt.quiz_score,
            "quiz_total": attempt.quiz_total,
            "quiz_answers": attempt.quiz_answers,
            "passed_challenges": attempt.passed_challenges,
            "completed_at": attempt.completed_at.isoformat() if attempt.completed_at else None,
        },
        status=status.HTTP_200_OK,
    )


@api_view(["GET"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternStudent])
def student_submissions_list(request):
    intern: InternProfile = request.intern_profile
    step_subs = InternStepSubmission.objects.filter(intern=intern).select_related(
        "step__chapter__module", "reviewed_by"
    )
    task_subs = InternTaskSubmission.objects.filter(intern=intern).select_related("task", "reviewed_by")
    return Response(
        {
            "step_submissions": InternStepSubmissionSerializer(step_subs, many=True).data,
            "task_submissions": InternTaskSubmissionSerializer(task_subs, many=True).data,
        },
        status=status.HTTP_200_OK,
    )


@api_view(["GET"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAuthenticated])
def intern_leaderboard(request):
    period = (request.GET.get("period") or "overall").strip().lower()
    if period not in ("overall", "weekly", "monthly"):
        period = "overall"

    board = compute_leaderboard(period=period)
    profile: InternProfile = request.intern_profile
    my_transactions = []
    if profile.role == "student":
        txs = InternPointsTransaction.objects.filter(intern=profile).select_related("awarded_by")[:30]
        my_transactions = InternPointsTransactionSerializer(txs, many=True).data

    return Response(
        {
            "period": period,
            "leaderboard": board,
            "my_transactions": my_transactions,
            "my_intern_id": str(profile.id),
        },
        status=status.HTTP_200_OK,
    )


# -----------------------------------------------------------------------------
# 3. ADMIN PORTAL ENDPOINTS
# -----------------------------------------------------------------------------
@api_view(["GET"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_dashboard_overview(request):
    total_students = InternProfile.objects.filter(role="student").count()
    active_students = InternProfile.objects.filter(role="student", is_active=True).count()
    total_modules = InternModule.objects.count()
    total_steps = InternStep.objects.count()
    total_tasks = InternDailyTask.objects.filter(is_active=True).count()
    pending_step_submissions = InternStepSubmission.objects.filter(status="pending").count()
    pending_task_submissions = InternTaskSubmission.objects.filter(status="pending").count()
    from apps.internship.models import ProjectTaskSubmission

    pending_project_submissions = ProjectTaskSubmission.objects.filter(
        status__in=["submitted", "under_review"]
    ).count()

    recent_step = InternStepSubmission.objects.select_related(
        "intern", "step__chapter__module"
    ).order_by("-submitted_at")[:6]
    recent_task = InternTaskSubmission.objects.select_related("intern", "task").order_by("-submitted_at")[:6]

    return Response(
        {
            "metrics": {
                "total_students": total_students,
                "active_students": active_students,
                "total_modules": total_modules,
                "total_steps": total_steps,
                "total_tasks": total_tasks,
                "pending_step_submissions": pending_step_submissions,
                "pending_task_submissions": pending_task_submissions,
                "pending_project_submissions": pending_project_submissions,
                "total_pending_reviews": pending_step_submissions
                + pending_task_submissions
                + pending_project_submissions,
            },
            "recent_step_submissions": InternStepSubmissionSerializer(recent_step, many=True).data,
            "recent_task_submissions": InternTaskSubmissionSerializer(recent_task, many=True).data,
        },
        status=status.HTTP_200_OK,
    )


@api_view(["GET", "POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_students_list_create(request):
    if request.method == "GET":
        students = InternProfile.objects.select_related("user").filter(role="student").order_by("-created_at")
        board = {row["intern_id"]: row for row in compute_leaderboard("overall")}
        total_published_steps = InternStep.objects.filter(is_published=True, chapter__is_published=True, chapter__module__is_published=True).count()

        out = []
        for st in students:
            data = InternUserSerializer(st).data
            approved_steps = InternStepSubmission.objects.filter(intern=st, status="approved").values("step_id").distinct().count()
            approved_tasks = InternTaskSubmission.objects.filter(intern=st, status="approved").values("task_id").distinct().count()
            pending_count = (
                InternStepSubmission.objects.filter(intern=st, status="pending").count()
                + InternTaskSubmission.objects.filter(intern=st, status="pending").count()
            )
            data.update(
                {
                    "rank": board.get(str(st.id), {}).get("rank"),
                    "completed_steps": approved_steps,
                    "total_steps": total_published_steps,
                    "progress_percentage": round((approved_steps / total_published_steps) * 100) if total_published_steps > 0 else 0,
                    "completed_tasks": approved_tasks,
                    "pending_submissions": pending_count,
                }
            )
            out.append(data)
        return Response({"students": out}, status=status.HTTP_200_OK)

    # POST: Create new student account
    username = (request.data.get("username") or "").strip()
    email = (request.data.get("email") or "").strip().lower()
    full_name = (request.data.get("full_name") or "").strip()
    password = request.data.get("password") or ""
    track = (request.data.get("track") or "Full-Stack Engineering").strip()
    batch = (request.data.get("batch") or "Batch 2026").strip()
    phone = (request.data.get("phone") or "").strip()

    if not username or not email or not full_name or len(password) < 6:
        return Response(
            {"error": "username, email, full_name, and password (min 6 chars) are required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if User.objects.filter(username__iexact=username).exists():
        return Response({"error": f"Username '{username}' is already taken."}, status=status.HTTP_400_BAD_REQUEST)
    if InternProfile.objects.filter(email__iexact=email).exists() or User.objects.filter(email__iexact=email).exists():
        return Response({"error": f"Email '{email}' is already registered."}, status=status.HTTP_400_BAD_REQUEST)

    with transaction.atomic():
        user = User.objects.create_user(
            username=username,
            email=email,
            password=password,
            first_name=full_name[:150],
            is_active=True,
            is_staff=False,
        )
        profile = InternProfile.objects.create(
            user=user,
            role="student",
            full_name=full_name,
            email=email,
            track=track,
            batch=batch,
            phone=phone,
            is_active=True,
        )

    return Response(InternUserSerializer(profile).data, status=status.HTTP_201_CREATED)


@api_view(["PATCH", "DELETE"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_student_detail(request, intern_id):
    profile = get_object_or_404(InternProfile.objects.select_related("user"), id=intern_id, role="student")

    if request.method == "DELETE":
        profile.user.delete()
        return Response({"deleted": True}, status=status.HTTP_200_OK)

    # PATCH: update metadata, active toggle, or password reset
    user = profile.user
    if "full_name" in request.data:
        profile.full_name = str(request.data["full_name"]).strip() or profile.full_name
        user.first_name = profile.full_name[:150]
    if "email" in request.data:
        new_email = str(request.data["email"]).strip().lower()
        if new_email and new_email != profile.email:
            if InternProfile.objects.filter(email__iexact=new_email).exclude(id=profile.id).exists():
                return Response({"error": "Email already in use."}, status=status.HTTP_400_BAD_REQUEST)
            profile.email = new_email
            user.email = new_email
    if "track" in request.data:
        profile.track = str(request.data["track"]).strip()
    if "batch" in request.data:
        profile.batch = str(request.data["batch"]).strip()
    if "phone" in request.data:
        profile.phone = str(request.data["phone"]).strip()
    if "is_active" in request.data:
        active = bool(request.data["is_active"])
        profile.is_active = active
        user.is_active = active
        if not active:
            InternSession.objects.filter(intern=profile, revoked_at__isnull=True).update(revoked_at=timezone.now())
    if request.data.get("new_password"):
        new_pw = str(request.data["new_password"])
        if len(new_pw) < 6:
            return Response({"error": "New password must be at least 6 characters."}, status=status.HTTP_400_BAD_REQUEST)
        user.set_password(new_pw)

    user.save()
    profile.save()
    return Response(InternUserSerializer(profile).data, status=status.HTTP_200_OK)


@api_view(["GET"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_student_progress(request, intern_id):
    intern = get_object_or_404(InternProfile.objects.select_related("user"), id=intern_id, role="student")
    curriculum = build_student_curriculum(intern)
    step_subs = InternStepSubmission.objects.filter(intern=intern).select_related("step__chapter__module")
    task_subs = InternTaskSubmission.objects.filter(intern=intern).select_related("task")
    txs = InternPointsTransaction.objects.filter(intern=intern).select_related("awarded_by")[:40]
    rank, total = get_student_rank(intern, "overall")

    return Response(
        {
            "student": InternUserSerializer(intern).data,
            "rank": rank,
            "total_interns": total,
            "modules": [
                {
                    "id": m["id"],
                    "title": m["title"],
                    "total_steps": m["total_steps"],
                    "completed_steps": m["completed_steps"],
                    "progress_percentage": m["progress_percentage"],
                }
                for m in curriculum
            ],
            "step_submissions": InternStepSubmissionSerializer(step_subs, many=True).data,
            "task_submissions": InternTaskSubmissionSerializer(task_subs, many=True).data,
            "transactions": InternPointsTransactionSerializer(txs, many=True).data,
        },
        status=status.HTTP_200_OK,
    )


@api_view(["GET", "POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_modules_list_create(request):
    if request.method == "GET":
        modules = InternModule.objects.prefetch_related("chapters__steps").order_by("order_index", "title")
        return Response({"modules": InternModuleAdminSerializer(modules, many=True).data}, status=status.HTTP_200_OK)

    title = (request.data.get("title") or "").strip()
    if not title:
        return Response({"error": "Module title is required."}, status=status.HTTP_400_BAD_REQUEST)

    module = InternModule.objects.create(
        title=title,
        slug=_unique_slug(InternModule, title),
        description=(request.data.get("description") or "").strip(),
        track=(request.data.get("track") or "Full-Stack Engineering").strip(),
        order_index=int(request.data.get("order_index") or (InternModule.objects.count() + 1)),
        estimated_hours=int(request.data.get("estimated_hours") or 4),
        is_published=bool(request.data.get("is_published", True)),
        created_by=request.intern_profile,
    )
    return Response(InternModuleAdminSerializer(module).data, status=status.HTTP_201_CREATED)


@api_view(["PATCH", "DELETE"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_module_detail(request, module_id):
    module = get_object_or_404(InternModule, id=module_id)
    if request.method == "DELETE":
        module.delete()
        return Response({"deleted": True}, status=status.HTTP_200_OK)

    serializer = InternModuleAdminSerializer(module, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(["POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
@transaction.atomic
def admin_modules_reorder(request):
    """
    Bulk updates subject/module sequence (order_index) and optional visibility (is_published).
    Accepts either `ordered_ids: [uuid, ...]` or `items: [{id, order_index, is_published?}, ...]`.
    """
    ordered_ids = request.data.get("ordered_ids")
    items = request.data.get("items")
    updated = 0

    if isinstance(ordered_ids, list) and ordered_ids:
        for idx, mod_id in enumerate(ordered_ids, start=1):
            updated += InternModule.objects.filter(id=mod_id).update(order_index=idx)
    elif isinstance(items, list) and items:
        for idx, item in enumerate(items, start=1):
            mod_id = item.get("id")
            if not mod_id:
                continue
            fields = {"order_index": int(item.get("order_index", idx))}
            if "is_published" in item:
                fields["is_published"] = bool(item["is_published"])
            updated += InternModule.objects.filter(id=mod_id).update(**fields)
    else:
        return Response(
            {"error": "Provide 'ordered_ids' or 'items' list."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    return Response({"updated": updated}, status=status.HTTP_200_OK)


@api_view(["POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
@transaction.atomic
def admin_modules_bulk_visibility(request):
    """Show or hide multiple subjects/modules at once (by module_ids or track)."""
    if "is_published" not in request.data:
        return Response(
            {"error": "'is_published' boolean is required."},
            status=status.HTTP_400_BAD_REQUEST,
        )
    is_published = bool(request.data["is_published"])
    module_ids = request.data.get("module_ids")
    track = (request.data.get("track") or "").strip()

    qs = InternModule.objects.all()
    if isinstance(module_ids, list) and module_ids:
        qs = qs.filter(id__in=module_ids)
    elif track:
        qs = qs.filter(track__iexact=track)

    updated = qs.update(is_published=is_published)
    return Response({"updated": updated, "is_published": is_published}, status=status.HTTP_200_OK)


@api_view(["POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
@transaction.atomic
def admin_chapters_reorder(request):
    """Bulk updates chapter sequence (order_index) within a subject/module."""
    ordered_ids = request.data.get("ordered_ids")
    if not isinstance(ordered_ids, list) or not ordered_ids:
        return Response({"error": "Provide 'ordered_ids' list."}, status=status.HTTP_400_BAD_REQUEST)
    updated = 0
    for idx, ch_id in enumerate(ordered_ids, start=1):
        updated += InternChapter.objects.filter(id=ch_id).update(order_index=idx)
    return Response({"updated": updated}, status=status.HTTP_200_OK)


@api_view(["POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
@transaction.atomic
def admin_steps_reorder(request):
    """Bulk updates step sequence (order_index) within a chapter."""
    ordered_ids = request.data.get("ordered_ids")
    if not isinstance(ordered_ids, list) or not ordered_ids:
        return Response({"error": "Provide 'ordered_ids' list."}, status=status.HTTP_400_BAD_REQUEST)
    updated = 0
    for idx, st_id in enumerate(ordered_ids, start=1):
        updated += InternStep.objects.filter(id=st_id).update(order_index=idx)
    return Response({"updated": updated}, status=status.HTTP_200_OK)


@api_view(["POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
@parser_classes([MultiPartParser, FormParser])
def admin_upload_learning_media(request):
    uploaded = request.FILES.get("file")
    if not uploaded:
        return Response({"error": "No image file provided."}, status=status.HTTP_400_BAD_REQUEST)
    try:
        asset, served_url = store_intern_screenshot(uploaded, request.intern_profile)
    except ValueError as exc:
        return Response({"error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
    return Response(
        {"id": str(asset.id), "url": served_url, "filename": asset.filename},
        status=status.HTTP_201_CREATED,
    )


@api_view(["POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_chapters_create(request):
    module = get_object_or_404(InternModule, id=request.data.get("module"))
    title = (request.data.get("title") or "").strip()
    if not title:
        return Response({"error": "Chapter title is required."}, status=status.HTTP_400_BAD_REQUEST)

    chapter = InternChapter.objects.create(
        module=module,
        title=title,
        slug=_unique_slug(InternChapter, title, {"module": module}),
        summary=(request.data.get("summary") or "").strip(),
        order_index=int(request.data.get("order_index") or (module.chapters.count() + 1)),
        is_published=bool(request.data.get("is_published", True)),
    )
    return Response(InternChapterAdminSerializer(chapter).data, status=status.HTTP_201_CREATED)


@api_view(["PATCH", "DELETE"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_chapter_detail(request, chapter_id):
    chapter = get_object_or_404(InternChapter, id=chapter_id)
    if request.method == "DELETE":
        chapter.delete()
        return Response({"deleted": True}, status=status.HTTP_200_OK)

    serializer = InternChapterAdminSerializer(chapter, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(["POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_steps_create(request):
    chapter = get_object_or_404(InternChapter, id=request.data.get("chapter"))
    data = request.data.copy()
    if "order_index" not in data or not data["order_index"]:
        data["order_index"] = chapter.steps.count() + 1

    serializer = InternStepAdminSerializer(data=data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(["PATCH", "DELETE"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_step_detail(request, step_id):
    step = get_object_or_404(InternStep, id=step_id)
    if request.method == "DELETE":
        step.delete()
        return Response({"deleted": True}, status=status.HTTP_200_OK)

    serializer = InternStepAdminSerializer(step, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(["GET", "POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_tasks_list_create(request):
    if request.method == "GET":
        tasks = InternDailyTask.objects.prefetch_related("assigned_interns").order_by("-created_at")
        return Response({"tasks": InternDailyTaskSerializer(tasks, many=True).data}, status=status.HTTP_200_OK)

    serializer = InternDailyTaskSerializer(data=request.data)
    if serializer.is_valid():
        task = serializer.save(created_by=request.intern_profile)
        return Response(InternDailyTaskSerializer(task).data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(["PATCH", "DELETE"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_task_detail(request, task_id):
    task = get_object_or_404(InternDailyTask, id=task_id)
    if request.method == "DELETE":
        task.delete()
        return Response({"deleted": True}, status=status.HTTP_200_OK)

    serializer = InternDailyTaskSerializer(task, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(["GET"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_submissions_list(request):
    filter_status = (request.GET.get("status") or "pending").strip().lower()
    step_qs = InternStepSubmission.objects.select_related(
        "intern", "intern__user", "step__chapter__module", "reviewed_by"
    ).order_by("-submitted_at")
    task_qs = InternTaskSubmission.objects.select_related(
        "intern", "intern__user", "task", "reviewed_by"
    ).order_by("-submitted_at")

    if filter_status in ("pending", "approved", "rejected"):
        step_qs = step_qs.filter(status=filter_status)
        task_qs = task_qs.filter(status=filter_status)

    return Response(
        {
            "step_submissions": InternStepSubmissionSerializer(step_qs[:100], many=True).data,
            "task_submissions": InternTaskSubmissionSerializer(task_qs[:100], many=True).data,
        },
        status=status.HTTP_200_OK,
    )


@api_view(["POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
@transaction.atomic
def admin_review_step_submission(request, submission_id):
    submission = get_object_or_404(
        InternStepSubmission.objects.select_related("intern", "step"),
        id=submission_id,
    )
    action = (request.data.get("action") or "").strip().lower()
    feedback = (request.data.get("admin_feedback") or "").strip()

    if action not in ("approve", "reject"):
        return Response({"error": "action must be 'approve' or 'reject'."}, status=status.HTTP_400_BAD_REQUEST)

    if submission.status == "approved":
        return Response({"error": "Submission is already approved."}, status=status.HTTP_400_BAD_REQUEST)

    if action == "reject":
        if not feedback:
            return Response({"error": "Please provide feedback when rejecting a submission."}, status=status.HTTP_400_BAD_REQUEST)
        submission.status = "rejected"
        submission.admin_feedback = feedback
        submission.reviewed_by = request.intern_profile
        submission.reviewed_at = timezone.now()
        submission.save(update_fields=["status", "admin_feedback", "reviewed_by", "reviewed_at"])
        return Response(InternStepSubmissionSerializer(submission).data, status=status.HTTP_200_OK)

    # Approve submission
    raw_points = request.data.get("points_awarded")
    points = int(raw_points) if raw_points not in (None, "") else int(submission.step.points_reward)
    if points < 0:
        points = 0

    already_rewarded = InternStepSubmission.objects.filter(
        intern=submission.intern,
        step=submission.step,
        status="approved",
    ).exclude(id=submission.id).exists()

    awarded = 0 if already_rewarded else points
    submission.status = "approved"
    submission.admin_feedback = feedback or "Approved. Next step is now unlocked."
    submission.points_awarded = awarded
    submission.reviewed_by = request.intern_profile
    submission.reviewed_at = timezone.now()
    submission.save(update_fields=["status", "admin_feedback", "points_awarded", "reviewed_by", "reviewed_at"])

    if awarded > 0:
        record_points_transaction(
            intern=submission.intern,
            amount=awarded,
            reason=f"Step Approved: {submission.step.title}",
            source_type="step_approval",
            reference_id=str(submission.id),
            awarded_by=request.intern_profile,
        )

    return Response(InternStepSubmissionSerializer(submission).data, status=status.HTTP_200_OK)


@api_view(["POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
@transaction.atomic
def admin_review_task_submission(request, submission_id):
    submission = get_object_or_404(
        InternTaskSubmission.objects.select_related("intern", "task"),
        id=submission_id,
    )
    action = (request.data.get("action") or "").strip().lower()
    feedback = (request.data.get("admin_feedback") or "").strip()

    if action not in ("approve", "reject"):
        return Response({"error": "action must be 'approve' or 'reject'."}, status=status.HTTP_400_BAD_REQUEST)

    if submission.status == "approved":
        return Response({"error": "Submission is already approved."}, status=status.HTTP_400_BAD_REQUEST)

    if action == "reject":
        if not feedback:
            return Response({"error": "Please provide feedback when rejecting a task submission."}, status=status.HTTP_400_BAD_REQUEST)
        submission.status = "rejected"
        submission.admin_feedback = feedback
        submission.reviewed_by = request.intern_profile
        submission.reviewed_at = timezone.now()
        submission.save(update_fields=["status", "admin_feedback", "reviewed_by", "reviewed_at"])
        return Response(InternTaskSubmissionSerializer(submission).data, status=status.HTTP_200_OK)

    raw_points = request.data.get("points_awarded")
    points = int(raw_points) if raw_points not in (None, "") else int(submission.task.points_reward)
    if points < 0:
        points = 0

    already_rewarded = InternTaskSubmission.objects.filter(
        intern=submission.intern,
        task=submission.task,
        status="approved",
    ).exclude(id=submission.id).exists()

    awarded = 0 if already_rewarded else points
    submission.status = "approved"
    submission.admin_feedback = feedback or "Daily task verified and approved."
    submission.points_awarded = awarded
    submission.reviewed_by = request.intern_profile
    submission.reviewed_at = timezone.now()
    submission.save(update_fields=["status", "admin_feedback", "points_awarded", "reviewed_by", "reviewed_at"])

    if awarded > 0:
        record_points_transaction(
            intern=submission.intern,
            amount=awarded,
            reason=f"Daily Task Approved: {submission.task.title}",
            source_type="task_approval",
            reference_id=str(submission.id),
            awarded_by=request.intern_profile,
        )

    return Response(InternTaskSubmissionSerializer(submission).data, status=status.HTTP_200_OK)


@api_view(["GET", "POST"])
@authentication_classes([InternshipJWTAuthentication])
@permission_classes([IsInternAdmin])
def admin_points_manage(request):
    if request.method == "GET":
        period = (request.GET.get("period") or "overall").strip().lower()
        if period not in ("overall", "weekly", "monthly"):
            period = "overall"
        transactions = InternPointsTransaction.objects.select_related("intern", "intern__user", "awarded_by")[:60]
        return Response(
            {
                "period": period,
                "leaderboard": compute_leaderboard(period=period),
                "transactions": InternPointsTransactionSerializer(transactions, many=True).data,
            },
            status=status.HTTP_200_OK,
        )

    intern = get_object_or_404(InternProfile, id=request.data.get("intern_id"), role="student")
    try:
        amount = int(request.data.get("amount"))
    except (TypeError, ValueError):
        return Response({"error": "Valid non-zero integer amount is required."}, status=status.HTTP_400_BAD_REQUEST)

    reason = (request.data.get("reason") or "").strip()
    if amount == 0 or not reason:
        return Response({"error": "Non-zero amount and reason are required."}, status=status.HTTP_400_BAD_REQUEST)

    tx = record_points_transaction(
        intern=intern,
        amount=amount,
        reason=reason,
        source_type="manual_adjustment",
        awarded_by=request.intern_profile,
    )
    return Response(
        {
            "transaction": InternPointsTransactionSerializer(tx).data,
            "new_total_points": intern.total_points,
        },
        status=status.HTTP_201_CREATED,
    )
