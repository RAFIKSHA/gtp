import uuid
from django.db import migrations


def seed_rich_numpy_module_01(apps, schema_editor):
    InternModule = apps.get_model("internship", "InternModule")
    InternChapter = apps.get_model("internship", "InternChapter")
    InternStep = apps.get_model("internship", "InternStep")

    from apps.internship.numpy_module_01_content import (
        NUMPY_MODULE_01_ASSESSMENT,
        NUMPY_MODULE_01_STEPS,
    )

    numpy_subject = InternModule.objects.filter(slug="subject-03-numpy").first()
    if not numpy_subject:
        return

    chapter = InternChapter.objects.filter(
        module=numpy_subject, slug="module-01-introduction-to-numpy"
    ).first()
    if not chapter:
        return

    chapter.summary = (
        "Understand what NumPy is, why it outperforms plain lists for numerical workloads, "
        "how to install and import it, and how 1D/2D/3D ndarray structures work."
    )
    chapter.assessment_data = NUMPY_MODULE_01_ASSESSMENT
    chapter.save(update_fields=["summary", "assessment_data"])

    # Soft-hide legacy 7th step ('Array Attributes') since attributes are integrated into Step 6: Understanding ndarray
    InternStep.objects.filter(chapter=chapter, title="Array Attributes").update(
        is_published=False
    )

    for st_data in NUMPY_MODULE_01_STEPS:
        existing = InternStep.objects.filter(
            chapter=chapter, title=st_data["title"]
        ).first()
        if existing:
            # Preserve any existing admin-uploaded screenshots while updating structured lesson content
            prev_screenshots = (existing.lesson_data or {}).get("screenshots", [])
            new_lesson_data = dict(st_data.get("lesson_data", {}))
            if prev_screenshots:
                new_lesson_data["screenshots"] = prev_screenshots

            existing.order_index = st_data["order_index"]
            existing.points_reward = st_data["points_reward"]
            existing.learning_objective = st_data["learning_objective"]
            existing.practical_instructions = st_data["practical_instructions"]
            existing.step_by_step_guide = st_data["step_by_step_guide"]
            existing.code_snippets = st_data["code_snippets"]
            existing.ide_instructions = st_data["ide_instructions"]
            existing.expected_output = st_data["expected_output"]
            existing.common_errors = st_data["common_errors"]
            existing.lesson_data = new_lesson_data
            existing.is_published = True
            existing.save()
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


def reverse_noop(apps, schema_editor):
    pass


class Migration(migrations.Migration):

    dependencies = [
        ("internship", "0004_internchapter_assessment_data_internstep_lesson_data_and_more"),
    ]

    operations = [
        migrations.RunPython(seed_rich_numpy_module_01, reverse_noop),
    ]
