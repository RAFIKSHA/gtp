import uuid
from django.db import migrations


FLASK_PROJECTS = [
    {
        "slug": "flask-personal-portfolio",
        "name": "Personal Portfolio",
        "difficulty_level": "beginner",
        "duration_days": 5,
        "description": "Level: Easy · Main Learning: Flask basics. Build a clean responsive portfolio web app with Flask routing, Jinja2 template inheritance, static CSS, and a validated contact form.",
        "objectives": "Master Flask setup, virtual environments, URL routing, Jinja2 templates, static assets, and GET/POST forms.",
        "required_technologies": ["Python 3", "Flask", "Jinja2", "HTML5", "CSS3"],
        "features_to_implement": [
            "Home, About, Projects, and Contact routes",
            "Shared base.html layout with static/css styling",
            "Dynamic project cards rendered via Jinja2 loop",
            "POST Contact form with server validation and flash messages",
        ],
        "expected_output": "Working multi-page personal portfolio hosted locally and pushed to GitHub.",
        "tasks": [
            ("Flask Setup & Home Route", "Initialize .venv, install Flask, and create app.py serving Home and About routes.", "Screenshot of localhost:5000 running cleanly."),
            ("Base Layout & Static CSS", "Create templates/base.html and static/css/style.css using url_for('static', ...).", "Consistent navbar and styling across pages."),
            ("Dynamic Projects Showcase", "Pass a Python list of projects into templates/projects.html using Jinja2 {% for %}.", "Projects page showing cards dynamically."),
            ("Contact Form & Flash Alerts", "Add /contact GET/POST route reading request.form with validation and flash() feedback.", "Validated form showing success/error banners."),
            ("Final Polish & GitHub Push", "Add custom 404 handler, requirements.txt, .gitignore, and push repository to GitHub.", "Public GitHub link + live screenshot."),
        ],
    },
    {
        "slug": "flask-student-management",
        "name": "Student Management",
        "difficulty_level": "beginner",
        "duration_days": 7,
        "description": "Level: Easy–Medium · Main Learning: CRUD + SQLite. Build a persistent Student Management System with SQLite, parameterized SQL queries, search, and full Add/Edit/Delete workflows.",
        "objectives": "Connect SQLite to Flask, prevent SQL injection using parameterized queries, and ship full Create/Read/Update/Delete operations.",
        "required_technologies": ["Python 3", "Flask", "SQLite3", "Jinja2", "HTML/CSS"],
        "features_to_implement": [
            "SQLite students.db auto-initialization via db.py",
            "Dashboard table with enrollment stats and search filter",
            "Validated Add & Edit Student HTML forms",
            "POST-only Delete confirmation & duplicate email guard",
        ],
        "expected_output": "Persistent Student Management System backed by SQLite surviving server restarts.",
        "tasks": [
            ("SQLite Connection & Schema", "Create db.py with get_db() (sqlite3.Row) and init_db() creating the students table.", "students.db created without errors."),
            ("Student Dashboard (Read)", "Render all SQLite records on '/' sorted newest-first with total/active counters.", "Dashboard displays persisted student rows."),
            ("Add Student (Create)", "Build /students/add form inserting validated records via parameterized '?' SQL queries.", "New student saved permanently in students.db."),
            ("Edit Student (Update)", "Implement /students/<id>/edit pre-filling existing values and running SQL UPDATE.", "Edited student details persist after refresh."),
            ("Delete & Search Filter", "Add POST /students/<id>/delete route and ?q= search query filtering.", "Search & delete operations work cleanly."),
            ("Error Handling & Validation", "Handle sqlite3.IntegrityError cleanly for duplicate emails and invalid IDs (404).", "User-friendly flash messages on invalid actions."),
            ("Tests & GitHub Delivery", "Write test_client() smoke tests, freeze requirements.txt, and push to GitHub.", "Passing tests screenshot + GitHub URL."),
        ],
    },
    {
        "slug": "flask-quiz-system",
        "name": "Quiz System",
        "difficulty_level": "intermediate",
        "duration_days": 7,
        "description": "Level: Medium · Main Learning: Logic + Authentication. Build an interactive Quiz System with user signup/login, hashed passwords, session-based scoring logic, and attempt history.",
        "objectives": "Combine user authentication (Werkzeug password hashing + Flask sessions) with backend quiz evaluation and score tracking in SQLite.",
        "required_technologies": ["Python 3", "Flask", "SQLite3", "Werkzeug Security", "Jinja2"],
        "features_to_implement": [
            "User Registration & Login with hashed passwords",
            "Protected Quiz Routes using @login_required",
            "Dynamic Question Bank & Server-Side Score Calculation",
            "Per-user Quiz Attempt History & Leaderboard",
        ],
        "expected_output": "Authenticated Flask Quiz web application grading submissions accurately and tracking scores per user.",
        "tasks": [
            ("Auth Tables & Password Hashing", "Set up SQLite users table and implement register/login using generate_password_hash.", "User signup and login verified."),
            ("Session & Protected Decorator", "Implement @login_required and /logout clearing session securely.", "Protected routes redirect guests to /login."),
            ("Quiz Schema & Seed Questions", "Create quizzes and questions tables in SQLite with sample MCQ data.", "Questions table populated cleanly."),
            ("Quiz Attempt Page", "Render quiz questions via Jinja2 radio inputs and capture answers on POST.", "Full quiz form renders and submits."),
            ("Backend Grading Logic", "Compute score on the server by comparing submitted answers against DB answer keys.", "Tamper-proof server-side score calculation."),
            ("Score History & Leaderboard", "Save attempts table and show user past scores + top performers.", "Attempt history visible per logged-in user."),
            ("Testing & Final Push", "Test login guard + grading via app.test_client() and push to GitHub.", "Tests pass + GitHub repo submitted."),
        ],
    },
    {
        "slug": "flask-recruitment-portal",
        "name": "Recruitment Portal",
        "difficulty_level": "intermediate",
        "duration_days": 10,
        "description": "Level: Medium–Hard · Main Learning: Multiple roles. Build a multi-role Recruitment Portal separating Candidate and Recruiter dashboards, job postings, and application status pipelines.",
        "objectives": "Design role-based authorization in Flask with Blueprints, multi-table SQLite joins, and distinct Recruiter vs Candidate workflows.",
        "required_technologies": ["Python 3", "Flask Blueprints", "SQLite3", "Role-Based Auth", "Jinja2"],
        "features_to_implement": [
            "Separate Candidate and Recruiter account roles",
            "Recruiter job posting & applicant review dashboard",
            "Candidate job search, apply workflow & status tracker",
            "Role-enforced access control decorators",
        ],
        "expected_output": "Multi-role Flask Recruitment Portal supporting job lifecycle and candidate screening.",
        "tasks": [
            ("Blueprint Structure & Multi-Role Users", "Split app into auth, recruiter, and candidate Blueprints with role column.", "Modular project structure + role signup."),
            ("Role Guard Decorators", "Build @role_required('recruiter') and @role_required('candidate') decorators.", "Unauthorized cross-role access returns 403/redirect."),
            ("Database Schema & Foreign Keys", "Create jobs and applications tables linked to users via foreign keys.", "Relational schema verified."),
            ("Recruiter: Post & Manage Jobs", "Recruiters create, edit, and close job openings.", "Live job listings stored in SQLite."),
            ("Candidate: Browse & Filter Jobs", "Public/candidate job board with keyword & location filtering.", "Search filters return accurate listings."),
            ("Candidate: Apply & Duplicate Guard", "Allow candidates to apply once per job with cover note/resume link.", "Unique constraint prevents duplicate applications."),
            ("Recruiter: Review & Shortlist", "Recruiters update status (Applied -> Shortlisted -> Hired / Rejected).", "Status transitions reflect immediately."),
            ("Candidate Status Dashboard", "Candidates track real-time status of all submitted applications.", "Clean status badges per application."),
            ("Integration Tests (Multi-Role)", "Write unittest coverage for both candidate and recruiter workflows.", "All role permission tests pass."),
            ("Production Config & GitHub Delivery", "Prepare requirements.txt, .gitignore, README, and push final code.", "Complete repository pushed to GitHub."),
        ],
    },
    {
        "slug": "flask-helpdesk-system",
        "name": "Helpdesk System",
        "difficulty_level": "advanced",
        "duration_days": 14,
        "description": "Level: Hard · Main Learning: Real-world backend architecture. Architect a production-style Helpdesk Ticketing System with Blueprints, SLA status workflows, agent assignment, audit logs, REST endpoints, and Gunicorn deployment.",
        "objectives": "Master real-world Flask backend architecture: service layers, modular Blueprints, role-based access (Admin/Agent/Requester), audit trails, JSON APIs, and automated testing.",
        "required_technologies": ["Python 3", "Flask Blueprints", "SQLite / SQL", "REST API", "Pytest/Unittest", "Gunicorn"],
        "features_to_implement": [
            "Requester, Support Agent & Admin roles with strict access control",
            "Ticket lifecycle (Open -> In Progress -> Resolved -> Closed)",
            "Threaded comments, priority levels & agent assignment",
            "Ticket activity audit log + JSON summary endpoint + Gunicorn config",
        ],
        "expected_output": "Enterprise-grade Helpdesk Ticket backend built with modular Flask architecture and production test suite.",
        "tasks": [
            ("App Factory & Config Architecture", "Set up create_app(), config classes (Dev/Test/Prod), and modular Blueprints.", "Clean application factory running."),
            ("Relational Ticketing Schema", "Create users, tickets, ticket_comments, and audit_logs tables.", "Schema initialized with foreign keys."),
            ("Multi-Role Authentication", "Implement hashed login & @role_required for requester, agent, and admin.", "Role boundaries enforced."),
            ("Requester: Create & View Tickets", "Requesters submit priority tickets and track only their own tickets.", "Ticket isolation verified."),
            ("Admin: Agent Assignment Queue", "Admin assigns incoming tickets to agents and sets SLA priorities.", "Agent queue updates accurately."),
            ("Agent: Triage & Status Workflow", "Enforce valid status transitions (Open -> In Progress -> Resolved).", "Invalid status jumps blocked cleanly."),
            ("Threaded Ticket Comments", "Add chronological comment replies visible to requester and assigned agent.", "Threaded discussion rendered cleanly."),
            ("Audit Trail Logging", "Record every status change and assignment inside audit_logs.", "Immutable ticket history timeline."),
            ("Search, Filter & Priority Badges", "Filter tickets by status, priority, and assignee with pagination/limits.", "Fast filtered admin queue."),
            ("Internal REST Metrics API", "Expose /api/tickets/summary JSON endpoint with ticket SLA metrics.", "Valid JSON response verified."),
            ("Custom Error Handlers & Logging", "Add 403/404/500 templates and structured server logging.", "Clean error pages and log trace."),
            ("Unit & Role-Security Test Suite", "Test authentication, ticket isolation, status transitions, and comments.", "Full test suite passing."),
            ("Deployment Prep (Gunicorn & Env)", "Configure SECRET_KEY env loading, Procfile, and requirements.txt.", "Gunicorn local dry run works."),
            ("Final Capstone Audit & GitHub Push", "Document architecture in README and push complete repo to GitHub.", "Final repository + demo screenshots submitted."),
        ],
    },
]


def seed_flask_stack_and_projects(apps, schema_editor):
    InternProfile = apps.get_model("internship", "InternProfile")
    TechnologyStack = apps.get_model("internship", "TechnologyStack")
    InternProject = apps.get_model("internship", "InternProject")
    ProjectDailyTask = apps.get_model("internship", "ProjectDailyTask")
    ProjectTaskChecklist = apps.get_model("internship", "ProjectTaskChecklist")

    admin_profile = InternProfile.objects.filter(role="admin").first()

    flask_stack, created = TechnologyStack.objects.get_or_create(
        slug="flask",
        defaults={
            "id": uuid.uuid4(),
            "name": "Flask",
            "description": "Python Backend Development with Flask — progressive real-world projects from Easy to Hard.",
            "icon": "code",
            "order_index": 1,
            "is_active": True,
            "created_by": admin_profile,
        },
    )
    if not created:
        flask_stack.is_active = True
        flask_stack.save(update_fields=["is_active"])

    for pdata in FLASK_PROJECTS:
        project, p_created = InternProject.objects.get_or_create(
            slug=pdata["slug"],
            defaults={
                "id": uuid.uuid4(),
                "stack": flask_stack,
                "name": pdata["name"],
                "difficulty_level": pdata["difficulty_level"],
                "description": pdata["description"],
                "objectives": pdata["objectives"],
                "required_technologies": pdata["required_technologies"],
                "features_to_implement": pdata["features_to_implement"],
                "expected_output": pdata["expected_output"],
                "is_template": True,
                "duration_days": pdata["duration_days"],
                "status": "active",
                "created_by": admin_profile,
            },
        )
        if not p_created:
            project.stack = flask_stack
            project.difficulty_level = pdata["difficulty_level"]
            project.description = pdata["description"]
            project.objectives = pdata["objectives"]
            project.required_technologies = pdata["required_technologies"]
            project.features_to_implement = pdata["features_to_implement"]
            project.expected_output = pdata["expected_output"]
            project.duration_days = pdata["duration_days"]
            project.is_template = True
            project.status = "active"
            project.save()

        if ProjectDailyTask.objects.filter(project=project).count() == 0:
            for idx, (title, instr, deliv) in enumerate(pdata["tasks"], start=1):
                task = ProjectDailyTask.objects.create(
                    id=uuid.uuid4(),
                    project=project,
                    day_number=idx,
                    title=title,
                    instructions=instr,
                    expected_deliverables=deliv,
                    points_reward=25,
                )
                for chk_idx, label in enumerate(
                    [
                        "Code implemented & verified locally",
                        "Screenshot proof captured",
                        "Short work summary written",
                    ],
                    start=1,
                ):
                    ProjectTaskChecklist.objects.create(
                        id=uuid.uuid4(),
                        task=task,
                        title=label,
                        order_index=chk_idx,
                    )


def unseed_flask_projects(apps, schema_editor):
    InternProject = apps.get_model("internship", "InternProject")
    InternProject.objects.filter(slug__in=[p["slug"] for p in FLASK_PROJECTS]).delete()


class Migration(migrations.Migration):

    dependencies = [
        ("internship", "0012_seed_flask_visual_walkthroughs"),
    ]

    operations = [
        migrations.RunPython(seed_flask_stack_and_projects, unseed_flask_projects),
    ]
