import uuid
from django.db import migrations


def upgrade_excel_teacher_walkthroughs(apps, schema_editor):
    InternProfile = apps.get_model("internship", "InternProfile")
    InternModule = apps.get_model("internship", "InternModule")
    InternChapter = apps.get_model("internship", "InternChapter")
    InternStep = apps.get_model("internship", "InternStep")

    from apps.internship.excel_subject_content import (
        EXCEL_CAPSTONE_ASSESSMENT,
        EXCEL_SECTIONS,
        EXCEL_SUBJECT_METADATA,
    )

    admin_profile = InternProfile.objects.filter(role="admin").first()
    excel_subject, _ = InternModule.objects.get_or_create(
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
            existing_step.lesson_data = lesson_data
            existing_step.save(update_fields=["lesson_data", "updated_at"])


def noop_reverse(apps, schema_editor):
    pass


class Migration(migrations.Migration):

    dependencies = [
        ("internship", "0014_seed_excel_data_analytics_subject"),
    ]

    operations = [
        migrations.RunPython(upgrade_excel_teacher_walkthroughs, noop_reverse),
    ]
