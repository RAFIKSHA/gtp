from django.db import migrations


def unlock_numpy_module_01(apps, schema_editor):
    InternChapter = apps.get_model("internship", "InternChapter")
    InternChapter.objects.filter(
        module__slug="subject-03-numpy",
        slug="module-01-introduction-to-numpy",
    ).update(unlock_steps=True, is_published=True)


def reverse_noop(apps, schema_editor):
    pass


class Migration(migrations.Migration):

    dependencies = [
        ("internship", "0006_internchapter_unlock_steps"),
    ]

    operations = [
        migrations.RunPython(unlock_numpy_module_01, reverse_noop),
    ]
