from django.db import migrations
from apps.questions.importers.gate_2025_ds import import_gate_2025_cse_ds_pyqs


def forwards(apps, schema_editor):
    import_gate_2025_cse_ds_pyqs(apps_registry=apps, only_if_subject_exists=True)


class Migration(migrations.Migration):
    dependencies = [
        ("academics", "0005_topic_diagrams_topic_is_published_and_more"),
        ("questions", "0002_pyq_metadata_fields"),
    ]

    operations = [
        migrations.RunPython(forwards, migrations.RunPython.noop),
    ]
