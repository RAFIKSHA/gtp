from django.db import migrations
from apps.questions.importers.gate_2021_ds import import_gate_2021_cse_ds_pyqs


def forwards(apps, schema_editor):
    import_gate_2021_cse_ds_pyqs(apps_registry=apps, only_if_subject_exists=True)


class Migration(migrations.Migration):
    dependencies = [
        ("questions", "0005_import_gate_2023_cs_ds_pyqs"),
    ]

    operations = [
        migrations.RunPython(forwards, migrations.RunPython.noop),
    ]
