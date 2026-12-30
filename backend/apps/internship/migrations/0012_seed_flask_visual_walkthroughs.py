import uuid
from django.db import migrations


def refresh_flask_walkthroughs(apps, schema_editor):
    InternProfile = apps.get_model("internship", "InternProfile")
    InternModule = apps.get_model("internship", "InternModule")
    InternChapter = apps.get_model("internship", "InternChapter")
    InternStep = apps.get_model("internship", "InternStep")

    from apps.internship.flask_subject_content import (
        FLASK_INTERVIEW_ASSESSMENT,
        FLASK_SECTIONS,
        FLASK_SUBJECT_METADATA,
    )

    admin_profile = InternProfile.objects.filter(role="admin").first()
    flask_subject, _ = InternModule.objects.get_or_create(
        slug=FLASK_SUBJECT_METADATA["slug"],
        defaults={
            "id": uuid.uuid4(),
            "title": FLASK_SUBJECT_METADATA["title"],
            "description": FLASK_SUBJECT_METADATA["description"],
            "track": FLASK_SUBJECT_METADATA["track"],
            "order_index": FLASK_SUBJECT_METADATA["order_index"],
            "estimated_hours": FLASK_SUBJECT_METADATA["estimated_hours"],
            "is_published": True,
            "created_by": admin_profile,
        },
    )

    for sec in FLASK_SECTIONS:
        is_final_section = sec["order_index"] == len(FLASK_SECTIONS)
        chapter, _ = InternChapter.objects.update_or_create(
            module=flask_subject,
            slug=sec["slug"],
            defaults={
                "title": sec["title"],
                "summary": sec["summary"],
                "order_index": sec["order_index"],
                "is_published": True,
                "unlock_steps": True,
                "assessment_data": FLASK_INTERVIEW_ASSESSMENT if is_final_section else {},
            },
        )
        st_data = sec["step"]
        existing_step = InternStep.objects.filter(
            chapter=chapter, title=st_data["title"]
        ).first()
        if existing_step:
            prev_shots = (existing_step.lesson_data or {}).get("screenshots", [])
            lesson_data = dict(st_data.get("lesson_data", {}))
            if prev_shots:
                lesson_data["screenshots"] = prev_shots
            existing_step.lesson_data = lesson_data
            existing_step.save(update_fields=["lesson_data", "updated_at"])
        else:
            InternStep.objects.create(
                id=uuid.uuid4(),
                chapter=chapter,
                title=st_data["title"],
                order_index=st_data["order_index"],
                points_reward=st_data["points_reward"],
                learning_objective=st_data["learning_objective"],
                practical_instructions=st_data["practical_instructions"],
                step_by_step_guide=st_data["step_by_step_guide"],
                code_snippets=st_data["code_snippets"],
                ide_instructions=st_data["ide_instructions"],
                expected_output=st_data["expected_output"],
                common_errors=st_data["common_errors"],
                lesson_data=st_data.get("lesson_data", {}),
                is_published=True,
            )


def noop_reverse(apps, schema_editor):
    pass


class Migration(migrations.Migration):

    dependencies = [
        ("internship", "0011_seed_flask_backend_subject"),
    ]

    operations = [
        migrations.RunPython(refresh_flask_walkthroughs, noop_reverse),
    ]
