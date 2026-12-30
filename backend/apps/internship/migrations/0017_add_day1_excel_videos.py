from django.db import migrations


def add_day1_excel_videos(apps, schema_editor):
    InternModule = apps.get_model("internship", "InternModule")
    InternChapter = apps.get_model("internship", "InternChapter")
    InternStep = apps.get_model("internship", "InternStep")

    from apps.internship.excel_subject_content import EXCEL_SECTIONS, EXCEL_SUBJECT_METADATA

    excel_subject = InternModule.objects.filter(
        slug=EXCEL_SUBJECT_METADATA["slug"]
    ).first()
    if not excel_subject:
        return

    day1_sec = EXCEL_SECTIONS[0]
    chapter = InternChapter.objects.filter(
        module=excel_subject, slug=day1_sec["slug"]
    ).first()
    if not chapter:
        return

    st_data = day1_sec["step"]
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
        ("internship", "0016_expand_excel_before_after_lessons"),
    ]

    operations = [
        migrations.RunPython(add_day1_excel_videos, noop_reverse),
    ]
