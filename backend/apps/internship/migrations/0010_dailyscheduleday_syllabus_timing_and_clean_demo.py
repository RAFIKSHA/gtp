import django.db.models.deletion
from django.db import migrations, models


def hide_legacy_demo_module(apps, schema_editor):
    InternModule = apps.get_model("internship", "InternModule")
    InternModule.objects.filter(slug="modern-backend-api-engineering").update(
        is_published=False,
        order_index=99,
    )


def restore_legacy_demo_module(apps, schema_editor):
    InternModule = apps.get_model("internship", "InternModule")
    InternModule.objects.filter(slug="modern-backend-api-engineering").update(
        is_published=True,
        order_index=16,
    )


class Migration(migrations.Migration):

    dependencies = [
        ("internship", "0009_internproject_difficulty_level_and_more"),
    ]

    operations = [
        migrations.AddField(
            model_name="dailyscheduleday",
            name="end_time",
            field=models.CharField(blank=True, default="", max_length=16),
        ),
        migrations.AddField(
            model_name="dailyscheduleday",
            name="learning_duration_minutes",
            field=models.PositiveIntegerField(default=120),
        ),
        migrations.AddField(
            model_name="dailyscheduleday",
            name="start_time",
            field=models.CharField(blank=True, default="", max_length=16),
        ),
        migrations.AddField(
            model_name="dailyscheduleday",
            name="syllabus_chapters",
            field=models.ManyToManyField(
                blank=True,
                related_name="scheduled_day_chapters",
                to="internship.internchapter",
            ),
        ),
        migrations.AddField(
            model_name="dailyscheduleday",
            name="syllabus_subject",
            field=models.ForeignKey(
                blank=True,
                null=True,
                on_delete=django.db.models.deletion.SET_NULL,
                related_name="scheduled_days",
                to="internship.internmodule",
            ),
        ),
        migrations.AddField(
            model_name="dailyscheduleday",
            name="timing_note",
            field=models.CharField(blank=True, default="", max_length=160),
        ),
        migrations.RunPython(hide_legacy_demo_module, restore_legacy_demo_module),
    ]
