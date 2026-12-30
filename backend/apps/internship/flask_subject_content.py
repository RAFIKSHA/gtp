"""
Complete 7-Section Curriculum for Subject:
'Flask – Python Backend Development' (Python Backend Development | 7 Days | Beginner to Intermediate).
All 7 sequential sections build one continuous practical project:
    Student Management System (student-management-system/)
"""

FLASK_SUBJECT_METADATA = {
    "title": "Flask – Python Backend Development",
    "slug": "flask-python-backend-development",
    "track": "Python Backend Development",
    "order_index": 16,
    "estimated_hours": 14,
    "is_published": True,
    "description": (
        "Duration: 7 Days · Level: Beginner to Intermediate. "
        "Learn Flask from fundamentals to backend development through practical coding, "
        "database integration, authentication and interview preparation while building a complete "
        "Student Management System."
    ),
}


FLASK_INTERVIEW_ASSESSMENT = {
    "title": "Flask – Python Backend Development Final Interview & Concept Check",
    "mcqs": [
        {
            "question": "Which two core libraries power Flask's WSGI handling and HTML templating engine?",
            "options": [
                "Gunicorn and Django ORM",
                "Werkzeug and Jinja2",
                "SQLAlchemy and React",
                "Uvicorn and Mako",
            ],
            "correct_index": 1,
            "explanation": "Flask is built on top of Werkzeug (WSGI toolkit & routing) and Jinja2 (HTML template rendering).",
        },
        {
            "question": "What happens if you keep debug=True when deploying a Flask app to production?",
            "options": [
                "The server disables SQLite automatically",
                "The interactive debugger exposes tracebacks and code execution risk to visitors",
                "POST routes stop accepting form data",
                "Templates cannot inherit from base.html",
            ],
            "correct_index": 1,
            "explanation": "Never enable debug=True in production because Werkzeug's interactive browser debugger exposes stack traces and pin-protected evaluation.",
        },
        {
            "question": "Which HTTP method is designed to submit form data to create or modify a student record in Flask?",
            "options": ["GET", "HEAD", "POST", "OPTIONS"],
            "correct_index": 2,
            "explanation": "GET requests retrieve pages with parameters in the URL, whereas POST requests send form payloads in the HTTP body to mutate server state.",
        },
        {
            "question": "Why should you use url_for('students.dashboard') instead of hardcoding '/dashboard'?",
            "options": [
                "It encrypts the HTML automatically",
                "It dynamically resolves the URL from the Python function/Blueprint name even if route paths change",
                "It converts POST requests into GET requests",
                "It replaces SQLite connections",
            ],
            "correct_index": 1,
            "explanation": "url_for() reverses the endpoint name into its URL path, preventing broken links when route prefixes or URLs change.",
        },
        {
            "question": "In Jinja2 templates, which syntax outputs a variable's value vs a control flow loop?",
            "options": [
                "{{ var }} outputs values and {% for ... %} executes control flow",
                "{% var %} outputs values and {{ for ... }} executes control flow",
                "<% var %> outputs values and [[ for ... ]] executes control flow",
                "$var outputs values and @for executes control flow",
            ],
            "correct_index": 0,
            "explanation": "Jinja2 uses {{ ... }} delimiters to print expressions/variables and {% ... %} tags for statements like if, for, extends, and block.",
        },
        {
            "question": "Why does Flask raise 'RuntimeError: The session is unavailable because no secret key was set' when using flash()?",
            "options": [
                "SQLite requires a password",
                "flash() stores one-time messages inside Flask's cryptographically signed session cookie, which requires app.secret_key",
                "Jinja2 blocks HTML alerts by default",
                "Blueprints cannot render templates without HTTPS",
            ],
            "correct_index": 1,
            "explanation": "Flask signs the session cookie using app.secret_key so users cannot tamper with session or flashed data.",
        },
        {
            "question": "What is the safest way to pass user input into a SQLite query in Flask?",
            "options": [
                "f'SELECT * FROM students WHERE name = {name}'",
                "'SELECT * FROM students WHERE name = ' + name",
                "cursor.execute('SELECT * FROM students WHERE name = ?', (name,))",
                "Using eval() on the query string",
            ],
            "correct_index": 2,
            "explanation": "Parameterized queries using '?' bind user input safely as data rather than executable SQL, preventing SQL injection.",
        },
        {
            "question": "What is the difference between Authentication and Authorization?",
            "options": [
                "Authentication hashes passwords; Authorization connects SQLite",
                "Authentication verifies who the user is (login); Authorization checks what resources/actions that user is permitted to access",
                "They are two words for the same session cookie",
                "Authorization runs only in the browser",
            ],
            "correct_index": 1,
            "explanation": "Authentication confirms user identity (e.g. username + password), while Authorization enforces permissions/roles (e.g. admin vs student).",
        },
        {
            "question": "Why should passwords in the Student Management System be stored with generate_password_hash() instead of plain text or simple encryption?",
            "options": [
                "Hashing is one-way with a salt, so even if the database leaks, original passwords cannot be decrypted",
                "Hashing compresses the database file size by 90%",
                "SQLite only accepts hashed strings in TEXT columns",
                "It allows admins to email users their exact password back",
            ],
            "correct_index": 0,
            "explanation": "Password hashing (e.g. PBKDF2/scrypt in Werkzeug) is one-way and salted; you verify logins with check_password_hash() rather than decrypting.",
        },
        {
            "question": "What problem do Flask Blueprints solve in growing backend projects?",
            "options": [
                "They automatically host your website on GitHub Pages",
                "They organize routes, templates, and logic into modular components (like auth and students) instead of crowding everything into one huge app.py",
                "They replace Python virtual environments",
                "They convert SQLite files to Excel spreadsheets",
            ],
            "correct_index": 1,
            "explanation": "Blueprints allow clean modular separation (e.g. auth_bp for login/logout and students_bp for CRUD), registered onto the main Flask app.",
        },
        {
            "question": "What does app.test_client() provide when writing automated Flask tests?",
            "options": [
                "A live Chrome browser window",
                "A built-in test HTTP client that simulates GET/POST requests to routes without starting an external server",
                "A database migration generator",
                "An automatic Gunicorn worker pool",
            ],
            "correct_index": 1,
            "explanation": "Flask's test_client() sends simulated HTTP requests directly through the application stack so you can assert status codes and responses.",
        },
        {
            "question": "Which command runs a production WSGI server for Flask using Gunicorn?",
            "options": [
                "flask run --debug",
                "python requirements.txt",
                "gunicorn app:app",
                "pip start flask",
            ],
            "correct_index": 2,
            "explanation": "Flask's built-in development server is single-process/dev-only; production deployments use a WSGI server like 'gunicorn app:app'.",
        },
    ],
    "coding_challenges": [],
}


FLASK_SECTIONS = [
    # ------------------------------------------------------------------
    # SECTION 1
    # ------------------------------------------------------------------
    {
        "order_index": 1,
        "title": "Section 1: Flask Fundamentals & Installation",
        "slug": "section-1-flask-fundamentals-installation",
        "summary": (
            "Understand Flask micro-framework architecture, compare Flask vs Django, set up a Python virtual environment "
            "in VS Code / Antigravity, install Flask, and launch Stage 1 of the Student Management System on localhost."
        ),
        "step": {
            "title": "Flask Fundamentals, Environment Setup & First App",
            "order_index": 1,
            "points_reward": 20,
            "learning_objective": (
                "Understand what Flask is, compare Flask vs Django, set up an isolated Python virtual environment in "
                "VS Code / Antigravity, and run your first Flask server for the Student Management System on localhost."
            ),
            "practical_instructions": (
                "Create the 'student-management-system' project folder, initialize a Python virtual environment (.venv), "
                "install Flask, create app.py, and verify the live app at http://127.0.0.1:5000 in debug mode."
            ),
            "step_by_step_guide": [
                "Open VS Code or Antigravity and open a clean workspace folder (e.g. 'student-management-system').",
                "Open the integrated terminal and create a Python virtual environment: 'python -m venv .venv'.",
                "Activate the virtual environment so packages stay isolated to this project.",
                "Install Flask inside the activated environment using 'pip install flask'.",
                "Create 'app.py' in 'student-management-system/app.py' and paste the starter Flask code.",
                "Run 'python app.py', open 'http://127.0.0.1:5000' in your browser, and capture a screenshot of both terminal logs and the browser page.",
            ],
            "ide_instructions": (
                "File Location: student-management-system/app.py. Select the .venv Python interpreter in VS Code "
                "(Ctrl+Shift+P -> Python: Select Interpreter) before running."
            ),
            "expected_output": (
                " * Serving Flask app 'app'\n"
                " * Debug mode: on\n"
                " * Running on http://127.0.0.1:5000\n"
                "Browser shows: Welcome to Student Management System (Flask Server Active!)"
            ),
            "code_snippets": [
                {
                    "title": "Stage 1: Initial Flask Application Entry Point",
                    "language": "python",
                    "filename": "app.py",
                    "folder_path": "student-management-system/",
                    "runnable": False,
                    "code": (
                        "from flask import Flask\n\n"
                        "# Create the Flask application instance\n"
                        "app = Flask(__name__)\n\n\n"
                        "@app.route('/')\n"
                        "def home():\n"
                        "    return (\n"
                        "        '<h1>Student Management System</h1>'\n"
                        "        '<p>Flask backend server is running smoothly on localhost!</p>'\n"
                        "    )\n\n\n"
                        "@app.route('/about')\n"
                        "def about():\n"
                        "    return '<h2>About</h2><p>Continuous Flask Internship Project built with Python.</p>'\n\n\n"
                        "if __name__ == '__main__':\n"
                        "    # debug=True enables auto-reload on file save and helpful error tracebacks\n"
                        "    app.run(host='127.0.0.1', port=5000, debug=True)\n"
                    ),
                    "expected_output": (
                        "Browser at http://127.0.0.1:5000 displays:\n"
                        "Student Management System\n"
                        "Flask backend server is running smoothly on localhost!"
                    ),
                    "explanation": (
                        "Flask(__name__) creates the WSGI web app object so Flask knows where to find templates and static files. "
                        "@app.route('/') connects the root URL to home(). Passing debug=True automatically reloads the server "
                        "whenever you save changes in VS Code during local development."
                    ),
                }
            ],
            "common_errors": [
                {
                    "error": "ModuleNotFoundError: No module named 'flask'",
                    "cause": "Flask was installed globally or .venv was not activated when running python app.py.",
                    "fix": "Activate .venv first (.venv\\Scripts\\activate on Windows or source .venv/bin/activate on macOS/Linux) and run pip install flask.",
                },
                {
                    "error": "OSError: [Errno 98] / [WinError 10048] Address already in use (Port 5000)",
                    "cause": "Another Flask server or background service is already listening on port 5000.",
                    "fix": "Stop the previous terminal process with Ctrl+C, or change app.run(port=5001, debug=True).",
                },
                {
                    "error": "PowerShell execution policy blocks .venv\\Scripts\\Activate.ps1",
                    "cause": "Windows PowerShell restricts running local unsigned scripts by default.",
                    "fix": "Run 'Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned' once or use '.venv\\Scripts\\python.exe app.py'.",
                },
            ],
            "lesson_data": {
                "project_milestone": "Student Management System — Stage 1: Project Folder, Virtual Environment & Base Server (student-management-system/app.py)",
                "topics_covered": [
                    "What is Flask?",
                    "Why Flask?",
                    "Flask vs Django",
                    "Flask architecture",
                    "Virtual environment",
                    "VS Code / Antigravity setup",
                    "Flask installation",
                    "First Flask application",
                    "localhost and debug mode",
                ],
                "simple_explanation": [
                    "Flask is a lightweight, open-source Python web micro-framework used to build web applications, REST APIs, and backend dashboards quickly with minimal boilerplate.",
                    "Why Flask? You only add the libraries you need (such as SQLite, SQLAlchemy, or authentication helpers), making it clean to learn, fast to prototype, and easy to structure for microservices or full-stack web apps.",
                    "Flask Architecture: Flask stands on two trusted Python libraries — Werkzeug (handles WSGI HTTP requests, responses, and URL routing) and Jinja2 (renders dynamic HTML pages with Python variables).",
                    "A Virtual Environment (.venv) creates a clean, isolated Python workspace for your project so installing Flask in one project never breaks versions required by another project.",
                    "Localhost (127.0.0.1:5000) is your own computer acting as a local web server. Debug mode (debug=True) automatically restarts Flask when you save app.py and displays clear tracebacks while developing — remember to turn debug=False before deploying publicly.",
                ],
                "important_notes": [
                    "Always keep dependencies inside a project-specific .venv instead of system Python.",
                    "127.0.0.1 (localhost) is only reachable from your own machine during development.",
                    "Never leave debug=True enabled in production deployments.",
                    "Use Ctrl+C in the VS Code terminal whenever you need to stop the running Flask server.",
                ],
                "comparison_table": {
                    "headers": ["Feature", "Flask (Micro-framework)", "Django (Batteries-included)"],
                    "rows": [
                        ["Philosophy", "Minimal core; pick your own tools/DB", "Everything built-in (ORM, Admin, Auth)"],
                        ["Learning Curve", "Very fast for beginners", "Steeper initial structure"],
                        ["Project Structure", "Flexible (single file to modular Blueprints)", "Strict app/project conventions"],
                        ["Database", "Choose SQLite, SQLAlchemy, or raw SQL", "Built-in Django ORM"],
                        ["Best Use Cases", "Custom APIs, ML backends, dashboards, medium apps", "Large enterprise portals with standard admin needs"],
                    ],
                },
                "real_world_example": {
                    "title": "Continuous Project: Student Management System Foundation",
                    "scenario": (
                        "A training institute wants a clean web dashboard to register students, track batches, "
                        "and manage records. Instead of heavy setup, the backend engineer starts with a 15-line Flask "
                        "server in 'student-management-system/app.py' and incrementally adds routing, Jinja templates, forms, SQLite CRUD, and login."
                    ),
                    "code": "python -m venv .venv\npip install flask\npython app.py",
                    "output": "* Running on http://127.0.0.1:5000 (Press CTRL+C to quit)",
                },
                "terminal_commands": [
                    {
                        "title": "1. Create Project Folder & Virtual Environment (Windows PowerShell)",
                        "folder": "workspace/",
                        "command": "mkdir student-management-system\ncd student-management-system\npython -m venv .venv\n.venv\\Scripts\\activate",
                        "expected_output": "(.venv) PS E:\\...\\student-management-system>",
                        "explanation": "Creates the dedicated project folder and activates an isolated .venv environment. On macOS/Linux use 'source .venv/bin/activate'.",
                    },
                    {
                        "title": "2. Install Flask & Run the Server",
                        "folder": "student-management-system/",
                        "command": "pip install flask\npython app.py",
                        "expected_output": " * Running on http://127.0.0.1:5000\n * Debug mode: on",
                        "explanation": "Installs Flask and starts the local development server on port 5000.",
                    },
                ],
                "interview_questions": [
                    {
                        "question": "What is Flask and why is it called a micro-framework?",
                        "answer": "Flask is a Python web framework built on Werkzeug and Jinja2. It is called a micro-framework because its core stays small (routing, request/response, templating) without forcing a specific ORM or form library.",
                    },
                    {
                        "question": "What are the main differences between Flask and Django?",
                        "answer": "Django comes batteries-included with its own ORM, admin panel, and authentication framework, while Flask gives minimal essentials and lets developers choose their own database tools and modular layout.",
                    },
                    {
                        "question": "Why should you use a virtual environment (.venv) for Flask projects?",
                        "answer": "A virtual environment isolates project packages and Python library versions so dependencies for one Flask app do not conflict with other projects on the same machine.",
                    },
                    {
                        "question": "What does debug=True do in app.run(), and why shouldn't you use it in production?",
                        "answer": "It enables automatic server reloads on code edits and displays an interactive browser debugger on errors. In production it is a major security risk because attackers could inspect tracebacks and internal code.",
                    },
                ],
                "practice_activities": [
                    {
                        "id": "flask-s1-ex",
                        "type": "reflection",
                        "title": "Practical Exercise (Section 1)",
                        "prompt": (
                            "In student-management-system/app.py, add a new '/contact' route returning the institute email and helpline, "
                            "verify it updates automatically with debug=True (without manual restart), and note what appeared in your terminal."
                        ),
                    }
                ],
            },
        },
    },
    # ------------------------------------------------------------------
    # SECTION 2
    # ------------------------------------------------------------------
    {
        "order_index": 2,
        "title": "Section 2: Routing & HTTP Methods",
        "slug": "section-2-routing-http-methods",
        "summary": (
            "Master Flask URL routing, dynamic path parameters (<int:id>), GET vs POST HTTP methods, "
            "request/response inspection, and redirect() with url_for() in the Student Management System."
        ),
        "step": {
            "title": "Routing, Dynamic Parameters, GET/POST & url_for()",
            "order_index": 1,
            "points_reward": 20,
            "learning_objective": (
                "Implement static and dynamic routes using @app.route(), handle GET vs POST requests cleanly, "
                "build custom responses, and redirect safely with redirect() and url_for()."
            ),
            "practical_instructions": (
                "Update student-management-system/app.py to add a list of sample students, a dynamic profile route "
                "'/students/<int:student_id>', a query-parameter search route '/search', a POST action with redirect(url_for(...)), and a JSON status route."
            ),
            "step_by_step_guide": [
                "Open 'student-management-system/app.py' in VS Code / Antigravity.",
                "Add an in-memory STUDENTS list so you can test dynamic routes before connecting SQLite in Section 5.",
                "Create '@app.route(\"/students\")' and '@app.route(\"/students/<int:student_id>\")' with 404 handling.",
                "Add '@app.route(\"/quick-add\", methods=[\"GET\", \"POST\"])' to see how GET displays data and POST processes submission then redirects via url_for('list_students').",
                "Test '/students', '/students/1', '/search?q=python', and '/quick-add' in your browser and inspect HTTP status codes in the terminal.",
            ],
            "ide_instructions": (
                "File Location: student-management-system/app.py. Keep debug=True active while testing URLs in browser or curl."
            ),
            "expected_output": (
                "GET /students -> Shows 2 seeded students with links\n"
                "GET /students/1 -> Student #1: Aarav Sharma (Data Science)\n"
                "POST /quick-add -> 302 Redirect -> /students (shows newly added student)"
            ),
            "code_snippets": [
                {
                    "title": "Stage 2: Dynamic Routing, HTTP Methods & url_for()",
                    "language": "python",
                    "filename": "app.py",
                    "folder_path": "student-management-system/",
                    "runnable": False,
                    "code": (
                        "from flask import Flask, jsonify, make_response, redirect, request, url_for\n\n"
                        "app = Flask(__name__)\n\n"
                        "# Temporary in-memory student records (replaced by SQLite in Section 5)\n"
                        "STUDENTS = [\n"
                        "    {'id': 1, 'name': 'Aarav Sharma', 'course': 'Python & Flask'},\n"
                        "    {'id': 2, 'name': 'Riya Verma', 'course': 'Data Science'},\n"
                        "]\n\n\n"
                        "@app.route('/')\n"
                        "def home():\n"
                        "    return redirect(url_for('list_students'))\n\n\n"
                        "@app.route('/students')\n"
                        "def list_students():\n"
                        "    items = ''.join(\n"
                        "        f\"<li><a href='{url_for('student_detail', student_id=s['id'])}'>\"\n"
                        "        f\"{s['name']}</a> — {s['course']}</li>\"\n"
                        "        for s in STUDENTS\n"
                        "    )\n"
                        "    return f\"<h1>Students ({len(STUDENTS)})</h1><ul>{items}</ul><a href='{url_for('quick_add')}'>+ Quick Add</a>\"\n\n\n"
                        "@app.route('/students/<int:student_id>')\n"
                        "def student_detail(student_id):\n"
                        "    student = next((s for s in STUDENTS if s['id'] == student_id), None)\n"
                        "    if not student:\n"
                        "        return make_response(f'Student #{student_id} not found', 404)\n"
                        "    return f\"<h2>{student['name']}</h2><p>Course: {student['course']}</p><a href='{url_for('list_students')}'>Back</a>\"\n\n\n"
                        "@app.route('/search')\n"
                        "def search_students():\n"
                        "    query = request.args.get('q', '').strip().lower()\n"
                        "    matches = [s['name'] for s in STUDENTS if query in s['name'].lower() or query in s['course'].lower()]\n"
                        "    return jsonify({'query': query, 'count': len(matches), 'matches': matches})\n\n\n"
                        "@app.route('/quick-add', methods=['GET', 'POST'])\n"
                        "def quick_add():\n"
                        "    if request.method == 'POST':\n"
                        "        name = request.form.get('name', '').strip()\n"
                        "        course = request.form.get('course', 'Python Backend').strip()\n"
                        "        if name:\n"
                        "            STUDENTS.append({'id': len(STUDENTS) + 1, 'name': name, 'course': course})\n"
                        "        return redirect(url_for('list_students'))\n"
                        "    return (\n"
                        "        '<form method=\"POST\">'\n"
                        "        '<input name=\"name\" placeholder=\"Student Name\" required> '\n"
                        "        '<input name=\"course\" placeholder=\"Course\" required> '\n"
                        "        '<button type=\"submit\">Add</button></form>'\n"
                        "    )\n\n\n"
                        "if __name__ == '__main__':\n"
                        "    app.run(host='127.0.0.1', port=5000, debug=True)\n"
                    ),
                    "expected_output": (
                        "127.0.0.1 - - \"GET / HTTP/1.1\" 302 -\n"
                        "127.0.0.1 - - \"GET /students HTTP/1.1\" 200 -\n"
                        "127.0.0.1 - - \"POST /quick-add HTTP/1.1\" 302 -"
                    ),
                    "explanation": (
                        "<int:student_id> extracts an integer ID from the URL path cleanly. request.args reads query strings "
                        "(like ?q=python), while request.form reads POST body parameters. Returning redirect(url_for('list_students')) "
                        "implements the Post/Redirect/Get pattern so refreshing the page does not resubmit the form."
                    ),
                }
            ],
            "common_errors": [
                {
                    "error": "405 Method Not Allowed when submitting a form",
                    "cause": "@app.route('/quick-add') defaults to methods=['GET'] only and rejects POST.",
                    "fix": "Specify methods=['GET', 'POST'] inside @app.route('/quick-add', methods=['GET', 'POST']).",
                },
                {
                    "error": "werkzeug.routing.exceptions.BuildError: Could not build url for endpoint '...'",
                    "cause": "url_for() was passed a URL path like '/students' instead of the Python function name ('list_students'), or required dynamic argument was omitted.",
                    "fix": "Pass the function name: url_for('student_detail', student_id=1).",
                },
            ],
            "lesson_data": {
                "project_milestone": "Student Management System — Stage 2: Dynamic Student Routes, Query Search & Redirect Flow",
                "topics_covered": [
                    "Routing and endpoints",
                    "@app.route()",
                    "Dynamic URL parameters",
                    "GET and POST",
                    "Request and Response",
                    "redirect() and url_for()",
                ],
                "simple_explanation": [
                    "Routing maps URL paths (like /students or /students/5) to Python view functions using the @app.route() decorator.",
                    "Dynamic URL parameters allow one route to serve thousands of records cleanly, e.g. @app.route('/students/<int:student_id>'). Converters like int:, string:, and uuid: validate types automatically.",
                    "Every HTTP interaction follows Request -> View Logic -> Response. Flask injects the global 'request' object containing HTTP method, query parameters (request.args), headers, JSON, and form values.",
                    "redirect() sends a 302 browser redirect response, and url_for('function_name') builds the exact URL dynamically from the Python endpoint name instead of hardcoding paths.",
                ],
                "important_notes": [
                    "By default, @app.route() accepts only GET requests unless methods=['GET', 'POST'] is declared.",
                    "Always pass the Python function name (not the URL string) into url_for().",
                    "After handling a POST request, redirect with redirect(url_for(...)) so pressing browser Refresh will not duplicate submissions.",
                ],
                "comparison_table": {
                    "headers": ["Aspect", "HTTP GET", "HTTP POST"],
                    "rows": [
                        ["Purpose", "Read/fetch data or render a page", "Create or submit data to modify server state"],
                        ["Data Location", "URL query string (?q=flask via request.args)", "HTTP request body (via request.form / request.json)"],
                        ["Bookmarkable", "Yes (parameters stay in URL)", "No (request body not in URL)"],
                        ["Idempotent", "Should not change server data", "Changes server/database state"],
                    ],
                },
                "real_world_example": {
                    "title": "Opening Any Student Profile by ID",
                    "scenario": (
                        "When an admin clicks a student row in the Student Management System, the browser navigates to "
                        "/students/14. Instead of creating 100 separate routes, one dynamic route extracts student_id=14, fetches that student, "
                        "and returns HTTP 404 if the ID does not exist."
                    ),
                    "code": "@app.route('/students/<int:student_id>')\ndef student_detail(student_id):\n    ...",
                    "output": "HTTP 200 OK for valid ID | HTTP 404 Not Found for missing ID",
                },
                "terminal_commands": [
                    {
                        "title": "Run App & Test Routes via Terminal",
                        "folder": "student-management-system/",
                        "command": "python app.py\n# In a second terminal:\ncurl \"http://127.0.0.1:5000/search?q=aarav\"",
                        "expected_output": "{\"count\": 1, \"matches\": [\"Aarav Sharma\"], \"query\": \"aarav\"}",
                        "explanation": "Starts the Flask server and tests the GET /search query endpoint returning JSON.",
                    }
                ],
                "interview_questions": [
                    {
                        "question": "How do dynamic URL parameters work in Flask?",
                        "answer": "You wrap variable segments in angle brackets inside @app.route(), such as @app.route('/students/<int:student_id>'), and Flask passes the parsed value directly as a function argument.",
                    },
                    {
                        "question": "What is the difference between GET and POST in Flask?",
                        "answer": "GET requests retrieve data and pass inputs in URL query parameters (request.args). POST requests submit data securely inside the HTTP body (request.form or request.json) to create or update records.",
                    },
                    {
                        "question": "Explain what Request and Response objects represent in Flask.",
                        "answer": "The Request object contains incoming client HTTP details (method, URL, headers, form data, cookies). A Response object contains outgoing HTTP status code, headers, and HTML/JSON body returned to the browser.",
                    },
                    {
                        "question": "Why use url_for() together with redirect()?",
                        "answer": "url_for() dynamically looks up the route path from its Python function name so links never break if route URLs change, and redirect() instructs the browser to make a fresh GET request to that URL.",
                    },
                ],
                "practice_activities": [
                    {
                        "id": "flask-s2-ex",
                        "type": "reflection",
                        "title": "Practical Exercise (Section 2)",
                        "prompt": (
                            "Add a '/students/course/<string:course_name>' route in app.py that filters STUDENTS matching that course "
                            "case-insensitively and returns 404 if none match."
                        ),
                    }
                ],
            },
        },
    },
    # ------------------------------------------------------------------
    # SECTION 3
    # ------------------------------------------------------------------
    {
        "order_index": 3,
        "title": "Section 3: HTML Templates & Jinja2",
        "slug": "section-3-html-templates-jinja2",
        "summary": (
            "Separate Python logic from clean HTML using render_template(), Jinja2 variables/loops/conditions, "
            "base template inheritance, static CSS styling, and build a dynamic Student Dashboard."
        ),
        "step": {
            "title": "HTML Templates, Jinja2 Inheritance, Static CSS & Dashboard",
            "order_index": 1,
            "points_reward": 25,
            "learning_objective": (
                "Replace raw HTML strings with clean Jinja2 templates using render_template(), {% extends %}, "
                "{% for %}, {% if %}, and static CSS files to render the Student Management Dashboard."
            ),
            "practical_instructions": (
                "Create templates/base.html, templates/dashboard.html, and static/css/style.css inside "
                "student-management-system/, and update app.py to render the styled Student Dashboard."
            ),
            "step_by_step_guide": [
                "Inside 'student-management-system/', create two folders: 'templates' and 'static/css'.",
                "Create 'templates/base.html' with shared navbar, flash/title blocks, and linked 'url_for(\"static\", filename=\"css/style.css\")'.",
                "Create 'templates/dashboard.html' extending 'base.html' to display student KPI cards, status badges ({% if %}), and a dynamic student table ({% for %}).",
                "Create 'static/css/style.css' for clean enterprise styling.",
                "Update 'app.py' to use render_template('dashboard.html', students=STUDENTS, stats=...) and run the app.",
            ],
            "ide_instructions": (
                "Folder layout: student-management-system/{app.py, templates/{base.html, dashboard.html}, static/css/style.css}."
            ),
            "expected_output": (
                "Browser at http://127.0.0.1:5000 renders the styled Student Management Dashboard "
                "with Active/Pending badges, summary counts, and CSS loaded from /static/css/style.css."
            ),
            "code_snippets": [
                {
                    "title": "1. Base Layout Template (Inheritance Parent)",
                    "language": "html",
                    "filename": "base.html",
                    "folder_path": "student-management-system/templates/",
                    "runnable": False,
                    "code": (
                        "<!DOCTYPE html>\n"
                        "<html lang=\"en\">\n"
                        "<head>\n"
                        "  <meta charset=\"UTF-8\">\n"
                        "  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n"
                        "  <title>{% block title %}Student Management System{% endblock %}</title>\n"
                        "  <link rel=\"stylesheet\" href=\"{{ url_for('static', filename='css/style.css') }}\">\n"
                        "</head>\n"
                        "<body>\n"
                        "  <header class=\"topbar\">\n"
                        "    <div class=\"container topbar-inner\">\n"
                        "      <a class=\"brand\" href=\"{{ url_for('dashboard') }}\">CodexPetra SMS</a>\n"
                        "      <nav class=\"nav-links\">\n"
                        "        <a href=\"{{ url_for('dashboard') }}\">Dashboard</a>\n"
                        "      </nav>\n"
                        "    </div>\n"
                        "  </header>\n"
                        "  <main class=\"container\">\n"
                        "    {% block content %}{% endblock %}\n"
                        "  </main>\n"
                        "</body>\n"
                        "</html>\n"
                    ),
                    "explanation": "base.html defines the shared navbar and stylesheet once. Child templates fill {% block title %} and {% block content %}.",
                },
                {
                    "title": "2. Dynamic Student Dashboard Template",
                    "language": "html",
                    "filename": "dashboard.html",
                    "folder_path": "student-management-system/templates/",
                    "runnable": False,
                    "code": (
                        "{% extends 'base.html' %}\n"
                        "{% block title %}Dashboard · Student Management System{% endblock %}\n\n"
                        "{% block content %}\n"
                        "<section class=\"card\">\n"
                        "  <h1>Student Dashboard</h1>\n"
                        "  <p class=\"muted\">Total Enrolled: <strong>{{ stats.total }}</strong> · Active: <strong>{{ stats.active }}</strong></p>\n\n"
                        "  {% if students %}\n"
                        "  <table class=\"table\">\n"
                        "    <thead>\n"
                        "      <tr><th>ID</th><th>Name</th><th>Course</th><th>Status</th></tr>\n"
                        "    </thead>\n"
                        "    <tbody>\n"
                        "      {% for student in students %}\n"
                        "      <tr>\n"
                        "        <td>#{{ student.id }}</td>\n"
                        "        <td><strong>{{ student.name }}</strong></td>\n"
                        "        <td>{{ student.course }}</td>\n"
                        "        <td>\n"
                        "          {% if student.active %}\n"
                        "            <span class=\"badge badge-ok\">Active</span>\n"
                        "          {% else %}\n"
                        "            <span class=\"badge badge-warn\">Pending</span>\n"
                        "          {% endif %}\n"
                        "        </td>\n"
                        "      </tr>\n"
                        "      {% endfor %}\n"
                        "    </tbody>\n"
                        "  </table>\n"
                        "  {% else %}\n"
                        "    <p>No students found.</p>\n"
                        "  {% endif %}\n"
                        "</section>\n"
                        "{% endblock %}\n"
                    ),
                    "explanation": "Demonstrates Jinja2 {% extends %}, {{ variables }}, {% if %} branching, and {% for %} iteration over the Python students list.",
                },
                {
                    "title": "3. Static Stylesheet",
                    "language": "css",
                    "filename": "style.css",
                    "folder_path": "student-management-system/static/css/",
                    "runnable": False,
                    "code": (
                        "body { font-family: system-ui, sans-serif; background: #f8fafc; color: #0f172a; margin: 0; }\n"
                        ".container { max-width: 960px; margin: 0 auto; padding: 20px; }\n"
                        ".topbar { background: #12131a; color: #fff; }\n"
                        ".topbar-inner { display: flex; align-items: center; justify-content: space-between; }\n"
                        ".brand { color: #fff; font-weight: 700; text-decoration: none; }\n"
                        ".nav-links a { color: #e2e8f0; text-decoration: none; margin-left: 16px; font-size: 14px; }\n"
                        ".card { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; }\n"
                        ".table { width: 100%; border-collapse: collapse; margin-top: 16px; }\n"
                        ".table th, .table td { text-align: left; padding: 10px 12px; border-bottom: 1px solid #e2e8f0; }\n"
                        ".badge { padding: 3px 8px; border-radius: 6px; font-size: 12px; font-weight: 600; }\n"
                        ".badge-ok { background: #dcfce7; color: #166534; }\n"
                        ".badge-warn { background: #fef3c7; color: #92400e; }\n"
                        ".muted { color: #475569; }\n"
                    ),
                },
                {
                    "title": "4. Render Dashboard from app.py",
                    "language": "python",
                    "filename": "app.py",
                    "folder_path": "student-management-system/",
                    "runnable": False,
                    "code": (
                        "from flask import Flask, render_template\n\n"
                        "app = Flask(__name__)\n\n"
                        "STUDENTS = [\n"
                        "    {'id': 1, 'name': 'Aarav Sharma', 'course': 'Python & Flask', 'active': True},\n"
                        "    {'id': 2, 'name': 'Riya Verma', 'course': 'Data Science', 'active': True},\n"
                        "    {'id': 3, 'name': 'Karan Mehta', 'course': 'SQL & BI', 'active': False},\n"
                        "]\n\n\n"
                        "@app.route('/')\n"
                        "def dashboard():\n"
                        "    stats = {\n"
                        "        'total': len(STUDENTS),\n"
                        "        'active': sum(1 for s in STUDENTS if s['active']),\n"
                        "    }\n"
                        "    return render_template('dashboard.html', students=STUDENTS, stats=stats)\n\n\n"
                        "if __name__ == '__main__':\n"
                        "    app.run(debug=True)\n"
                    ),
                },
            ],
            "common_errors": [
                {
                    "error": "jinja2.exceptions.TemplateNotFound: dashboard.html",
                    "cause": "Folder was misspelled (e.g. 'template' instead of 'templates') or located outside the folder containing app.py.",
                    "fix": "Ensure the folder is named exactly 'templates/' right inside 'student-management-system/'.",
                },
                {
                    "error": "CSS changes in static/css/style.css do not appear in browser",
                    "cause": "Browser cached the old stylesheet or static folder wasn't linked with url_for('static', filename=...).",
                    "fix": "Use Ctrl+Shift+R (hard reload) and verify <link href=\"{{ url_for('static', filename='css/style.css') }}\">.",
                },
            ],
            "lesson_data": {
                "project_milestone": "Student Management System — Stage 3: Jinja2 Template Inheritance, Static CSS & Student Dashboard",
                "topics_covered": [
                    "HTML templates",
                    "render_template()",
                    "Jinja2 variables",
                    "Conditions and loops",
                    "Template inheritance",
                    "Static files",
                    "Dynamic student dashboard",
                ],
                "simple_explanation": [
                    "Writing HTML strings inside Python routes gets messy fast. Flask automatically searches a 'templates/' directory and compiles HTML files with Jinja2 when you call render_template().",
                    "Jinja2 lets you pass Python dictionaries and lists directly into HTML: {{ student.name }} prints values, {% if %} handles conditions, and {% for %} loops through collections.",
                    "Template inheritance ({% extends 'base.html' %}) prevents copying your header, navbar, and CSS links into every HTML file.",
                    "Static assets like CSS, JS, and images live inside 'static/' and must be linked using url_for('static', filename='css/style.css').",
                ],
                "important_notes": [
                    "Flask expects exact folder names: 'templates/' and 'static/' adjacent to app.py.",
                    "Jinja2 automatically escapes HTML inside {{ ... }} variables to help protect against XSS attacks.",
                    "Every template inheriting base.html should put '{% extends \"base.html\" %}' on line 1.",
                ],
                "real_world_example": {
                    "title": "Reusable Layout Across 10+ Pages",
                    "scenario": (
                        "In the Student Management System, Dashboard, Add Student, Edit Student, and Login pages all "
                        "share the exact same top navigation bar and typography because they extend one 'templates/base.html'."
                    ),
                    "code": "{% extends 'base.html' %}\n{% block content %}...{% endblock %}",
                    "output": "Consistent header and CSS loaded across all views.",
                },
                "terminal_commands": [
                    {
                        "title": "Create Templates & Static Folders and Run Server",
                        "folder": "student-management-system/",
                        "command": "mkdir templates\nmkdir -p static/css\npython app.py",
                        "expected_output": "GET /static/css/style.css HTTP/1.1 200\nGET / HTTP/1.1 200",
                        "explanation": "On Windows PowerShell use 'mkdir static\\css' if '-p' isn't used, then run python app.py.",
                    }
                ],
                "interview_questions": [
                    {
                        "question": "What is Jinja2 in Flask and how do you use variables, loops, and conditions?",
                        "answer": "Jinja2 is Flask's server-side templating engine. Variables are printed with {{ var }}, while conditions ({% if ... %}) and loops ({% for x in items %}) use {% ... %} block tags.",
                    },
                    {
                        "question": "How does template inheritance work in Jinja2?",
                        "answer": "A parent base.html defines reusable page chrome with named {% block content %}{% endblock %} placeholders, and child templates use {% extends 'base.html' %} to override only those blocks.",
                    },
                    {
                        "question": "Why link CSS files via url_for('static', filename='...') instead of '/static/...'?",
                        "answer": "Using url_for('static', ...) guarantees the correct static URL prefix even if the app is mounted under a subpath or Blueprint.",
                    },
                ],
                "practice_activities": [
                    {
                        "id": "flask-s3-ex",
                        "type": "reflection",
                        "title": "Practical Exercise (Section 3)",
                        "prompt": (
                            "Add an 'email' field to each student dictionary in app.py and display an Email column in templates/dashboard.html using Jinja2."
                        ),
                    }
                ],
            },
        },
    },
    # ------------------------------------------------------------------
    # SECTION 4
    # ------------------------------------------------------------------
    {
        "order_index": 4,
        "title": "Section 4: Forms & Request Handling",
        "slug": "section-4-forms-request-handling",
        "summary": (
            "Build HTML POST forms, safely read and validate input via request.form, configure app.secret_key, "
            "and display user-friendly flash() messages in the Student Management System."
        ),
        "step": {
            "title": "HTML Forms, Validation, Flash Messages & Add Student Flow",
            "order_index": 1,
            "points_reward": 25,
            "learning_objective": (
                "Handle HTML POST forms with request.form, validate inputs cleanly on the backend, show success/error "
                "notifications using flash(), and build the Add Student page for the Student Management System."
            ),
            "practical_instructions": (
                "Add flashed alert support to templates/base.html, create templates/add_student.html, add a navigation "
                "link to Add Student, and implement GET/POST validation in student-management-system/app.py."
            ),
            "step_by_step_guide": [
                "Update 'templates/base.html' to loop over get_flashed_messages(with_categories=true) and add an '+ Add Student' nav link.",
                "Create 'templates/add_student.html' with method='POST' and inputs matching Python keys: name, email, course.",
                "Set app.secret_key in 'app.py' so session-backed flash() messages work.",
                "Implement '/students/add' checking required fields, valid email ('@'), and duplicate email checks before appending and calling flash('Student added successfully!', 'success').",
                "Test submitting empty/invalid inputs to see error flashes, then submit valid student details.",
            ],
            "ide_instructions": (
                "Files: student-management-system/app.py, templates/base.html, templates/add_student.html."
            ),
            "expected_output": (
                "Invalid email -> stays on form with red flash alert: 'Please enter a valid email address.'\n"
                "Valid submit -> redirects to Dashboard with green flash alert: 'Student added successfully!'"
            ),
            "code_snippets": [
                {
                    "title": "1. Updated base.html with Flash Message Alerts",
                    "language": "html",
                    "filename": "base.html",
                    "folder_path": "student-management-system/templates/",
                    "runnable": False,
                    "code": (
                        "<!DOCTYPE html>\n"
                        "<html lang=\"en\">\n"
                        "<head>\n"
                        "  <meta charset=\"UTF-8\">\n"
                        "  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n"
                        "  <title>{% block title %}Student Management System{% endblock %}</title>\n"
                        "  <link rel=\"stylesheet\" href=\"{{ url_for('static', filename='css/style.css') }}\">\n"
                        "</head>\n"
                        "<body>\n"
                        "  <header class=\"topbar\">\n"
                        "    <div class=\"container topbar-inner\">\n"
                        "      <a class=\"brand\" href=\"{{ url_for('dashboard') }}\">CodexPetra SMS</a>\n"
                        "      <nav class=\"nav-links\">\n"
                        "        <a href=\"{{ url_for('dashboard') }}\">Dashboard</a>\n"
                        "        <a href=\"{{ url_for('add_student') }}\">+ Add Student</a>\n"
                        "      </nav>\n"
                        "    </div>\n"
                        "  </header>\n"
                        "  <main class=\"container\">\n"
                        "    {% with messages = get_flashed_messages(with_categories=true) %}\n"
                        "      {% for category, msg in messages %}\n"
                        "        <div class=\"alert alert-{{ category }}\">{{ msg }}</div>\n"
                        "      {% endfor %}\n"
                        "    {% endwith %}\n"
                        "    {% block content %}{% endblock %}\n"
                        "  </main>\n"
                        "</body>\n"
                        "</html>\n"
                    ),
                },
                {
                    "title": "2. Add Student HTML Form",
                    "language": "html",
                    "filename": "add_student.html",
                    "folder_path": "student-management-system/templates/",
                    "runnable": False,
                    "code": (
                        "{% extends 'base.html' %}\n"
                        "{% block title %}Add Student · SMS{% endblock %}\n\n"
                        "{% block content %}\n"
                        "<section class=\"card\">\n"
                        "  <h1>Add New Student</h1>\n"
                        "  <form method=\"POST\" action=\"{{ url_for('add_student') }}\" class=\"form-stack\">\n"
                        "    <label>Full Name\n"
                        "      <input type=\"text\" name=\"name\" value=\"{{ form_data.get('name', '') }}\" placeholder=\"e.g. Priya Patel\" required>\n"
                        "    </label>\n"
                        "    <label>Email Address\n"
                        "      <input type=\"email\" name=\"email\" value=\"{{ form_data.get('email', '') }}\" placeholder=\"priya@example.com\" required>\n"
                        "    </label>\n"
                        "    <label>Course\n"
                        "      <input type=\"text\" name=\"course\" value=\"{{ form_data.get('course', '') }}\" placeholder=\"Python Backend Development\" required>\n"
                        "    </label>\n"
                        "    <button type=\"submit\" class=\"btn\">Save Student</button>\n"
                        "  </form>\n"
                        "</section>\n"
                        "{% endblock %}\n"
                    ),
                },
                {
                    "title": "3. Form Validation & Flash Handling in app.py",
                    "language": "python",
                    "filename": "app.py",
                    "folder_path": "student-management-system/",
                    "runnable": False,
                    "code": (
                        "from flask import Flask, flash, redirect, render_template, request, url_for\n\n"
                        "app = Flask(__name__)\n"
                        "app.secret_key = 'dev-secret-change-in-production'\n\n"
                        "STUDENTS = [\n"
                        "    {'id': 1, 'name': 'Aarav Sharma', 'email': 'aarav@example.com', 'course': 'Python & Flask', 'active': True},\n"
                        "]\n\n\n"
                        "@app.route('/')\n"
                        "def dashboard():\n"
                        "    stats = {'total': len(STUDENTS), 'active': sum(1 for s in STUDENTS if s['active'])}\n"
                        "    return render_template('dashboard.html', students=STUDENTS, stats=stats)\n\n\n"
                        "@app.route('/students/add', methods=['GET', 'POST'])\n"
                        "def add_student():\n"
                        "    if request.method == 'POST':\n"
                        "        name = request.form.get('name', '').strip()\n"
                        "        email = request.form.get('email', '').strip().lower()\n"
                        "        course = request.form.get('course', '').strip()\n\n"
                        "        if len(name) < 2:\n"
                        "            flash('Student name must be at least 2 characters.', 'error')\n"
                        "            return render_template('add_student.html', form_data=request.form)\n"
                        "        if '@' not in email or '.' not in email:\n"
                        "            flash('Please enter a valid email address.', 'error')\n"
                        "            return render_template('add_student.html', form_data=request.form)\n"
                        "        if any(s['email'] == email for s in STUDENTS):\n"
                        "            flash('A student with this email already exists.', 'error')\n"
                        "            return render_template('add_student.html', form_data=request.form)\n\n"
                        "        STUDENTS.append({\n"
                        "            'id': len(STUDENTS) + 1,\n"
                        "            'name': name,\n"
                        "            'email': email,\n"
                        "            'course': course or 'Flask Backend',\n"
                        "            'active': True,\n"
                        "        })\n"
                        "        flash(f'{name} added to Student Management System!', 'success')\n"
                        "        return redirect(url_for('dashboard'))\n\n"
                        "    return render_template('add_student.html', form_data={})\n\n\n"
                        "if __name__ == '__main__':\n"
                        "    app.run(debug=True)\n"
                    ),
                },
            ],
            "common_errors": [
                {
                    "error": "RuntimeError: The session is unavailable because no secret key was set.",
                    "cause": "flash() stores one-time alerts inside Flask's signed cookie session, which requires app.secret_key.",
                    "fix": "Set app.secret_key = 'your-secret-key' (or read from os.environ.get('SECRET_KEY')).",
                },
                {
                    "error": "werkzeug.exceptions.BadRequestKeyError: 400 Bad Request: KeyError: 'name'",
                    "cause": "HTML <input> was missing name=\"name\", or Python accessed request.form['name'] instead of request.form.get('name').",
                    "fix": "Ensure every <input> has a matching name='...' attribute and prefer request.form.get('field', '').",
                },
            ],
            "lesson_data": {
                "project_milestone": "Student Management System — Stage 4: Validated Add Student Form & Flash Feedback",
                "topics_covered": [
                    "HTML forms",
                    "Form methods",
                    "request.form",
                    "Form validation",
                    "Flash messages",
                    "Add student form",
                ],
                "simple_explanation": [
                    "HTML <form method=\"POST\"> sends user inputs to Flask inside the HTTP body. Every input element MUST carry a 'name' attribute because Flask uses that name as the key in request.form.",
                    "Never rely solely on HTML attributes like 'required' — users or scripts can bypass browser checks, so always validate lengths, email format, and duplicates in Flask before saving.",
                    "Flask's flash(message, category) displays a temporary one-time alert on the very next rendered page and automatically disappears afterward using the signed session cookie.",
                ],
                "important_notes": [
                    "Always add CSS classes .alert-success and .alert-error plus .form-stack in style.css so alerts and forms look clean.",
                    "Using form_data=request.form preserves typed input whenever validation fails so the student does not lose everything they typed.",
                ],
                "real_world_example": {
                    "title": "Preventing Duplicate Student Registrations",
                    "scenario": (
                        "When submitting a student form with an email that already exists, Flask catches it on the server, "
                        "flashes a clear warning banner, and keeps the form inputs filled so the coordinator can correct just the email."
                    ),
                    "code": "flash('A student with this email already exists.', 'error')",
                    "output": "Alert banner displayed right above the form.",
                },
                "terminal_commands": [
                    {
                        "title": "Add Form CSS Helpers & Run Server",
                        "folder": "student-management-system/",
                        "command": "python app.py",
                        "expected_output": "POST /students/add HTTP/1.1 302 -> GET / HTTP/1.1 200",
                        "explanation": "Open http://127.0.0.1:5000/students/add and test both invalid and valid form submissions.",
                    }
                ],
                "interview_questions": [
                    {
                        "question": "How does request.form differ from request.args in Flask?",
                        "answer": "request.form holds key-value pairs submitted via HTTP POST form bodies, while request.args holds URL query string parameters from GET requests (such as ?q=flask).",
                    },
                    {
                        "question": "Why does flash() require app.secret_key to be configured?",
                        "answer": "Flashed messages are stored in Flask's cookie-based session between the POST redirect and the next GET response, and Flask refuses to write session cookies without a secret_key for cryptographic signing.",
                    },
                    {
                        "question": "Why should backend validation still exist even if HTML has required and type='email'?",
                        "answer": "Client-side HTML validation can easily be skipped via DevTools or curl requests; backend validation protects data integrity inside the server.",
                    },
                ],
                "practice_activities": [
                    {
                        "id": "flask-s4-ex",
                        "type": "reflection",
                        "title": "Practical Exercise (Section 4)",
                        "prompt": (
                            "Extend static/css/style.css with clean styles for .alert-success, .alert-error, .form-stack, and .btn, "
                            "then validate that 'course' is non-empty before saving."
                        ),
                    }
                ],
            },
        },
    },
    # ------------------------------------------------------------------
    # SECTION 5
    # ------------------------------------------------------------------
    {
        "order_index": 5,
        "title": "Section 5: Database & CRUD Operations",
        "slug": "section-5-database-crud-operations",
        "summary": (
            "Connect SQLite to Flask, write safe parameterized SQL queries, and implement persistent Create, Read, "
            "Update, and Delete (CRUD) operations for Student Records Management."
        ),
        "step": {
            "title": "SQLite Integration, Parameterized Queries & Full Student CRUD",
            "order_index": 1,
            "points_reward": 30,
            "learning_objective": (
                "Persist Student Management System records in a real SQLite database using db.py helpers, "
                "parameterized SQL queries (preventing SQL injection), and Create/Read/Update/Delete routes."
            ),
            "practical_instructions": (
                "Create student-management-system/db.py to initialize students.db, create templates/edit_student.html, "
                "and update dashboard.html + app.py with full persistent SQLite CRUD (Add, List, Edit, Delete)."
            ),
            "step_by_step_guide": [
                "Create 'student-management-system/db.py' with get_db() (setting sqlite3.Row so columns work like dictionaries) and init_db().",
                "Call init_db() when app.py starts so 'students.db' and the 'students' table are created automatically.",
                "Update Dashboard '/' to query 'SELECT * FROM students ORDER BY id DESC'.",
                "Update '/students/add' to run parameterized 'INSERT INTO students (name, email, course) VALUES (?, ?, ?)'.",
                "Create 'templates/edit_student.html' and routes '/students/<int:student_id>/edit' (UPDATE) and '/students/<int:student_id>/delete' (POST DELETE).",
                "Restart Flask, add/edit/delete a student, restart Flask again, and verify the records stay saved in students.db!",
            ],
            "ide_instructions": (
                "Files: student-management-system/{db.py, app.py, templates/dashboard.html, templates/edit_student.html}."
            ),
            "expected_output": (
                "students.db created automatically.\n"
                "All added/updated students survive server restarts!"
            ),
            "code_snippets": [
                {
                    "title": "1. SQLite Connection & Schema Helper",
                    "language": "python",
                    "filename": "db.py",
                    "folder_path": "student-management-system/",
                    "runnable": False,
                    "code": (
                        "import sqlite3\n"
                        "from pathlib import Path\n\n"
                        "DB_PATH = Path(__file__).resolve().parent / 'students.db'\n\n\n"
                        "def get_db():\n"
                        "    conn = sqlite3.connect(DB_PATH)\n"
                        "    # sqlite3.Row allows accessing columns by name like row['email']\n"
                        "    conn.row_factory = sqlite3.Row\n"
                        "    return conn\n\n\n"
                        "def init_db():\n"
                        "    with get_db() as conn:\n"
                        "        conn.execute(\n"
                        "            '''\n"
                        "            CREATE TABLE IF NOT EXISTS students (\n"
                        "                id INTEGER PRIMARY KEY AUTOINCREMENT,\n"
                        "                name TEXT NOT NULL,\n"
                        "                email TEXT NOT NULL UNIQUE,\n"
                        "                course TEXT NOT NULL,\n"
                        "                active INTEGER NOT NULL DEFAULT 1,\n"
                        "                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP\n"
                        "            )\n"
                        "            '''\n"
                        "        )\n"
                        "        conn.commit()\n"
                    ),
                },
                {
                    "title": "2. Edit Student Template",
                    "language": "html",
                    "filename": "edit_student.html",
                    "folder_path": "student-management-system/templates/",
                    "runnable": False,
                    "code": (
                        "{% extends 'base.html' %}\n"
                        "{% block title %}Edit Student · SMS{% endblock %}\n\n"
                        "{% block content %}\n"
                        "<section class=\"card\">\n"
                        "  <h1>Edit Student #{{ student.id }}</h1>\n"
                        "  <form method=\"POST\" class=\"form-stack\">\n"
                        "    <label>Full Name\n"
                        "      <input type=\"text\" name=\"name\" value=\"{{ student.name }}\" required>\n"
                        "    </label>\n"
                        "    <label>Email\n"
                        "      <input type=\"email\" name=\"email\" value=\"{{ student.email }}\" required>\n"
                        "    </label>\n"
                        "    <label>Course\n"
                        "      <input type=\"text\" name=\"course\" value=\"{{ student.course }}\" required>\n"
                        "    </label>\n"
                        "    <label>\n"
                        "      <input type=\"checkbox\" name=\"active\" {% if student.active %}checked{% endif %}> Active Student\n"
                        "    </label>\n"
                        "    <button type=\"submit\" class=\"btn\">Update Student</button>\n"
                        "  </form>\n"
                        "</section>\n"
                        "{% endblock %}\n"
                    ),
                },
                {
                    "title": "3. Persistent SQLite CRUD Routes in app.py",
                    "language": "python",
                    "filename": "app.py",
                    "folder_path": "student-management-system/",
                    "runnable": False,
                    "code": (
                        "import sqlite3\n"
                        "from flask import Flask, flash, redirect, render_template, request, url_for\n"
                        "from db import get_db, init_db\n\n"
                        "app = Flask(__name__)\n"
                        "app.secret_key = 'dev-secret-change-in-production'\n"
                        "init_db()\n\n\n"
                        "@app.route('/')\n"
                        "def dashboard():\n"
                        "    with get_db() as conn:\n"
                        "        students = conn.execute('SELECT * FROM students ORDER BY id DESC').fetchall()\n"
                        "    stats = {'total': len(students), 'active': sum(1 for s in students if s['active'])}\n"
                        "    return render_template('dashboard.html', students=students, stats=stats)\n\n\n"
                        "@app.route('/students/add', methods=['GET', 'POST'])\n"
                        "def add_student():\n"
                        "    if request.method == 'POST':\n"
                        "        name = request.form.get('name', '').strip()\n"
                        "        email = request.form.get('email', '').strip().lower()\n"
                        "        course = request.form.get('course', '').strip()\n"
                        "        if not name or '@' not in email or not course:\n"
                        "            flash('Name, valid email, and course are required.', 'error')\n"
                        "            return render_template('add_student.html', form_data=request.form)\n"
                        "        try:\n"
                        "            with get_db() as conn:\n"
                        "                conn.execute(\n"
                        "                    'INSERT INTO students (name, email, course) VALUES (?, ?, ?)',\n"
                        "                    (name, email, course),\n"
                        "                )\n"
                        "                conn.commit()\n"
                        "            flash('Student created in SQLite database!', 'success')\n"
                        "            return redirect(url_for('dashboard'))\n"
                        "        except sqlite3.IntegrityError:\n"
                        "            flash('Email already registered.', 'error')\n"
                        "            return render_template('add_student.html', form_data=request.form)\n"
                        "    return render_template('add_student.html', form_data={})\n\n\n"
                        "@app.route('/students/<int:student_id>/edit', methods=['GET', 'POST'])\n"
                        "def edit_student(student_id):\n"
                        "    with get_db() as conn:\n"
                        "        student = conn.execute('SELECT * FROM students WHERE id = ?', (student_id,)).fetchone()\n"
                        "    if not student:\n"
                        "        flash('Student not found.', 'error')\n"
                        "        return redirect(url_for('dashboard'))\n"
                        "    if request.method == 'POST':\n"
                        "        name = request.form.get('name', '').strip()\n"
                        "        email = request.form.get('email', '').strip().lower()\n"
                        "        course = request.form.get('course', '').strip()\n"
                        "        active = 1 if request.form.get('active') else 0\n"
                        "        with get_db() as conn:\n"
                        "            conn.execute(\n"
                        "                'UPDATE students SET name = ?, email = ?, course = ?, active = ? WHERE id = ?',\n"
                        "                (name, email, course, active, student_id),\n"
                        "            )\n"
                        "            conn.commit()\n"
                        "        flash('Student updated!', 'success')\n"
                        "        return redirect(url_for('dashboard'))\n"
                        "    return render_template('edit_student.html', student=student)\n\n\n"
                        "@app.route('/students/<int:student_id>/delete', methods=['POST'])\n"
                        "def delete_student(student_id):\n"
                        "    with get_db() as conn:\n"
                        "        conn.execute('DELETE FROM students WHERE id = ?', (student_id,))\n"
                        "        conn.commit()\n"
                        "    flash('Student deleted.', 'success')\n"
                        "    return redirect(url_for('dashboard'))\n\n\n"
                        "if __name__ == '__main__':\n"
                        "    app.run(debug=True)\n"
                    ),
                },
            ],
            "common_errors": [
                {
                    "error": "sqlite3.ProgrammingError: Incorrect number of bindings supplied",
                    "cause": "Passing (student_id) without a trailing comma passes an int instead of a 1-element tuple.",
                    "fix": "Always include the trailing comma for single parameters: (student_id,).",
                },
                {
                    "error": "Data written with INSERT disappears after exiting script",
                    "cause": "conn.commit() was forgotten after INSERT/UPDATE/DELETE.",
                    "fix": "Always call conn.commit() inside your database helper after write queries.",
                },
            ],
            "lesson_data": {
                "project_milestone": "Student Management System — Stage 5: Persistent SQLite Database & Full CRUD",
                "topics_covered": [
                    "Database fundamentals",
                    "SQLite",
                    "Database connection",
                    "SQL queries",
                    "Create, Read, Update and Delete",
                    "Parameterized queries",
                    "Student records management",
                ],
                "simple_explanation": [
                    "Python lists in memory reset every time Flask restarts. Relational databases store rows permanently on disk inside structured tables.",
                    "SQLite ships built into Python's standard library (sqlite3) as a single zero-config file (students.db), making it ideal for local development and small production tools.",
                    "CRUD stands for Create (INSERT), Read (SELECT), Update (UPDATE), and Delete (DELETE) — the 4 core operations behind almost every backend application.",
                    "Always pass user values via '?' parameterized placeholders like conn.execute('... WHERE id = ?', (student_id,)) — never concatenate strings into SQL, which opens your app to SQL Injection attacks.",
                ],
                "important_notes": [
                    "Always check IntegrityError when a UNIQUE email column rejects duplicate inserts.",
                    "Delete routes should use POST forms (<form method='POST'>) rather than plain GET links so crawlers or pre-fetchers never delete records accidentally.",
                ],
                "comparison_table": {
                    "headers": ["CRUD Operation", "HTTP Method", "SQL Statement", "Flask Route"],
                    "rows": [
                        ["Create", "POST", "INSERT INTO students (...) VALUES (?, ?, ?)", "/students/add"],
                        ["Read", "GET", "SELECT * FROM students ORDER BY id DESC", "/"],
                        ["Update", "POST", "UPDATE students SET ... WHERE id = ?", "/students/<id>/edit"],
                        ["Delete", "POST", "DELETE FROM students WHERE id = ?", "/students/<id>/delete"],
                    ],
                },
                "real_world_example": {
                    "title": "Why Parameterized Queries Stop SQL Injection",
                    "scenario": (
                        "If an attacker types \"' OR '1'='1\" into a search box and your code uses f-strings, SQL treats it as code and leaks every row. "
                        "Using '?' parameters forces SQLite to treat the entire input strictly as harmless text data."
                    ),
                    "code": "conn.execute('SELECT * FROM students WHERE email = ?', (email,))",
                    "output": "Safe parameterized execution.",
                },
                "terminal_commands": [
                    {
                        "title": "Inspect SQLite Table from Python",
                        "folder": "student-management-system/",
                        "command": "python -c \"import db; db.init_db(); print('DB ready:', db.DB_PATH)\"\npython app.py",
                        "expected_output": "DB ready: .../student-management-system/students.db",
                        "explanation": "Initializes students.db and runs the full CRUD Flask server.",
                    }
                ],
                "interview_questions": [
                    {
                        "question": "What does CRUD stand for and how does it map to SQL and HTTP?",
                        "answer": "Create (INSERT / POST), Read (SELECT / GET), Update (UPDATE / POST or PUT-PATCH), and Delete (DELETE / POST or DELETE).",
                    },
                    {
                        "question": "Why are parameterized SQL queries critical in Flask?",
                        "answer": "They bind user inputs as literal values via '?' placeholders rather than raw SQL syntax, completely preventing SQL injection vulnerabilities.",
                    },
                    {
                        "question": "When is SQLite good vs when should you move to PostgreSQL?",
                        "answer": "SQLite excels for local development, learning, and low-concurrency embedded apps with zero setup. PostgreSQL is better for multi-worker web traffic, concurrent writes, and cloud production scaling.",
                    },
                ],
                "practice_activities": [
                    {
                        "id": "flask-s5-ex",
                        "type": "reflection",
                        "title": "Practical Exercise (Section 5)",
                        "prompt": (
                            "Add Edit and Delete action buttons to each student row in templates/dashboard.html linking to "
                            "url_for('edit_student', student_id=student.id) and posting to url_for('delete_student', student_id=student.id)."
                        ),
                    }
                ],
            },
        },
    },
    # ------------------------------------------------------------------
    # SECTION 6
    # ------------------------------------------------------------------
    {
        "order_index": 6,
        "title": "Section 6: Authentication & Project Structure",
        "slug": "section-6-authentication-project-structure",
        "summary": (
            "Add secure login/logout with Werkzeug password hashing, Flask sessions & cookies, protected routes "
            "(@login_required), and refactor the Student Management System using clean Flask Blueprints."
        ),
        "step": {
            "title": "Sessions, Password Hashing, Protected Routes & Blueprints",
            "order_index": 1,
            "points_reward": 30,
            "learning_objective": (
                "Implement secure user authentication using password hashing, Flask sessions, a custom @login_required "
                "decorator, and modular Blueprints inside the Student Management System."
            ),
            "practical_instructions": (
                "Upgrade db.py to include a 'users' table, organize routes into routes/auth.py (auth_bp) and "
                "routes/students.py (students_bp), build templates/login.html, and protect dashboard/CRUD routes."
            ),
            "step_by_step_guide": [
                "Update 'db.py' to create the 'users' table and seed a default coordinator user using generate_password_hash().",
                "Create 'routes/__init__.py', 'routes/auth.py' (with @login_required, /login, /logout using check_password_hash & session), and 'routes/students.py' (protected CRUD routes).",
                "Create 'templates/login.html' and add Login/Logout links in 'templates/base.html'.",
                "Keep 'app.py' slim by registering auth_bp and students_bp via app.register_blueprint().",
                "Verify visiting '/' while logged out redirects you to '/login', and logging in reveals the full Student Dashboard.",
            ],
            "ide_instructions": (
                "Folder layout: student-management-system/{app.py, db.py, routes/{__init__.py, auth.py, students.py}, templates/login.html}."
            ),
            "expected_output": (
                "GET / (logged out) -> 302 Redirect -> /login\n"
                "POST /login (valid password) -> session['user_id'] set -> Redirects to Student Dashboard!"
            ),
            "code_snippets": [
                {
                    "title": "1. Auth Blueprint & @login_required Decorator",
                    "language": "python",
                    "filename": "auth.py",
                    "folder_path": "student-management-system/routes/",
                    "runnable": False,
                    "code": (
                        "from functools import wraps\n"
                        "from flask import Blueprint, flash, redirect, render_template, request, session, url_for\n"
                        "from werkzeug.security import check_password_hash\n"
                        "from db import get_db\n\n"
                        "auth_bp = Blueprint('auth', __name__)\n\n\n"
                        "def login_required(view_func):\n"
                        "    @wraps(view_func)\n"
                        "    def wrapper(*args, **kwargs):\n"
                        "        if 'user_id' not in session:\n"
                        "            flash('Please log in to continue.', 'error')\n"
                        "            return redirect(url_for('auth.login'))\n"
                        "        return view_func(*args, **kwargs)\n"
                        "    return wrapper\n\n\n"
                        "@auth_bp.route('/login', methods=['GET', 'POST'])\n"
                        "def login():\n"
                        "    if request.method == 'POST':\n"
                        "        username = request.form.get('username', '').strip()\n"
                        "        password = request.form.get('password', '')\n"
                        "        with get_db() as conn:\n"
                        "            user = conn.execute('SELECT * FROM users WHERE username = ?', (username,)).fetchone()\n"
                        "        if user and check_password_hash(user['password_hash'], password):\n"
                        "            session['user_id'] = user['id']\n"
                        "            session['username'] = user['username']\n"
                        "            session['role'] = user['role']\n"
                        "            flash(f\"Welcome back, {user['username']}!\", 'success')\n"
                        "            return redirect(url_for('students.dashboard'))\n"
                        "        flash('Invalid username or password.', 'error')\n"
                        "    return render_template('login.html')\n\n\n"
                        "@auth_bp.route('/logout')\n"
                        "def logout():\n"
                        "    session.clear()\n"
                        "    flash('You have been logged out.', 'success')\n"
                        "    return redirect(url_for('auth.login'))\n"
                    ),
                },
                {
                    "title": "2. Modular Students Blueprint (Protected)",
                    "language": "python",
                    "filename": "students.py",
                    "folder_path": "student-management-system/routes/",
                    "runnable": False,
                    "code": (
                        "import sqlite3\n"
                        "from flask import Blueprint, flash, redirect, render_template, request, url_for\n"
                        "from db import get_db\n"
                        "from routes.auth import login_required\n\n"
                        "students_bp = Blueprint('students', __name__)\n\n\n"
                        "@students_bp.route('/')\n"
                        "@login_required\n"
                        "def dashboard():\n"
                        "    with get_db() as conn:\n"
                        "        students = conn.execute('SELECT * FROM students ORDER BY id DESC').fetchall()\n"
                        "    stats = {'total': len(students), 'active': sum(1 for s in students if s['active'])}\n"
                        "    return render_template('dashboard.html', students=students, stats=stats)\n\n\n"
                        "@students_bp.route('/students/add', methods=['GET', 'POST'])\n"
                        "@login_required\n"
                        "def add_student():\n"
                        "    if request.method == 'POST':\n"
                        "        name = request.form.get('name', '').strip()\n"
                        "        email = request.form.get('email', '').strip().lower()\n"
                        "        course = request.form.get('course', '').strip()\n"
                        "        try:\n"
                        "            with get_db() as conn:\n"
                        "                conn.execute('INSERT INTO students (name, email, course) VALUES (?, ?, ?)', (name, email, course))\n"
                        "                conn.commit()\n"
                        "            flash('Student added!', 'success')\n"
                        "            return redirect(url_for('students.dashboard'))\n"
                        "        except sqlite3.IntegrityError:\n"
                        "            flash('Email already exists.', 'error')\n"
                        "    return render_template('add_student.html', form_data=request.form)\n"
                    ),
                },
                {
                    "title": "3. Slim Main app.py Registering Blueprints",
                    "language": "python",
                    "filename": "app.py",
                    "folder_path": "student-management-system/",
                    "runnable": False,
                    "code": (
                        "import os\n"
                        "from flask import Flask\n"
                        "from db import init_db\n"
                        "from routes.auth import auth_bp\n"
                        "from routes.students import students_bp\n\n\n"
                        "def create_app():\n"
                        "    app = Flask(__name__)\n"
                        "    app.secret_key = os.environ.get('SECRET_KEY', 'dev-secret-change-in-production')\n"
                        "    init_db()\n"
                        "    app.register_blueprint(auth_bp)\n"
                        "    app.register_blueprint(students_bp)\n"
                        "    return app\n\n\n"
                        "app = create_app()\n\n"
                        "if __name__ == '__main__':\n"
                        "    app.run(debug=True)\n"
                    ),
                },
            ],
            "common_errors": [
                {
                    "error": "BuildError when using url_for('dashboard') after moving routes into Blueprints",
                    "cause": "Inside a Blueprint named 'students', endpoint names gain the blueprint prefix.",
                    "fix": "Update templates to use url_for('students.dashboard'), url_for('students.add_student'), and url_for('auth.login').",
                },
                {
                    "error": "AssertionError: View function mapping is overwriting an existing endpoint function: wrapper",
                    "cause": "@wraps(view_func) was omitted from the login_required decorator.",
                    "fix": "Always decorate inner wrapper functions with '@wraps(view_func)' from functools.",
                },
            ],
            "lesson_data": {
                "project_milestone": "Student Management System — Stage 6: Authentication, Hashed Passwords & Blueprint Refactor",
                "topics_covered": [
                    "Authentication and authorization",
                    "Sessions and cookies",
                    "Login and logout",
                    "Password hashing",
                    "Protected routes",
                    "Flask project structure",
                    "Introduction to Blueprints",
                ],
                "simple_explanation": [
                    "Authentication confirms who a user is (checking username + hashed password at /login). Authorization controls what that logged-in user is allowed to do (e.g. only admins can delete students).",
                    "Cookies are small key-value data stored inside the browser. Flask's 'session' stores user login state inside an HTTP cookie cryptographically signed with app.secret_key so users cannot forge their user_id.",
                    "Never store plain-text passwords in SQLite. Always hash passwords before storing using generate_password_hash() and verify them on login using check_password_hash().",
                    "As projects grow, putting every route in one app.py becomes hard to maintain. Flask Blueprints split your backend into focused modules (routes/auth.py, routes/students.py) registered inside create_app().",
                ],
                "important_notes": [
                    "Remember to add 'users' table creation and a default hashed admin account (e.g. username='admin', password='Admin@123') inside db.py init_db().",
                    "Blueprint url_for calls always use '<blueprint_name>.<function_name>' (e.g. url_for('auth.logout')).",
                ],
                "comparison_table": {
                    "headers": ["Concept", "Authentication", "Authorization"],
                    "rows": [
                        ["Core Question", "Who are you?", "What are you allowed to access?"],
                        ["Occurs When", "At Login (/login)", "On every protected request / role check"],
                        ["Flask Mechanism", "check_password_hash() + session['user_id']", "@login_required + session.get('role') == 'admin'"],
                    ],
                },
                "real_world_example": {
                    "title": "Protecting Student Operations Behind Login",
                    "scenario": (
                        "Unauthenticated visitors opening http://127.0.0.1:5000/students/add are automatically redirected "
                        "to /login by @login_required. After signing in with valid hashed credentials, session['user_id'] unlocks the dashboard."
                    ),
                    "code": "@students_bp.route('/')\n@login_required\ndef dashboard(): ...",
                    "output": "Protected access verified via Flask session.",
                },
                "terminal_commands": [
                    {
                        "title": "Create Modular Routes Folder & Verify Auth Flow",
                        "folder": "student-management-system/",
                        "command": "mkdir routes\npython app.py",
                        "expected_output": "127.0.0.1 - \"GET / HTTP/1.1\" 302 -> Redirect to /login",
                        "explanation": "Add routes/__init__.py, routes/auth.py, and routes/students.py, then test login & protected routes.",
                    }
                ],
                "interview_questions": [
                    {
                        "question": "Explain the difference between Sessions and Cookies in Flask.",
                        "answer": "Cookies are data stored in the client browser and sent on every HTTP request. Flask's default session is a cryptographically signed cookie using SECRET_KEY so clients can read/carry it safely without altering its contents.",
                    },
                    {
                        "question": "Why is password hashing used instead of encryption?",
                        "answer": "Encryption is two-way (can be decrypted if the key leaks). Hashing with a salt is one-way; you never recover the original password and instead hash incoming attempts via check_password_hash().",
                    },
                    {
                        "question": "What are Flask Blueprints and why do real-world teams use them?",
                        "answer": "Blueprints group related routes, templates, and error handlers into reusable Python modules (such as auth and students), keeping large Flask codebases clean and maintainable.",
                    },
                ],
                "practice_activities": [
                    {
                        "id": "flask-s6-ex",
                        "type": "reflection",
                        "title": "Practical Exercise (Section 6)",
                        "prompt": (
                            "Create templates/login.html, update db.py to seed one 'admin' account with generate_password_hash, "
                            "and protect edit_student and delete_student inside routes/students.py using @login_required."
                        ),
                    }
                ],
            },
        },
    },
    # ------------------------------------------------------------------
    # SECTION 7
    # ------------------------------------------------------------------
    {
        "order_index": 7,
        "title": "Section 7: Final Project & Deployment",
        "slug": "section-7-final-project-deployment",
        "summary": (
            "Complete and test the Student Management System with custom error pages, automated Flask test_client() tests, "
            "requirements.txt, GitHub push workflow, and Gunicorn production deployment."
        ),
        "step": {
            "title": "Testing, Debugging, requirements.txt, GitHub & Deployment",
            "order_index": 1,
            "points_reward": 35,
            "learning_objective": (
                "Finalize the Student Management System with automated unit tests (app.test_client()), clean error handlers, "
                "requirements.txt, .gitignore for GitHub, and Gunicorn production configuration."
            ),
            "practical_instructions": (
                "Add a custom 404 handler in app.py, write tests/test_app.py using unittest and app.test_client(), "
                "generate requirements.txt (including gunicorn), push the complete Student Management System to GitHub, "
                "and submit your final screenshot + GitHub URL!"
            ),
            "step_by_step_guide": [
                "Add error handler '@app.errorhandler(404)' inside create_app() and create 'templates/404.html'.",
                "Create 'tests/test_app.py' testing that '/' redirects when unauthenticated, '/login' works with valid user credentials, and '/students/add' creates a student.",
                "Run automated tests locally using 'python -m unittest discover -s tests -v'.",
                "Install gunicorn ('pip install gunicorn') and freeze dependencies cleanly into 'requirements.txt'.",
                "Create '.gitignore' ignoring '.venv/', '__pycache__/', '*.db', and '.env' before running 'git init' and pushing to GitHub.",
                "Take a screenshot showing passing tests + live Student Management System dashboard and submit it along with your GitHub repository link!",
            ],
            "ide_instructions": (
                "Files: student-management-system/{app.py, tests/test_app.py, requirements.txt, .gitignore, Procfile}."
            ),
            "expected_output": (
                "test_auth_redirect_and_crud (test_app.StudentAppTestCase) ... ok\n"
                "----------------------------------------------------------------------\n"
                "Ran 2 tests in 0.04s — OK"
            ),
            "code_snippets": [
                {
                    "title": "1. Automated Integration Tests (Flask test_client)",
                    "language": "python",
                    "filename": "test_app.py",
                    "folder_path": "student-management-system/tests/",
                    "runnable": False,
                    "code": (
                        "import unittest\n"
                        "from app import create_app\n\n\n"
                        "class StudentAppTestCase(unittest.TestCase):\n"
                        "    def setUp(self):\n"
                        "        self.app = create_app()\n"
                        "        self.app.config['TESTING'] = True\n"
                        "        self.client = self.app.test_client()\n\n"
                        "    def test_protected_dashboard_redirects_when_logged_out(self):\n"
                        "        res = self.client.get('/', follow_redirects=False)\n"
                        "        self.assertEqual(res.status_code, 302)\n"
                        "        self.assertIn('/login', res.headers.get('Location', ''))\n\n"
                        "    def test_login_page_loads(self):\n"
                        "        res = self.client.get('/login')\n"
                        "        self.assertEqual(res.status_code, 200)\n"
                        "        self.assertIn(b'Login', res.data)\n\n\n"
                        "if __name__ == '__main__':\n"
                        "    unittest.main()\n"
                    ),
                    "expected_output": "Ran 2 tests in 0.03s -> OK",
                },
                {
                    "title": "2. Production requirements.txt & .gitignore",
                    "language": "text",
                    "filename": "requirements.txt",
                    "folder_path": "student-management-system/",
                    "runnable": False,
                    "code": (
                        "Flask>=3.0,<4.0\n"
                        "Werkzeug>=3.0,<4.0\n"
                        "gunicorn>=22.0,<24.0\n"
                    ),
                    "explanation": "Contains only top-level runtime dependencies plus Gunicorn for Linux/Render deployment.",
                },
                {
                    "title": "3. Render / Cloud Procfile & Git Ignore",
                    "language": "text",
                    "filename": ".gitignore",
                    "folder_path": "student-management-system/",
                    "runnable": False,
                    "code": (
                        ".venv/\n"
                        "__pycache__/\n"
                        "*.pyc\n"
                        "*.db\n"
                        ".env\n"
                    ),
                    "explanation": "Keeps virtual environments, local SQLite test files, and environment secrets out of your GitHub repository.",
                },
            ],
            "common_errors": [
                {
                    "error": "ModuleNotFoundError: No module named 'app' when running unittest",
                    "cause": "Running python tests/test_app.py directly adds 'tests/' instead of project root to sys.path.",
                    "fix": "Run from 'student-management-system/' root using: python -m unittest discover -s tests -v.",
                },
                {
                    "error": "Push rejected or bloated repository because .venv/ was committed",
                    "cause": "git add . was executed without creating a .gitignore file first.",
                    "fix": "Create .gitignore ignoring '.venv/' and '*.db' BEFORE running 'git add .'.",
                },
            ],
            "lesson_data": {
                "project_milestone": "Student Management System — Stage 7: Final Integration, Testing, GitHub Push & Cloud Deployment",
                "topics_covered": [
                    "Student Management System",
                    "Project integration",
                    "Debugging",
                    "Testing",
                    "requirements.txt",
                    "GitHub",
                    "Deployment introduction",
                ],
                "simple_explanation": [
                    "Before deploying any Flask app, test core flows automatically with app.test_client() so login redirects, 404 pages, and CRUD inserts never silently break.",
                    "Use requirements.txt so cloud platforms like Render know exactly which Python packages (Flask, Gunicorn) to install cleanly during builds.",
                    "Flask's built-in 'python app.py' server is ONLY for local debugging. In cloud production, a WSGI server such as Gunicorn ('gunicorn app:app') handles multiple concurrent users safely with SECRET_KEY loaded from environment variables.",
                ],
                "important_notes": [
                    "Always create .gitignore before your first git commit so .venv/ and secrets stay off GitHub.",
                    "Never set debug=True in production; let Gunicorn serve app:app.",
                    "Complete the Section 7 Final Knowledge Check Quiz right after completing this step!",
                ],
                "real_world_example": {
                    "title": "Deploying Student Management System on Render",
                    "scenario": (
                        "Push 'student-management-system' to GitHub, connect it to a Render Python Web Service with "
                        "Build Command 'pip install -r requirements.txt', Start Command 'gunicorn app:app', and set SECRET_KEY in Environment Variables."
                    ),
                    "code": "gunicorn app:app --bind 0.0.0.0:$PORT",
                    "output": "[INFO] Listening at: http://0.0.0.0:10000",
                },
                "terminal_commands": [
                    {
                        "title": "1. Run Automated Flask Tests",
                        "folder": "student-management-system/",
                        "command": "python -m unittest discover -s tests -v",
                        "expected_output": "OK",
                        "explanation": "Verifies login protection and routes cleanly without starting an external browser.",
                    },
                    {
                        "title": "2. Initialize Git & Push Project to GitHub",
                        "folder": "student-management-system/",
                        "command": "git init\ngit add .\ngit commit -m \"Complete Flask Student Management System\"\ngit branch -M main\ngit remote add origin https://github.com/<your-username>/student-management-system.git\ngit push -u origin main",
                        "expected_output": "To https://github.com/.../student-management-system.git\n * [new branch] main -> main",
                        "explanation": "Pushes your final project cleanly to GitHub so you can paste the repo URL in Tab 3: Submit!",
                    },
                ],
                "interview_questions": [
                    {
                        "question": "Why shouldn't you use 'python app.py' (Flask development server) in production?",
                        "answer": "Flask's built-in Werkzeug server is single-threaded/dev-focused and not hardened for security or concurrent production load. Production apps use WSGI servers like Gunicorn or Waitress.",
                    },
                    {
                        "question": "What is requirements.txt and why is it mandatory for deployment?",
                        "answer": "requirements.txt lists the exact Python libraries needed to run the app so teammates and cloud hosts like Render can reproduce the environment via pip install -r requirements.txt.",
                    },
                    {
                        "question": "How do you test Flask routes without launching a live server?",
                        "answer": "Using app.test_client() inside unittest or pytest, which simulates HTTP GET/POST requests directly against the Flask app.",
                    },
                ],
                "practice_activities": [
                    {
                        "id": "flask-s7-ex",
                        "type": "reflection",
                        "title": "Final Capstone Submission",
                        "prompt": (
                            "Run your unit tests, verify all CRUD + Login features in the browser, push the repository to GitHub, "
                            "and submit your screenshot + GitHub Repository Link on Tab 3 (Submit)!"
                        ),
                    }
                ],
            },
        },
    },
]

from apps.internship.flask_walkthroughs import FLASK_SECTION_WALKTHROUGHS  # noqa: E402

for _sec in FLASK_SECTIONS:
    _slug = _sec["slug"]
    if _slug in FLASK_SECTION_WALKTHROUGHS:
        _sec["step"]["lesson_data"]["screen_walkthrough"] = FLASK_SECTION_WALKTHROUGHS[_slug]

