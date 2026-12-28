"""
Seeds the initial Internship Portal administrator account and starter practical curriculum
if they do not already exist. Safe and idempotent across repeated runs.
"""

import os
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.db import transaction

from apps.internship.models import (
    InternChapter,
    InternDailyTask,
    InternModule,
    InternProfile,
    InternStep,
)

User = get_user_model()


STARTER_MODULES = [
    {
        "title": "Modern Backend API Engineering with Django & REST",
        "slug": "modern-backend-api-engineering",
        "description": "Build production-grade REST endpoints, validate payloads, and test local services using VS Code or Antigravity.",
        "track": "Full-Stack Engineering",
        "order_index": 1,
        "estimated_hours": 6,
        "chapters": [
            {
                "title": "Environment & API Foundations",
                "slug": "environment-and-api-foundations",
                "summary": "Initialize your local Python workspace and build your first health & diagnostics endpoint.",
                "order_index": 1,
                "steps": [
                    {
                        "title": "Set Up Isolated Virtual Environment & FastAPI/Django Workspace",
                        "order_index": 1,
                        "points_reward": 20,
                        "learning_objective": "Configure a clean, reproducible Python virtual environment in VS Code / Antigravity and verify package isolation.",
                        "practical_instructions": (
                            "Create a dedicated internship workspace folder on your machine, initialize a Python virtual environment, "
                            "install Django and Django REST Framework, and verify that your interpreter inside VS Code / Antigravity points to the virtual environment."
                        ),
                        "step_by_step_guide": [
                            "Open VS Code or Antigravity and create a new folder named `codexpetra-intern-lab`.",
                            "Open the integrated terminal and create a Python virtual environment: `python -m venv .venv`.",
                            "Activate the virtual environment and upgrade pip.",
                            "Install `django` and `djangorestframework`, then generate `requirements.txt`.",
                            "Run `python -m django --version` and capture a screenshot showing the active `(.venv)` prompt and installed packages."
                        ],
                        "code_snippets": [
                            {
                                "title": "Bootstrap Virtual Environment",
                                "language": "bash",
                                "filename": "terminal",
                                "code": "mkdir codexpetra-intern-lab && cd codexpetra-intern-lab\npython -m venv .venv\n# Windows PowerShell:\n.venv\\Scripts\\Activate.ps1\n# macOS/Linux:\n# source .venv/bin/activate\n\npip install --upgrade pip\npip install django djangorestframework\npip freeze > requirements.txt\npython -m django --version"
                            }
                        ],
                        "ide_instructions": "In VS Code or Antigravity, press Ctrl+Shift+P -> 'Python: Select Interpreter' and choose the `.venv` interpreter inside `codexpetra-intern-lab`.",
                        "expected_output": "Terminal prompt shows `(.venv)`, `pip freeze` outputs Django & djangorestframework versions, and `python -m django --version` prints 5.x.",
                        "common_errors": [
                            {
                                "error": "running scripts is disabled on this system (PowerShell)",
                                "cause": "Windows ExecutionPolicy restricts local .ps1 activation scripts.",
                                "fix": "Run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` in PowerShell, then retry `.venv\\Scripts\\Activate.ps1`."
                            },
                            {
                                "error": "'python' is not recognized as an internal or external command",
                                "cause": "Python is not added to PATH or Windows uses `py` launcher.",
                                "fix": "Use `py -m venv .venv` instead of `python -m venv .venv`."
                            }
                        ]
                    },
                    {
                        "title": "Build & Verify a Structured JSON Health Endpoint",
                        "order_index": 2,
                        "points_reward": 25,
                        "learning_objective": "Create a Django project with a versioned `/api/health/` endpoint returning structured JSON status and timestamp.",
                        "practical_instructions": (
                            "Scaffold a Django project inside your virtual environment, implement a clean JSON health check view, "
                            "start the development server, and verify the JSON response in your browser or curl."
                        ),
                        "step_by_step_guide": [
                            "Inside `codexpetra-intern-lab` with `(.venv)` active, run `django-admin startproject core .`.",
                            "Create `core/views.py` with a `health_view` returning JSON status, service name, and UTC ISO timestamp.",
                            "Register `path('api/health/', health_view)` in `core/urls.py`.",
                            "Run `python manage.py runserver` and test `http://127.0.0.1:8000/api/health/`."
                        ],
                        "code_snippets": [
                            {
                                "title": "Health Endpoint View",
                                "language": "python",
                                "filename": "core/views.py",
                                "code": "from datetime import datetime, timezone\nfrom django.http import JsonResponse\n\ndef health_view(request):\n    return JsonResponse({\n        \"status\": \"ok\",\n        \"service\": \"codexpetra-intern-api\",\n        \"timestamp\": datetime.now(timezone.utc).isoformat(),\n    })"
                            },
                            {
                                "title": "URL Wiring",
                                "language": "python",
                                "filename": "core/urls.py",
                                "code": "from django.contrib import admin\nfrom django.urls import path\nfrom core.views import health_view\n\nurlpatterns = [\n    path(\"admin/\", admin.site.urls),\n    path(\"api/health/\", health_view),\n]"
                            }
                        ],
                        "ide_instructions": "Open `core/views.py` and `core/urls.py` side-by-side in VS Code / Antigravity and verify there are zero syntax diagnostics before starting `runserver`.",
                        "expected_output": "HTTP 200 JSON response: {\"status\": \"ok\", \"service\": \"codexpetra-intern-api\", \"timestamp\": \"...\"}",
                        "common_errors": [
                            {
                                "error": "404 Page Not Found on /api/health",
                                "cause": "Trailing slash mismatch or forgot to save `core/urls.py`.",
                                "fix": "Ensure `core/urls.py` is saved and visit `http://127.0.0.1:8000/api/health/` with the trailing slash."
                            }
                        ]
                    }
                ]
            },
            {
                "title": "PostgreSQL Data Modeling & Migrations",
                "slug": "postgresql-data-modeling",
                "summary": "Design relational models, run schema migrations, and validate data persistence.",
                "order_index": 2,
                "steps": [
                    {
                        "title": "Create a Task Model & Run Django Migrations",
                        "order_index": 1,
                        "points_reward": 30,
                        "learning_objective": "Define a clean relational Django model with UUID primary keys and apply schema migrations.",
                        "practical_instructions": (
                            "Create a `tasks` app, define a `WorkItem` model with title, status, and timestamps, "
                            "register it in `INSTALLED_APPS`, generate migrations, and inspect the table."
                        ),
                        "step_by_step_guide": [
                            "Run `python manage.py startapp tasks` and add `'tasks'` to `INSTALLED_APPS` in `core/settings.py`.",
                            "Add the `WorkItem` model in `tasks/models.py`.",
                            "Run `python manage.py makemigrations` and `python manage.py migrate`.",
                            "Open Django shell (`python manage.py shell`), create one `WorkItem` record, and print `WorkItem.objects.all()`."
                        ],
                        "code_snippets": [
                            {
                                "title": "WorkItem Model",
                                "language": "python",
                                "filename": "tasks/models.py",
                                "code": "import uuid\nfrom django.db import models\n\nclass WorkItem(models.Model):\n    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)\n    title = models.CharField(max_length=200)\n    is_done = models.BooleanField(default=False)\n    created_at = models.DateTimeField(auto_now_add=True)\n\n    def __str__(self):\n        return self.title"
                            }
                        ],
                        "ide_instructions": "Use the integrated terminal in VS Code / Antigravity to verify `makemigrations` generates `0001_initial.py` cleanly.",
                        "expected_output": "Migrations apply with `OK` and Django shell prints `<QuerySet [<WorkItem: ...>]>`. Capture screenshot of terminal output.",
                        "common_errors": [
                            {
                                "error": "No installed app with label 'tasks'",
                                "cause": "Forgot to append `'tasks'` to `INSTALLED_APPS` in `core/settings.py`.",
                                "fix": "Add `'tasks'` inside `INSTALLED_APPS` and re-run `python manage.py makemigrations`."
                            }
                        ]
                    }
                ]
            }
        ]
    }
]


def ensure_internship_seed() -> dict:
    admin_username = os.environ.get("INTERN_ADMIN_USERNAME", "intern_admin").strip()
    admin_email = os.environ.get("INTERN_ADMIN_EMAIL", "intern-admin@codexpetra.com").strip().lower()
    admin_password = os.environ.get("INTERN_ADMIN_PASSWORD", "CodexPetra@2026")

    created_admin = False
    admin_profile = InternProfile.objects.filter(role="admin").first()
    if not admin_profile:
        with transaction.atomic():
            user = User.objects.filter(username=admin_username).first()
            if not user:
                user = User.objects.create_user(
                    username=admin_username,
                    email=admin_email,
                    password=admin_password,
                    first_name="Internship Admin",
                    is_active=True,
                    is_staff=True,
                )
            admin_profile = InternProfile.objects.create(
                user=user,
                role="admin",
                full_name="CodexPetra Internship Admin",
                email=admin_email,
                track="Program Administration",
                batch="Staff",
                is_active=True,
            )
            created_admin = True

    created_modules = 0
    if InternModule.objects.count() == 0:
        for mod_data in STARTER_MODULES:
            mod = InternModule.objects.create(
                title=mod_data["title"],
                slug=mod_data["slug"],
                description=mod_data["description"],
                track=mod_data["track"],
                order_index=mod_data["order_index"],
                estimated_hours=mod_data["estimated_hours"],
                is_published=True,
                created_by=admin_profile,
            )
            created_modules += 1
            for ch_data in mod_data["chapters"]:
                ch = InternChapter.objects.create(
                    module=mod,
                    title=ch_data["title"],
                    slug=ch_data["slug"],
                    summary=ch_data["summary"],
                    order_index=ch_data["order_index"],
                    is_published=True,
                )
                for st_data in ch_data["steps"]:
                    InternStep.objects.create(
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

    return {"created_admin": created_admin, "created_modules": created_modules}


class Command(BaseCommand):
    help = "Seeds initial Internship Admin account and starter curriculum if missing."

    def handle(self, *args, **options):
        result = ensure_internship_seed()
        self.stdout.write(
            self.style.SUCCESS(
                f"Internship seed complete: created_admin={result['created_admin']}, created_modules={result['created_modules']}"
            )
        )
