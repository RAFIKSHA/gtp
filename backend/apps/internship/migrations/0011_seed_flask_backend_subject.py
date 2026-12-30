import uuid
from django.db import migrations


def seed_flask_subject(apps, schema_editor):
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

    # Keep legacy starter demo safely ordered behind active syllabus
    InternModule.objects.filter(slug="modern-backend-api-engineering").update(
        order_index=99,
        is_published=False,
    )

    flask_subject, created = InternModule.objects.get_or_create(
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
    if not created:
        flask_subject.title = FLASK_SUBJECT_METADATA["title"]
        flask_subject.description = FLASK_SUBJECT_METADATA["description"]
        flask_subject.track = FLASK_SUBJECT_METADATA["track"]
        flask_subject.estimated_hours = FLASK_SUBJECT_METADATA["estimated_hours"]
        flask_subject.is_published = True
        flask_subject.save(
            update_fields=["title", "description", "track", "estimated_hours", "is_published"]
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

            existing_step.order_index = st_data["order_index"]
            existing_step.points_reward = st_data["points_reward"]
            existing_step.learning_objective = st_data["learning_objective"]
            existing_step.practical_instructions = st_data["practical_instructions"]
            existing_step.step_by_step_guide = st_data["step_by_step_guide"]
            existing_step.code_snippets = st_data["code_snippets"]
            existing_step.ide_instructions = st_data["ide_instructions"]
            existing_step.expected_output = st_data["expected_output"]
            existing_step.common_errors = st_data["common_errors"]
            existing_step.lesson_data = lesson_data
            existing_step.is_published = True
            existing_step.save()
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


def unseed_flask_subject(apps, schema_editor):
    InternModule = apps.get_model("internship", "InternModule")
    InternModule.objects.filter(slug="flask-python-backend-development").delete()


class Migration(migrations.Migration):

    dependencies = [
        ("internship", "0010_dailyscheduleday_syllabus_timing_and_clean_demo"),
    ]

    operations = [
        migrations.RunPython(seed_flask_subject, unseed_flask_subject),
    ]
