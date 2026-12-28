import os
import uuid

from django.conf import settings
from django.contrib.auth.hashers import make_password
from django.db import migrations


def seed_initial_internship_data(apps, schema_editor):
    app_label, model_name = settings.AUTH_USER_MODEL.split(".")
    User = apps.get_model(app_label, model_name)
    InternProfile = apps.get_model("internship", "InternProfile")
    InternModule = apps.get_model("internship", "InternModule")
    InternChapter = apps.get_model("internship", "InternChapter")
    InternStep = apps.get_model("internship", "InternStep")
    InternDailyTask = apps.get_model("internship", "InternDailyTask")

    admin_username = os.environ.get("INTERN_ADMIN_USERNAME", "intern_admin").strip()
    admin_email = os.environ.get("INTERN_ADMIN_EMAIL", "intern-admin@codexpetra.com").strip().lower()
    admin_password = os.environ.get("INTERN_ADMIN_PASSWORD", "CodexPetra@2026")

    admin_profile = InternProfile.objects.filter(role="admin").first()
    if not admin_profile:
        user = User.objects.filter(username=admin_username).first()
        if not user:
            user = User.objects.create(
                username=admin_username,
                email=admin_email,
                password=make_password(admin_password),
                first_name="Internship Admin",
                is_active=True,
                is_staff=True,
            )
        admin_profile = InternProfile.objects.create(
            id=uuid.uuid4(),
            user=user,
            role="admin",
            full_name="CodexPetra Internship Admin",
            email=admin_email,
            track="Program Administration",
            batch="Staff",
            is_active=True,
        )

    if InternModule.objects.count() == 0:
        from apps.internship.management.commands.seed_internship_portal import STARTER_MODULES

        for mod_data in STARTER_MODULES:
            mod = InternModule.objects.create(
                id=uuid.uuid4(),
                title=mod_data["title"],
                slug=mod_data["slug"],
                description=mod_data["description"],
                track=mod_data["track"],
                order_index=mod_data["order_index"],
                estimated_hours=mod_data["estimated_hours"],
                is_published=True,
                created_by=admin_profile,
            )
            for ch_data in mod_data["chapters"]:
                ch = InternChapter.objects.create(
                    id=uuid.uuid4(),
                    module=mod,
                    title=ch_data["title"],
                    slug=ch_data["slug"],
                    summary=ch_data["summary"],
                    order_index=ch_data["order_index"],
                    is_published=True,
                )
                for st_data in ch_data["steps"]:
                    InternStep.objects.create(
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

    if InternDailyTask.objects.count() == 0:
        InternDailyTask.objects.create(
            id=uuid.uuid4(),
            title="Daily Standup: Local Workspace & Git Verification",
            instructions=(
                "1. Open your project folder in VS Code or Antigravity.\n"
                "2. Run `git status` and `python --version` in the terminal.\n"
                "3. Take a clear screenshot showing both outputs and submit with a short progress note."
            ),
            points_reward=15,
            assign_to_all=True,
            created_by=admin_profile,
            is_active=True,
        )


def reverse_noop(apps, schema_editor):
    pass


class Migration(migrations.Migration):

    dependencies = [
        ("internship", "0001_initial"),
    ]

    operations = [
        migrations.RunPython(seed_initial_internship_data, reverse_noop),
    ]
