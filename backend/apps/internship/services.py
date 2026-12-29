import os
import uuid
from datetime import timedelta

import requests
from django.conf import settings
from django.db import transaction
from django.db.models import Count, Q, Sum
from django.db.models.functions import Coalesce
from django.utils import timezone

from apps.internship.models import (
    DailyScheduleDay,
    InternChapterAssessmentAttempt,
    InternMediaAsset,
    InternModule,
    InternPointsTransaction,
    InternProfile,
    InternStepSubmission,
)


def recalculate_intern_points(intern: InternProfile) -> int:
    """Recomputes and stores total_points directly from the immutable transaction ledger."""
    agg = InternPointsTransaction.objects.filter(intern=intern).aggregate(
        total=Coalesce(Sum("amount"), 0)
    )
    total = int(agg["total"] or 0)
    if intern.total_points != total:
        intern.total_points = total
        intern.save(update_fields=["total_points", "updated_at"])
    return total


@transaction.atomic
def record_points_transaction(
    intern: InternProfile,
    amount: int,
    reason: str,
    source_type: str = "manual_adjustment",
    reference_id: str = "",
    awarded_by: InternProfile | None = None,
) -> InternPointsTransaction:
    """Creates a points ledger entry and updates the intern's total_points atomically."""
    tx = InternPointsTransaction.objects.create(
        intern=intern,
        amount=amount,
        reason=reason[:255],
        source_type=source_type,
        reference_id=reference_id[:64],
        awarded_by=awarded_by,
    )
    recalculate_intern_points(intern)
    return tx


def compute_leaderboard(period: str = "overall") -> list[dict]:
    """
    Computes live rankings for active intern students across overall, weekly, or monthly windows.
    """
    now = timezone.now()
    students = list(
        InternProfile.objects.select_related("user")
        .filter(role="student", is_active=True)
        .order_by("created_at")
    )

    tx_qs = InternPointsTransaction.objects.filter(intern__role="student", intern__is_active=True)
    if period == "weekly":
        tx_qs = tx_qs.filter(created_at__gte=now - timedelta(days=7))
    elif period == "monthly":
        tx_qs = tx_qs.filter(created_at__gte=now - timedelta(days=30))

    period_totals = {
        row["intern_id"]: int(row["period_points"] or 0)
        for row in tx_qs.values("intern_id").annotate(period_points=Coalesce(Sum("amount"), 0))
    }

    approved_steps_map = {
        row["intern_id"]: row["cnt"]
        for row in InternStepSubmission.objects.filter(status="approved")
        .values("intern_id")
        .annotate(cnt=Count("step_id", distinct=True))
    }

    entries = []
    for st in students:
        pts = st.total_points if period == "overall" else period_totals.get(st.id, 0)
        entries.append(
            {
                "intern_id": str(st.id),
                "username": st.user.username,
                "full_name": st.full_name,
                "track": st.track,
                "batch": st.batch,
                "points": int(pts),
                "overall_points": int(st.total_points),
                "approved_steps": int(approved_steps_map.get(st.id, 0)),
                "_created_at": st.created_at,
            }
        )

    entries.sort(key=lambda item: (-item["points"], -item["approved_steps"], item["_created_at"]))

    for idx, item in enumerate(entries, start=1):
        item["rank"] = idx
        item.pop("_created_at", None)

    return entries


def get_student_rank(intern: InternProfile, period: str = "overall") -> tuple[int | None, int]:
    board = compute_leaderboard(period=period)
    total = len(board)
    for row in board:
        if row["intern_id"] == str(intern.id):
            return row["rank"], total
    return None, total


def build_student_curriculum(intern: InternProfile) -> list[dict]:
    """
    Returns published modules -> chapters -> steps with per-step lock state and submission status.
    Sequential unlock rule: Step 1 of each module is unlocked; Step k unlocks only after Step k-1 is approved.
    """
    modules = (
        InternModule.objects.filter(is_published=True)
        .prefetch_related("chapters__steps")
        .order_by("order_index", "title")
    )

    submissions = (
        InternStepSubmission.objects.filter(intern=intern)
        .select_related("reviewed_by")
        .order_by("-submitted_at")
    )
    assessments_by_chapter = {
        str(att.chapter_id): {
            "quiz_score": att.quiz_score,
            "quiz_total": att.quiz_total,
            "quiz_answers": att.quiz_answers,
            "passed_challenges": att.passed_challenges,
            "completed_at": att.completed_at.isoformat() if att.completed_at else None,
        }
        for att in InternChapterAssessmentAttempt.objects.filter(intern=intern)
    }

    sched_by_subject: dict = {}
    sched_by_chapter: dict = {}
    sched_rows = (
        DailyScheduleDay.objects.filter(intern=intern, is_active=True)
        .prefetch_related("syllabus_chapters")
        .order_by("day_number")
    )
    for d in sched_rows:
        slot = {
            "day_number": d.day_number,
            "scheduled_date": d.scheduled_date.isoformat() if d.scheduled_date else None,
            "start_time": d.start_time,
            "end_time": d.end_time,
            "learning_duration_minutes": d.learning_duration_minutes,
            "timing_note": d.timing_note,
        }
        if d.syllabus_subject_id:
            sched_by_subject.setdefault(str(d.syllabus_subject_id), []).append(slot)
        if d.linked_practice_chapter_id:
            sched_by_chapter.setdefault(str(d.linked_practice_chapter_id), []).append(slot)
        for ch_obj in d.syllabus_chapters.all():
            ch_id = str(ch_obj.id)
            if slot not in sched_by_chapter.get(ch_id, []):
                sched_by_chapter.setdefault(ch_id, []).append(slot)
            mod_id = str(ch_obj.module_id)
            if slot not in sched_by_subject.get(mod_id, []):
                sched_by_subject.setdefault(mod_id, []).append(slot)

    latest_by_step: dict = {}
    approved_step_ids: set = set()
    history_by_step: dict = {}

    for sub in submissions:
        sid = str(sub.step_id)
        if sid not in latest_by_step:
            latest_by_step[sid] = sub
        if sub.status == "approved":
            approved_step_ids.add(sid)
        history_by_step.setdefault(sid, []).append(
            {
                "id": str(sub.id),
                "screenshot_url": sub.screenshot_url,
                "description": sub.description,
                "status": sub.status,
                "admin_feedback": sub.admin_feedback,
                "points_awarded": sub.points_awarded,
                "submitted_at": sub.submitted_at.isoformat(),
                "reviewed_at": sub.reviewed_at.isoformat() if sub.reviewed_at else None,
                "reviewed_by_name": sub.reviewed_by.full_name if sub.reviewed_by else None,
            }
        )

    result = []
    for mod in modules:
        chapters_out = []
        previous_step_approved = True  # First step in module is always unlocked
        mod_total_steps = 0
        mod_approved_steps = 0

        chapters = sorted(
            [ch for ch in mod.chapters.all() if ch.is_published],
            key=lambda c: (c.order_index, c.title),
        )

        for ch in chapters:
            steps_out = []
            steps = sorted(
                [st for st in ch.steps.all() if st.is_published],
                key=lambda s: (s.order_index, s.title),
            )
            ch_approved = 0

            for st in steps:
                sid = str(st.id)
                mod_total_steps += 1
                is_approved = sid in approved_step_ids
                if is_approved:
                    mod_approved_steps += 1
                    ch_approved += 1

                latest = latest_by_step.get(sid)
                is_unlocked = bool(ch.unlock_steps) or previous_step_approved or is_approved or latest is not None

                if is_approved:
                    step_status = "approved"
                elif latest is not None:
                    step_status = latest.status
                elif is_unlocked:
                    step_status = "unlocked"
                else:
                    step_status = "locked"

                steps_out.append(
                    {
                        "id": sid,
                        "chapter_id": str(ch.id),
                        "title": st.title,
                        "order_index": st.order_index,
                        "points_reward": st.points_reward,
                        "learning_objective": st.learning_objective,
                        "practical_instructions": st.practical_instructions,
                        "step_by_step_guide": st.step_by_step_guide,
                        "code_snippets": st.code_snippets,
                        "ide_instructions": st.ide_instructions,
                        "expected_output": st.expected_output,
                        "common_errors": st.common_errors,
                        "lesson_data": st.lesson_data or {},
                        "is_unlocked": is_unlocked,
                        "is_completed": is_approved,
                        "status": step_status,
                        "latest_submission": history_by_step.get(sid, [None])[0],
                        "submission_history": history_by_step.get(sid, []),
                    }
                )

                # Next step unlocks only if this step has an approved submission
                previous_step_approved = is_approved

            chapters_out.append(
                {
                    "id": str(ch.id),
                    "title": ch.title,
                    "slug": ch.slug,
                    "summary": ch.summary,
                    "order_index": ch.order_index,
                    "unlock_steps": bool(ch.unlock_steps),
                    "total_steps": len(steps_out),
                    "completed_steps": ch_approved,
                    "scheduled_days": sched_by_chapter.get(str(ch.id), []),
                    "assessment_data": ch.assessment_data or {},
                    "assessment_attempt": assessments_by_chapter.get(str(ch.id)),
                    "steps": steps_out,
                }
            )

        progress_pct = round((mod_approved_steps / mod_total_steps) * 100) if mod_total_steps > 0 else 0
        result.append(
            {
                "id": str(mod.id),
                "title": mod.title,
                "slug": mod.slug,
                "description": mod.description,
                "track": mod.track,
                "order_index": mod.order_index,
                "estimated_hours": mod.estimated_hours,
                "total_steps": mod_total_steps,
                "completed_steps": mod_approved_steps,
                "progress_percentage": progress_pct,
                "scheduled_days": sched_by_subject.get(str(mod.id), []),
                "chapters": chapters_out,
            }
        )

    return result


def store_intern_screenshot(uploaded_file, uploader: InternProfile) -> tuple[InternMediaAsset, str]:
    """
    Validates and saves a screenshot file.
    Attempts Supabase Storage if configured, and always persists a DB-backed InternMediaAsset
    so images survive ephemeral container restarts on Render.
    """
    allowed_exts = {".png", ".jpg", ".jpeg", ".webp"}
    ext = os.path.splitext(uploaded_file.name)[1].lower()
    if ext not in allowed_exts:
        raise ValueError(f"Unsupported image format '{ext}'. Allowed: png, jpg, jpeg, webp.")

    max_bytes = 5 * 1024 * 1024
    if uploaded_file.size > max_bytes:
        raise ValueError("Screenshot file must be 5 MB or smaller.")

    file_bytes = uploaded_file.read()
    safe_name = f"{uuid.uuid4().hex}{ext}"
    content_type = uploaded_file.content_type or "image/png"

    external_url = ""
    supabase_url = os.environ.get("SUPABASE_URL", "").rstrip("/")
    supabase_key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "")
    bucket = os.environ.get("SUPABASE_STORAGE_BUCKET", "notes-media")

    if supabase_url and supabase_key:
        try:
            storage_path = f"intern-submissions/{safe_name}"
            upload_endpoint = f"{supabase_url}/storage/v1/object/{bucket}/{storage_path}"
            resp = requests.post(
                upload_endpoint,
                headers={
                    "Authorization": f"Bearer {supabase_key}",
                    "apikey": supabase_key,
                    "Content-Type": content_type,
                    "x-upsert": "true",
                },
                data=file_bytes,
                timeout=15,
            )
            if resp.status_code in (200, 201):
                external_url = f"{supabase_url}/storage/v1/object/public/{bucket}/{storage_path}"
        except Exception:
            external_url = ""

    # Local media write (best-effort)
    try:
        media_dir = os.path.join(settings.MEDIA_ROOT, "intern_submissions")
        os.makedirs(media_dir, exist_ok=True)
        with open(os.path.join(media_dir, safe_name), "wb") as f:
            f.write(file_bytes)
    except Exception:
        pass

    asset = InternMediaAsset.objects.create(
        uploaded_by=uploader,
        filename=safe_name,
        content_type=content_type,
        size_bytes=len(file_bytes),
        file_data=None if external_url else file_bytes,
        external_url=external_url,
    )

    served_url = external_url or f"/api/intern/proxy/media/{asset.id}"
    return asset, served_url
