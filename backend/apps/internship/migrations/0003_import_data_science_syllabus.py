import uuid
from django.db import migrations


def import_ds_syllabus_migration(apps, schema_editor):
    InternProfile = apps.get_model("internship", "InternProfile")
    InternModule = apps.get_model("internship", "InternModule")
    InternChapter = apps.get_model("internship", "InternChapter")
    InternStep = apps.get_model("internship", "InternStep")

    from apps.internship.syllabus_data_science import get_data_science_curriculum_payload

    admin_profile = InternProfile.objects.filter(role="admin").first()

    starter = InternModule.objects.filter(
        slug="modern-backend-api-engineering", order_index=1
    ).first()
    if starter:
        starter.order_index = 16
        starter.save(update_fields=["order_index"])

    payload = get_data_science_curriculum_payload()
    for subj_data in payload:
        mod, _ = InternModule.objects.get_or_create(
            slug=subj_data["slug"],
            defaults={
                "id": uuid.uuid4(),
                "title": subj_data["title"],
                "description": subj_data["description"],
                "track": subj_data["track"],
                "order_index": subj_data["order_index"],
                "estimated_hours": subj_data["estimated_hours"],
                "is_published": True,
                "created_by": admin_profile,
            },
        )
        for ch_data in subj_data["chapters"]:
            ch, _ = InternChapter.objects.get_or_create(
                module=mod,
                slug=ch_data["slug"],
                defaults={
                    "id": uuid.uuid4(),
                    "title": ch_data["title"],
                    "summary": ch_data["summary"],
                    "order_index": ch_data["order_index"],
                    "is_published": True,
                },
            )
            existing_titles = set(
                InternStep.objects.filter(chapter=ch).values_list("title", flat=True)
            )
            new_steps = []
            for st_data in ch_data["steps"]:
                if st_data["title"] not in existing_titles:
                    new_steps.append(
                        InternStep(
                            id=uuid.uuid4(),
                            chapter=ch,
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
                            is_published=True,
                        )
                    )
            if new_steps:
                InternStep.objects.bulk_create(new_steps)


def reverse_noop(apps, schema_editor):
    pass


class Migration(migrations.Migration):

    dependencies = [
        ("internship", "0002_seed_initial_admin_and_curriculum"),
    ]

    operations = [
        migrations.RunPython(import_ds_syllabus_migration, reverse_noop),
    ]
