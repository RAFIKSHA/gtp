import uuid
from django.db import migrations


def seed_excel_subject(apps, schema_editor):
    InternProfile = apps.get_model("internship", "InternProfile")
    InternModule = apps.get_model("internship", "InternModule")
    InternChapter = apps.get_model("internship", "InternChapter")
    InternStep = apps.get_model("internship", "InternStep")
    TechnologyStack = apps.get_model("internship", "TechnologyStack")

    from apps.internship.excel_subject_content import (
        EXCEL_CAPSTONE_ASSESSMENT,
        EXCEL_SECTIONS,
        EXCEL_SUBJECT_METADATA,
    )

    admin_profile = InternProfile.objects.filter(role="admin").first()

    TechnologyStack.objects.get_or_create(
        slug="excel-data-analytics",
        defaults={
            "id": uuid.uuid4(),
            "name": "Excel (Data Analytics)",
            "description": "7-Day Practical Microsoft Excel & Power Query program for Data Analysts.",
            "icon": "layers",
            "order_index": 2,
            "is_active": True,
            "created_by": admin_profile,
        },
    )

    excel_subject, created = InternModule.objects.get_or_create(
        slug=EXCEL_SUBJECT_METADATA["slug"],
        defaults={
            "id": uuid.uuid4(),
            "title": EXCEL_SUBJECT_METADATA["title"],
            "description": EXCEL_SUBJECT_METADATA["description"],
            "track": EXCEL_SUBJECT_METADATA["track"],
            "order_index": EXCEL_SUBJECT_METADATA["order_index"],
            "estimated_hours": EXCEL_SUBJECT_METADATA["estimated_hours"],
            "is_published": True,
            "created_by": admin_profile,
        },
    )
    if not created:
        excel_subject.title = EXCEL_SUBJECT_METADATA["title"]
        excel_subject.description = EXCEL_SUBJECT_METADATA["description"]
        excel_subject.track = EXCEL_SUBJECT_METADATA["track"]
        excel_subject.estimated_hours = EXCEL_SUBJECT_METADATA["estimated_hours"]
        excel_subject.is_published = True
        excel_subject.save(
            update_fields=["title", "description", "track", "estimated_hours", "is_published"]
        )

    for sec in EXCEL_SECTIONS:
        is_final = sec["order_index"] == len(EXCEL_SECTIONS)
        chapter, _ = InternChapter.objects.update_or_create(
            module=excel_subject,
            slug=sec["slug"],
            defaults={
                "title": sec["title"],
                "summary": sec["summary"],
                "order_index": sec["order_index"],
                "is_published": True,
                "unlock_steps": True,
                "assessment_data": EXCEL_CAPSTONE_ASSESSMENT if is_final else {},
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


def unseed_excel_subject(apps, schema_editor):
    InternModule = apps.get_model("internship", "InternModule")
    InternModule.objects.filter(slug="excel-data-analytics-mastery").delete()


class Migration(migrations.Migration):

    dependencies = [
        ("internship", "0013_seed_flask_stack_and_projects"),
    ]

    operations = [
        migrations.RunPython(seed_excel_subject, unseed_excel_subject),
    ]
