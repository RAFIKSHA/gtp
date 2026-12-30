"""
Screen-by-screen Hinglish (hi-Latn) visual walkthroughs & line-by-line code explanations
for all 7 sections of 'Flask – Python Backend Development'.
Rendered cleanly via FlaskScreenWalkthrough component inside Learning -> 1. Learn.
"""

FLASK_SECTION_WALKTHROUGHS = {
    # =========================================================================
    # SECTION 1: FLASK FUNDAMENTALS & INSTALLATION (14 SCREEN STEPS + 7 PARTS)
    # =========================================================================
    "section-1-flask-fundamentals-installation": {
        "intro_title": "Flask ka pehla app: screen by screen",
        "intro_subtitle": (
            "Student Management System, Section 01. Har step karo, hara ✅ box match karo, phir aage badho."
        ),
        "prereq_note": (
            "Python 3, VS Code ya Antigravity, aur Chrome install hona chahiye. Commands Windows ke hisaab se hain. "
            "Antigravity mein menu lagbhag same hote hain."
        ),
        "disclaimer": (
            "Screens samjhane ke liye banaye gaye interactive illustrations hain — aapke editor ka exact look thoda alag ho sakta hai."
        ),
        "steps": [
            {
                "step_number": 1,
                "title": "Project folder banao",
                "bullets": [
                    "Desktop par khali jagah Right-click karo",
                    "New → Folder dabao",
                    "Naam likho: student-management-system (space nahi, dash lagao) aur Enter",
                ],
                "screen": {
                    "kind": "desktop_folder",
                    "folder_name": "student-management-system",
                },
                "success_check": "Desktop par naya folder dikhega.",
            },
            {
                "step_number": 2,
                "title": "VS Code / Antigravity mein folder kholo",
                "bullets": [
                    "Editor open karo",
                    "Upar File → Open Folder… (shortcut Ctrl+K phir Ctrl+O)",
                    "Apna student-management-system folder select karke Select Folder dabao",
                ],
                "screen": {
                    "kind": "vscode",
                    "menu_highlight": "File",
                    "explorer_empty": True,
                    "dropdown_pos": "file",
                    "dropdown_items": [
                        {"label": "New Text File"},
                        {"label": "New File…"},
                        {"label": "Open File…"},
                        {"label": "Open Folder…", "shortcut": "Ctrl+K Ctrl+O", "hot": True},
                        {"label": "Save"},
                    ],
                    "status_python": "Python 3.x",
                },
                "success_check": "Left side Explorer mein folder ka naam CAPITAL letters mein aa jayega.",
            },
            {
                "step_number": 3,
                "title": "“Trust” wala popup aaye to Yes karo",
                "bullets": [
                    "Popup: Do you trust the authors…?",
                    "Ye aapka apna folder hai, isliye Yes, I trust the authors par click karo",
                ],
                "screen": {
                    "kind": "vscode",
                    "explorer_root": "STUDENT-MANAGEMENT-SYSTEM",
                    "trust_modal_folder": "student-management-system",
                    "status_python": "Python 3.x",
                },
                "success_check": "Popup band ho jayega. (Agar aaya hi nahi to aage badho.)",
            },
            {
                "step_number": 4,
                "title": "Terminal kholo (neeche khulta hai)",
                "bullets": [
                    "Upar Terminal → New Terminal dabao",
                    "Ya keyboard se Ctrl + ` (Esc ke neeche wali key)",
                ],
                "screen": {
                    "kind": "vscode",
                    "menu_highlight": "Terminal",
                    "dropdown_pos": "terminal",
                    "dropdown_items": [
                        {"label": "New Terminal", "shortcut": "Ctrl+Shift+`", "hot": True},
                        {"label": "Split Terminal"},
                        {"label": "Run Task…"},
                    ],
                    "explorer_root": "STUDENT-MANAGEMENT-SYSTEM",
                    "terminal_lines": [
                        {"text": "PS C:\\Users\\Student\\Desktop\\student-management-system> ▌"},
                    ],
                    "status_python": "Python 3.x",
                },
                "success_check": "Neeche panel khulega aur line ke end mein aapke folder ka naam hoga.",
                "warning_tip": "Line ke end mein student-management-system> nahi hai to Step 2 dobara karo.",
            },
            {
                "step_number": 5,
                "title": "Python check karo",
                "bullets": ["Terminal mein click karo, command type karo, Enter dabao"],
                "command_or_code": "python --version",
                "screen": {
                    "kind": "vscode",
                    "explorer_root": "STUDENT-MANAGEMENT-SYSTEM",
                    "terminal_lines": [
                        {"text": "PS C:\\Users\\Student\\Desktop\\student-management-system> python --version", "tone": "cmd"},
                        {"text": "Python 3.x.x"},
                        {"text": "PS C:\\Users\\Student\\Desktop\\student-management-system> ▌"},
                    ],
                    "status_python": "Python 3.x",
                },
                "success_check": "Python 3 ka version number dikhe.",
                "warning_tip": "“python is not recognized” aaye to python.org se install karo, Add python.exe to PATH tick karo, phir editor restart karo.",
            },
            {
                "step_number": 6,
                "title": "Virtual environment banao",
                "bullets": ["Command likho aur Enter dabao", "10–30 second ruko"],
                "command_or_code": "python -m venv .venv",
                "screen": {
                    "kind": "vscode",
                    "explorer_root": "STUDENT-MANAGEMENT-SYSTEM",
                    "explorer_files": [{"name": ".venv", "folder": True}],
                    "terminal_lines": [
                        {"text": "PS C:\\Users\\Student\\Desktop\\student-management-system> python -m venv .venv", "tone": "cmd"},
                        {"text": "PS C:\\Users\\Student\\Desktop\\student-management-system> ▌"},
                    ],
                    "status_python": "Python 3.x",
                },
                "success_check": "Left side mein .venv folder aa jayega. Koi message na aana normal hai. Iske andar kuch edit mat karna.",
            },
            {
                "step_number": 7,
                "title": "Virtual environment activate karo",
                "bullets": [
                    "Windows PowerShell wali command likho",
                    "Mac/Linux: source .venv/bin/activate (venv banate waqt python3 use karo)",
                ],
                "command_or_code": ".venv\\Scripts\\activate",
                "screen": {
                    "kind": "vscode",
                    "explorer_root": "STUDENT-MANAGEMENT-SYSTEM",
                    "explorer_files": [{"name": ".venv", "folder": True}],
                    "terminal_lines": [
                        {"text": "PS C:\\Users\\Student\\Desktop\\student-management-system> .venv\\Scripts\\activate", "tone": "cmd"},
                        {"text": "(.venv) PS C:\\Users\\Student\\Desktop\\student-management-system> ▌", "tone": "ok"},
                    ],
                    "status_python": "Python 3.x",
                },
                "success_check": "Line ke shuru mein (.venv) dikhna chahiye. Ye sabse important check hai.",
                "warning_tip": "Laal error “running scripts is disabled” aaye to pehle Set-ExecutionPolicy -Scope CurrentUser RemoteSigned chalao, Y dabao, phir activate dobara.",
            },
            {
                "step_number": 8,
                "title": "Flask install karo",
                "bullets": ["(.venv) dikh raha ho tabhi ye chalao", "Internet on rakho"],
                "command_or_code": "pip install flask",
                "screen": {
                    "kind": "vscode",
                    "explorer_root": "STUDENT-MANAGEMENT-SYSTEM",
                    "explorer_files": [{"name": ".venv", "folder": True}],
                    "terminal_lines": [
                        {"text": "(.venv) PS C:\\Users\\Student\\Desktop\\student-management-system> pip install flask", "tone": "cmd"},
                        {"text": "Collecting flask"},
                        {"text": "  ..."},
                        {"text": "Successfully installed ... flask-3.x.x ...", "tone": "ok"},
                        {"text": "(.venv) PS C:\\Users\\Student\\Desktop\\student-management-system> ▌"},
                    ],
                    "status_python": "Python 3.x",
                },
                "success_check": "Successfully installed likha aaye. Pip update ka notice aaye to ignore karo.",
            },
            {
                "step_number": 9,
                "title": "app.py file banao",
                "bullets": [
                    "Explorer mein folder naam ke paas New File icon dabao",
                    "Naam likho: app.py aur Enter",
                ],
                "screen": {
                    "kind": "vscode",
                    "explorer_root": "STUDENT-MANAGEMENT-SYSTEM",
                    "explorer_files": [
                        {"name": ".venv", "folder": True},
                        {"name": "app.py", "hot": True},
                    ],
                    "open_tab": "app.py",
                    "code_lines": [" "],
                    "status_python": "Python 3.x",
                },
                "success_check": "app.py khali khul jayegi.",
                "warning_tip": "File .venv ke andar nahi, uske bahar honi chahiye.",
            },
            {
                "step_number": 10,
                "title": "Code paste karo aur Save karo",
                "bullets": [
                    "Neeche se code copy karke app.py mein paste karo",
                    "Ctrl + S dabao",
                ],
                "command_or_code": (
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
                "screen": {
                    "kind": "vscode",
                    "explorer_root": "STUDENT-MANAGEMENT-SYSTEM",
                    "explorer_files": [
                        {"name": ".venv", "folder": True},
                        {"name": "app.py", "hot": True},
                    ],
                    "open_tab": "app.py",
                    "code_lines": [
                        "from flask import Flask",
                        "",
                        "# Create the Flask application instance",
                        "app = Flask(__name__)",
                        "",
                        "@app.route('/')",
                        "def home():",
                        "    return (",
                        "        '<h1>Student Management System</h1>'",
                        "        '<p>Flask backend server is running smoothly on localhost!</p>'",
                        "    )",
                        "",
                        "if __name__ == '__main__':",
                        "    app.run(host='127.0.0.1', port=5000, debug=True)",
                    ],
                    "status_python": "Python 3.x",
                },
                "success_check": "Tab par ● ki jagah ✕ aa jaye matlab save ho gaya.",
                "warning_tip": "Spaces (indentation) mat badlo, Python error dega.",
            },
            {
                "step_number": 11,
                "title": "Python interpreter select karo",
                "bullets": [
                    "Ctrl + Shift + P dabao",
                    "Type karo: Python: Select Interpreter",
                    ".venv wala option chuno",
                ],
                "screen": {
                    "kind": "vscode",
                    "explorer_root": "STUDENT-MANAGEMENT-SYSTEM",
                    "explorer_files": [
                        {"name": ".venv", "folder": True},
                        {"name": "app.py", "hot": True},
                    ],
                    "open_tab": "app.py",
                    "code_lines": [
                        "from flask import Flask",
                        "app = Flask(__name__)",
                        "@app.route('/')",
                        "def home(): ...",
                    ],
                    "command_palette": {
                        "query": ">Python: Select Interpreter",
                        "options": [
                            {"label": "Python 3.x (.venv)  .\\.venv\\Scripts\\python.exe", "hot": True},
                            {"label": "Python 3.x (Global)"},
                        ],
                    },
                    "status_python": "Python 3.x (.venv)",
                },
                "success_check": "Neeche right corner mein .venv dikhega.",
                "warning_tip": "Option na mile to Extensions (Ctrl+Shift+X) se Python extension install karo.",
            },
            {
                "step_number": 12,
                "title": "Server chalao",
                "bullets": ["Terminal mein command likho aur Enter", "Terminal band mat karna"],
                "command_or_code": "python app.py",
                "screen": {
                    "kind": "vscode",
                    "explorer_root": "STUDENT-MANAGEMENT-SYSTEM",
                    "explorer_files": [
                        {"name": ".venv", "folder": True},
                        {"name": "app.py", "hot": True},
                    ],
                    "open_tab": "app.py",
                    "code_lines": [
                        "from flask import Flask",
                        "app = Flask(__name__)",
                        "@app.route('/')",
                        "def home():",
                        "    return '<h1>Student Management System</h1>...'",
                    ],
                    "terminal_lines": [
                        {"text": "(.venv) PS C:\\Users\\Student\\Desktop\\student-management-system> python app.py", "tone": "cmd"},
                        {"text": " * Serving Flask app 'app'"},
                        {"text": " * Debug mode: on"},
                        {"text": "WARNING: This is a development server. Do not use it in a production deployment.", "tone": "err"},
                        {"text": " * Running on http://127.0.0.1:5000", "tone": "ok"},
                        {"text": "Press CTRL+C to quit"},
                        {"text": " * Debugger is active!"},
                    ],
                },
                "success_check": "Running on http://127.0.0.1:5000 dikhe. WARNING normal hai.",
            },
            {
                "step_number": 13,
                "title": "Browser mein output dekho",
                "bullets": [
                    "Chrome kholo",
                    "Address bar mein http://127.0.0.1:5000 likho (ya terminal mein link par Ctrl + Click)",
                ],
                "command_or_code": "http://127.0.0.1:5000",
                "screen": {
                    "kind": "browser",
                    "url": "http://127.0.0.1:5000",
                    "tab_title": "127.0.0.1:5000",
                    "body_preview": {
                        "heading": "Student Management System",
                        "subtitle": "Flask backend server is running smoothly on localhost!",
                    },
                },
                "success_check": "Heading “Student Management System” dikhe.",
            },
            {
                "step_number": 14,
                "title": "/about page bhi check karo",
                "bullets": ["URL ke end mein /about jodo"],
                "command_or_code": "http://127.0.0.1:5000/about",
                "screen": {
                    "kind": "browser",
                    "url": "http://127.0.0.1:5000/about",
                    "tab_title": "127.0.0.1:5000/about",
                    "body_preview": {
                        "heading": "About",
                        "subtitle": "Continuous Flask Internship Project built with Python.",
                    },
                },
                "success_check": "“About” page dikhe. Server rokne ke liye terminal mein Ctrl + C.",
            },
        ],
        "code_flow": "Browser: /about maanga → Flask: route dhoonda → about() chala → HTML wapas → Browser ne page dikhaya",
        "code_parts": [
            {
                "title": "Part 1",
                "code": "from flask import Flask",
                "points": [
                    {"token": "from flask", "meaning": "flask naam ki library se (jo pip install flask se aayi thi)"},
                    {"token": "import Flask", "meaning": "Flask naam ki class le aao. Isi se hamari website banegi."},
                ],
                "analogy": "Jaise toolbox se ek tool nikalna.",
            },
            {
                "title": "Part 2",
                "code": "app = Flask(__name__)",
                "points": [
                    {"token": "Flask(...)", "meaning": "Ek naya web application banata hai"},
                    {"token": "__name__", "meaning": "Python ka apna variable, is file ki pehchaan. Flask isse pata karta hai ki templates/CSS kahan dhoondni hain."},
                    {"token": "app =", "meaning": "Us application ko app naam ke dabbe mein rakh lo"},
                ],
                "analogy": "Institute ki building khadi ho gayi, ab usme rooms (pages) banenge.",
            },
            {
                "title": "Part 3",
                "code": "@app.route('/')\ndef home():",
                "points": [
                    {"token": "@app.route('/')", "meaning": "Decorator. Flask ko batata hai: koi / (home page) maange to neeche wala function chalao."},
                    {"token": "def home():", "meaning": "home naam ka function. Naam kuch bhi rakh sakte ho, par har route ke function ka naam alag hona chahiye."},
                ],
                "analogy": "Reception board: “Home ke liye is counter par jao.”",
            },
            {
                "title": "Part 4",
                "code": "    return (\n        '<h1>Student Management System</h1>'\n        '<p>Flask backend server is running smoothly on localhost!</p>'\n    )",
                "points": [
                    {"token": "return", "meaning": "Jo yahan se wapas jayega, wahi browser mein dikhega"},
                    {"token": "<h1> / <p>", "meaning": "HTML heading aur paragraph"},
                    {"token": "( )", "meaning": "Do strings alag lines par likhne ke liye. Python inhe jodkar ek bana deta hai, isliye beech mein comma mat lagana."},
                ],
                "analogy": "Counter se student ko parcha de diya.",
            },
            {
                "title": "Part 5",
                "code": "@app.route('/about')\ndef about():\n    return '<h2>About</h2><p>Continuous Flask Internship Project built with Python.</p>'",
                "points": [
                    {"token": "'/about'", "meaning": "Doosra address: 127.0.0.1:5000/about"},
                    {"token": "about()", "meaning": "Is address ke liye alag function, alag content"},
                ],
                "analogy": "Naya page chahiye = naya route + naya function.",
            },
            {
                "title": "Part 6",
                "code": "if __name__ == '__main__':",
                "points": [
                    {"token": "__name__", "meaning": "File ko seedha python app.py se chalao to iski value '__main__' hoti hai"},
                    {"token": "if", "meaning": "Tabhi server start karo. Koi doosri file isse import kare to server apne aap start nahi hoga."},
                ],
                "analogy": "Main switch: seedha chalaya tabhi ON.",
            },
            {
                "title": "Part 7",
                "code": "    app.run(host='127.0.0.1', port=5000, debug=True)",
                "points": [
                    {"token": "app.run", "meaning": "Server chalu karo aur requests ka wait karo"},
                    {"token": "host='127.0.0.1'", "meaning": "Sirf aapke apne computer se khulega (localhost)"},
                    {"token": "port=5000", "meaning": "Computer ke andar ka darwaza number jahan server sunta hai"},
                    {"token": "debug=True", "meaning": "Code save karte hi server restart, aur error ki poori detail. Sirf seekhte waqt; live website par kabhi nahi."},
                ],
                "analogy": "Dukaan khol di: address, darwaza number, aur practice mode.",
            },
        ],
        "try_yourself": [
            "Heading mein apna naam likho, Ctrl + S, browser refresh karo.",
            "Browser mein /xyz kholo. Not Found (404) aayega, kyunki uska route nahi bana.",
            "Terminal dekho: har request ki ek line aati hai. 200 matlab sab theek, 404 matlab page nahi mila.",
        ],
        "submit_tip": (
            "Do screenshot lo (Win + Shift + S): (1) terminal mein Running on… wala log, (2) browser ka home page, aur Tab 3 (Submit) par upload karo."
        ),
    },

    # =========================================================================
    # SECTION 2: ROUTING & HTTP METHODS
    # =========================================================================
    "section-2-routing-http-methods": {
        "intro_title": "Routing, Dynamic URLs & GET/POST: screen by screen",
        "intro_subtitle": (
            "Student Management System, Section 02. Ab hum /students, /students/<id>, /search, aur /quick-add routes banayenge."
        ),
        "steps": [
            {
                "step_number": 1,
                "title": "app.py mein dynamic student routes add karo",
                "bullets": [
                    "VS Code / Antigravity mein student-management-system/app.py kholo",
                    "Tab 2 (Example) ka Stage 2 code copy karke replace karo aur Ctrl + S dabao",
                ],
                "screen": {
                    "kind": "vscode",
                    "explorer_root": "STUDENT-MANAGEMENT-SYSTEM",
                    "explorer_files": [{"name": ".venv", "folder": True}, {"name": "app.py", "hot": True}],
                    "open_tab": "app.py",
                    "code_lines": [
                        "from flask import Flask, jsonify, make_response, redirect, request, url_for",
                        "app = Flask(__name__)",
                        "STUDENTS = [{'id': 1, 'name': 'Aarav Sharma', 'course': 'Python & Flask'}]",
                        "",
                        "@app.route('/students/<int:student_id>')",
                        "def student_detail(student_id):",
                        "    student = next((s for s in STUDENTS if s['id'] == student_id), None)",
                        "    if not student: return make_response('Not found', 404)",
                        "    return f\"<h2>{student['name']}</h2>\"",
                    ],
                },
                "success_check": "Server debug mode mein apne aap reload hoga without error.",
            },
            {
                "step_number": 2,
                "title": "Browser mein /students aur /students/1 kholo",
                "bullets": [
                    "Chrome mein http://127.0.0.1:5000 kholo — automatically /students par redirect hoga (302)",
                    "Kisi student naam par click karo to /students/1 khulega",
                ],
                "command_or_code": "http://127.0.0.1:5000/students/1",
                "screen": {
                    "kind": "browser",
                    "url": "http://127.0.0.1:5000/students/1",
                    "tab_title": "Student Detail",
                    "body_preview": {
                        "heading": "Aarav Sharma",
                        "subtitle": "Course: Python & Flask",
                        "badges": ["Dynamic URL: <int:student_id> = 1", "HTTP 200 OK"],
                    },
                },
                "success_check": "URL badalne par alag student ki details dikhein. /students/99 par 404 Not Found aaye.",
            },
            {
                "step_number": 3,
                "title": "Query search (?q=...) test karo",
                "bullets": [
                    "Browser ya doosre terminal mein /search?q=aarav run karo",
                    "Flask request.args.get('q') se search term padhta hai aur JSON bhejta hai",
                ],
                "command_or_code": "http://127.0.0.1:5000/search?q=aarav",
                "screen": {
                    "kind": "browser",
                    "url": "http://127.0.0.1:5000/search?q=aarav",
                    "tab_title": "JSON Search Output",
                    "body_preview": {
                        "heading": "GET /search?q=aarav (JSON Response)",
                        "raw_lines": [
                            '{',
                            '  "query": "aarav",',
                            '  "count": 1,',
                            '  "matches": ["Aarav Sharma"]',
                            '}',
                        ],
                    },
                },
                "success_check": "JSON object with matching student list dikhe.",
            },
            {
                "step_number": 4,
                "title": "GET/POST /quick-add aur Redirect (302) dekho",
                "bullets": [
                    "http://127.0.0.1:5000/quick-add kholo, naam + course bhar kar Add dabao",
                    "Terminal mein dekho: POST /quick-add -> 302 -> GET /students",
                ],
                "command_or_code": "http://127.0.0.1:5000/quick-add",
                "screen": {
                    "kind": "vscode",
                    "explorer_root": "STUDENT-MANAGEMENT-SYSTEM",
                    "explorer_files": [{"name": ".venv", "folder": True}, {"name": "app.py"}],
                    "open_tab": "app.py",
                    "code_lines": [
                        "@app.route('/quick-add', methods=['GET', 'POST'])",
                        "def quick_add():",
                        "    if request.method == 'POST':",
                        "        STUDENTS.append({...})",
                        "        return redirect(url_for('list_students'))",
                    ],
                    "terminal_lines": [
                        {"text": "127.0.0.1 - \"GET /quick-add HTTP/1.1\" 200 -"},
                        {"text": "127.0.0.1 - \"POST /quick-add HTTP/1.1\" 302 -", "tone": "ok"},
                        {"text": "127.0.0.1 - \"GET /students HTTP/1.1\" 200 -", "tone": "ok"},
                    ],
                },
                "success_check": "Naya student list mein jud jaye aur URL wapas /students par aa jaye.",
                "warning_tip": "405 Method Not Allowed aaye to check karo methods=['GET', 'POST'] likha hai ya nahi.",
            },
        ],
        "code_flow": "Client POST /quick-add → request.form reads data → STUDENTS.append() → redirect(url_for('list_students')) → Browser GET /students",
        "code_parts": [
            {
                "title": "Part 1: Dynamic URL Parameter",
                "code": "@app.route('/students/<int:student_id>')\ndef student_detail(student_id):",
                "points": [
                    {"token": "<int:student_id>", "meaning": "URL ke number ko pakad kar integer mein badalta hai aur function ko deta hai"},
                    {"token": "make_response(..., 404)", "meaning": "Galat ID aane par proper HTTP 404 status bhejta hai"},
                ],
                "analogy": "Roll number ke hisaab se student ki file nikalna — har student ke liye alag code nahi likhna padta.",
            },
            {
                "title": "Part 2: GET Query vs POST Body + Redirect",
                "code": "query = request.args.get('q', '')\nreturn redirect(url_for('list_students'))",
                "points": [
                    {"token": "request.args", "meaning": "URL ke '?' ke baad wale parameters padhta hai (?q=aarav)"},
                    {"token": "request.form", "meaning": "POST form submit hone par input values padhta hai"},
                    {"token": "url_for('list_students')", "meaning": "Function naam se sahi URL path banata hai taaki hardcoded links na tootein"},
                ],
                "analogy": "Form bharne ke baad wapas main list counter par bhejna taaki page refresh karne se duplicate entry na ho.",
            },
        ],
        "submit_tip": "Student detail page (/students/1) aur terminal mein 302 -> 200 log ka screenshot upload karo.",
    },

    # =========================================================================
    # SECTION 3: HTML TEMPLATES & JINJA2
    # =========================================================================
    "section-3-html-templates-jinja2": {
        "intro_title": "Templates, Jinja2 & CSS Dashboard: screen by screen",
        "intro_subtitle": (
            "Student Management System, Section 03. Python mein HTML likhna band karke clean templates/ aur static/css/ banayenge."
        ),
        "steps": [
            {
                "step_number": 1,
                "title": "templates/ aur static/css/ folders banao",
                "bullets": [
                    "Terminal mein command chalao ya Explorer mein New Folder icon se folders banao",
                    "Folder structure exactly: templates/ aur static/css/ hona chahiye",
                ],
                "command_or_code": "mkdir templates\nmkdir static\\css",
                "screen": {
                    "kind": "vscode",
                    "explorer_root": "STUDENT-MANAGEMENT-SYSTEM",
                    "explorer_files": [
                        {"name": ".venv", "folder": True},
                        {"name": "static", "folder": True},
                        {"name": "css", "folder": True, "indent": 1},
                        {"name": "style.css", "indent": 2, "hot": True},
                        {"name": "templates", "folder": True},
                        {"name": "base.html", "indent": 1, "hot": True},
                        {"name": "dashboard.html", "indent": 1, "hot": True},
                        {"name": "app.py"},
                    ],
                },
                "success_check": "Left Explorer mein templates/ aur static/css/ folders dikhein.",
                "warning_tip": "Folder ka naam 'template' (bina s) mat likhna, warna Flask ko file nahi milegi.",
            },
            {
                "step_number": 2,
                "title": "base.html aur style.css save karo",
                "bullets": [
                    "Tab 2 (Example) se base.html aur style.css paste karke Save karo",
                    "base.html mein shared navbar aur {% block content %}{% endblock %} hota hai",
                ],
                "screen": {
                    "kind": "vscode",
                    "explorer_root": "STUDENT-MANAGEMENT-SYSTEM",
                    "explorer_files": [
                        {"name": "templates", "folder": True},
                        {"name": "base.html", "indent": 1, "hot": True},
                        {"name": "dashboard.html", "indent": 1},
                        {"name": "app.py"},
                    ],
                    "open_tab": "templates/base.html",
                    "code_lines": [
                        "<title>{% block title %}Student Management System{% endblock %}</title>",
                        "<link rel=\"stylesheet\" href=\"{{ url_for('static', filename='css/style.css') }}\">",
                        "<header class=\"topbar\">...CodexPetra SMS...</header>",
                        "<main class=\"container\">",
                        "  {% block content %}{% endblock %}",
                        "</main>",
                    ],
                },
                "success_check": "Dono files save ho jayein bina yellow/red underline ke.",
            },
            {
                "step_number": 3,
                "title": "dashboard.html aur app.py run karo",
                "bullets": [
                    "dashboard.html mein {% extends 'base.html' %} aur {% for student in students %} lagao",
                    "app.py mein render_template('dashboard.html', students=STUDENTS, stats=stats) use karo",
                ],
                "command_or_code": "python app.py",
                "screen": {
                    "kind": "browser",
                    "url": "http://127.0.0.1:5000",
                    "tab_title": "Dashboard · Student Management System",
                    "body_preview": {
                        "heading": "Student Dashboard",
                        "subtitle": "Total Enrolled: 3 · Active: 2",
                        "table_headers": ["ID", "Name", "Course", "Status"],
                        "table_rows": [
                            ["#1", "Aarav Sharma", "Python & Flask", "Active"],
                            ["#2", "Riya Verma", "Data Science", "Active"],
                            ["#3", "Karan Mehta", "SQL & BI", "Pending"],
                        ],
                    },
                },
                "success_check": "Chrome mein clean dark header ke saath styled Student table dikhe.",
                "warning_tip": "CSS apply na ho to Chrome mein Ctrl + Shift + R (hard refresh) dabao.",
            },
        ],
        "code_flow": "app.py: render_template('dashboard.html', students=...) → Jinja2 fills {% extends 'base.html' %} + {% for %} → Browser receives clean HTML + CSS",
        "code_parts": [
            {
                "title": "Jinja2 Core Syntax",
                "code": "{% extends 'base.html' %}\n{% for student in students %}\n  <td>{{ student.name }}</td>\n{% endfor %}",
                "points": [
                    {"token": "{{ ... }}", "meaning": "Python variable ki value HTML mein print karta hai"},
                    {"token": "{% ... %}", "meaning": "Logic tags jaise extends, if, for chalata hai"},
                    {"token": "url_for('static', filename='css/style.css')", "meaning": "Static folder ke CSS/JS/images ka exact URL banata hai"},
                ],
                "analogy": "base.html ek printed letterhead hai, aur dashboard.html uske andar ka letter content.",
            }
        ],
        "submit_tip": "Styled Student Dashboard browser screenshot upload karo.",
    },

    # =========================================================================
    # SECTION 4: FORMS & REQUEST HANDLING
    # =========================================================================
    "section-4-forms-request-handling": {
        "intro_title": "Forms, Validation & Flash Messages: screen by screen",
        "intro_subtitle": (
            "Student Management System, Section 04. Ab naye students add karne ke liye HTML POST form aur validation lagayenge."
        ),
        "steps": [
            {
                "step_number": 1,
                "title": "base.html mein Flash Alerts jodo",
                "bullets": [
                    "templates/base.html mein {% with messages = get_flashed_messages(with_categories=true) %} block add karo",
                    "Navbar mein '+ Add Student' link jodo",
                ],
                "screen": {
                    "kind": "vscode",
                    "explorer_root": "STUDENT-MANAGEMENT-SYSTEM",
                    "explorer_files": [
                        {"name": "templates", "folder": True},
                        {"name": "base.html", "indent": 1, "hot": True},
                        {"name": "add_student.html", "indent": 1, "hot": True},
                        {"name": "dashboard.html", "indent": 1},
                        {"name": "app.py"},
                    ],
                    "open_tab": "templates/base.html",
                    "code_lines": [
                        "{% with messages = get_flashed_messages(with_categories=true) %}",
                        "  {% for category, msg in messages %}",
                        "    <div class=\"alert alert-{{ category }}\">{{ msg }}</div>",
                        "  {% endfor %}",
                        "{% endwith %}",
                    ],
                },
                "success_check": "Har page par success/error alert automatically upar dikhega.",
            },
            {
                "step_number": 2,
                "title": "add_student.html banao aur app.secret_key set karo",
                "bullets": [
                    "templates/add_student.html mein <form method='POST'> banao with name='name', name='email', name='course'",
                    "app.py mein app.secret_key lagao warna flash() error dega",
                ],
                "command_or_code": "http://127.0.0.1:5000/students/add",
                "screen": {
                    "kind": "browser",
                    "url": "http://127.0.0.1:5000/students/add",
                    "tab_title": "Add Student · SMS",
                    "body_preview": {
                        "heading": "Add New Student",
                        "flash": {"text": "Please enter a valid email address.", "kind": "error"},
                        "form_fields": [
                            {"label": "Full Name", "value": "Priya Patel"},
                            {"label": "Email Address", "value": "invalid-email"},
                            {"label": "Course", "value": "Python Backend Development"},
                        ],
                        "submit_label": "Save Student",
                    },
                },
                "success_check": "Galat email par red error banner dikhe aur sahi details par Dashboard par green success banner.",
                "warning_tip": "RuntimeError: 'session is unavailable because no secret key was set' aaye to app.secret_key add karo.",
            },
            {
                "step_number": 3,
                "title": "Valid student save hone par Success Flash dekho",
                "bullets": [
                    "Valid name, email aur course daal kar Save Student click karo",
                    "Browser redirect hokar Dashboard par aayega with green confirmation alert",
                ],
                "screen": {
                    "kind": "browser",
                    "url": "http://127.0.0.1:5000",
                    "tab_title": "Dashboard · Student Management System",
                    "body_preview": {
                        "heading": "Student Dashboard",
                        "flash": {"text": "Priya Patel added to Student Management System!", "kind": "success"},
                        "subtitle": "Total Enrolled: 2 · Active: 2",
                    },
                },
                "success_check": "Ek baar refresh karne par flash alert gayab ho jata hai (Post/Redirect/Get pattern).",
            },
        ],
        "code_flow": "HTML POST Form → request.form.get('email') → Server Validation → flash() + redirect(url_for('dashboard'))",
        "code_parts": [
            {
                "title": "Form Input & Secret Key",
                "code": "app.secret_key = 'dev-secret-change-in-production'\nemail = request.form.get('email', '').strip().lower()",
                "points": [
                    {"token": "app.secret_key", "meaning": "Session cookie aur flash messages ko cryptographically sign karta hai"},
                    {"token": "request.form.get()", "meaning": "Safe lookup jo missing key par crash hone se bachata hai"},
                    {"token": "flash(msg, 'success')", "meaning": "Next page render ke liye ek temporary message queue karta hai"},
                ],
                "analogy": "Form counter par clerk pehle check karta hai email sahi likha hai ya nahi, phir receipt (flash) deta hai.",
            }
        ],
        "submit_tip": "Add Student form ya Dashboard par green Flash confirmation ka screenshot upload karo.",
    },

    # =========================================================================
    # SECTION 5: DATABASE & CRUD OPERATIONS
    # =========================================================================
    "section-5-database-crud-operations": {
        "intro_title": "SQLite Database & Full CRUD: screen by screen",
        "intro_subtitle": (
            "Student Management System, Section 05. Ab memory list hata kar asli SQLite database (students.db) connect karenge."
        ),
        "steps": [
            {
                "step_number": 1,
                "title": "db.py file banao aur Table initialize karo",
                "bullets": [
                    "student-management-system/db.py banao with get_db() aur init_db()",
                    "Terminal mein check karo students.db file automatically banti hai",
                ],
                "command_or_code": "python -c \"import db; db.init_db(); print('DB ready:', db.DB_PATH)\"",
                "screen": {
                    "kind": "vscode",
                    "explorer_root": "STUDENT-MANAGEMENT-SYSTEM",
                    "explorer_files": [
                        {"name": ".venv", "folder": True},
                        {"name": "app.py"},
                        {"name": "db.py", "hot": True},
                        {"name": "students.db", "hot": True},
                    ],
                    "open_tab": "db.py",
                    "code_lines": [
                        "import sqlite3",
                        "def get_db():",
                        "    conn = sqlite3.connect(DB_PATH)",
                        "    conn.row_factory = sqlite3.Row",
                        "    return conn",
                        "def init_db():",
                        "    # CREATE TABLE IF NOT EXISTS students (...)",
                    ],
                    "terminal_lines": [
                        {"text": "(.venv) PS ...\\student-management-system> python -c \"import db; db.init_db()\"", "tone": "cmd"},
                        {"text": "DB ready: ...\\student-management-system\\students.db", "tone": "ok"},
                    ],
                },
                "success_check": "Explorer mein students.db file aa jaye.",
            },
            {
                "step_number": 2,
                "title": "Parameterized INSERT / UPDATE / DELETE chalao",
                "bullets": [
                    "templates/edit_student.html aur app.py ka Stage 5 CRUD code save karo",
                    "Dashboard table mein Edit aur Delete buttons click karke test karo",
                ],
                "command_or_code": "python app.py",
                "screen": {
                    "kind": "browser",
                    "url": "http://127.0.0.1:5000/students/1/edit",
                    "tab_title": "Edit Student · SMS",
                    "body_preview": {
                        "heading": "Edit Student #1",
                        "form_fields": [
                            {"label": "Full Name", "value": "Aarav Sharma"},
                            {"label": "Email", "value": "aarav@example.com"},
                            {"label": "Course", "value": "Flask & SQLite Backend"},
                        ],
                        "submit_label": "Update Student",
                    },
                },
                "success_check": "Server Ctrl+C se band karke dobara chalane par bhi updated student data database mein safe rahe.",
                "warning_tip": "Single value pass karte waqt comma zaroor lagao: (student_id,) — bina comma ke ProgrammingError aayega.",
            },
        ],
        "code_flow": "Flask Route → get_db() opens students.db → Parameterized SQL (?, ?) → conn.commit() saves permanently on disk",
        "code_parts": [
            {
                "title": "Safe Parameterized SQLite Query",
                "code": "conn.execute('UPDATE students SET name = ?, course = ? WHERE id = ?', (name, course, student_id))\nconn.commit()",
                "points": [
                    {"token": "row_factory = sqlite3.Row", "meaning": "Database row ko dictionary ki tarah column name (student['name']) se access karne deta hai"},
                    {"token": "? placeholders", "meaning": "SQL injection rokta hai kyunki user input strictly data maana jata hai"},
                    {"token": "conn.commit()", "meaning": "INSERT/UPDATE/DELETE changes ko permanently students.db file mein likhta hai"},
                ],
                "analogy": "Notebook mein likhe records ko ab register (students.db) mein lock kar diya — light (server) jaane par bhi data nahi mitega.",
            }
        ],
        "submit_tip": "Edit Student page + updated Dashboard table ka screenshot upload karo.",
    },

    # =========================================================================
    # SECTION 6: AUTHENTICATION & BLUEPRINTS
    # =========================================================================
    "section-6-authentication-project-structure": {
        "intro_title": "Login, Password Hashing & Blueprints: screen by screen",
        "intro_subtitle": (
            "Student Management System, Section 06. Ab code ko clean Blueprints (routes/auth.py, routes/students.py) mein baant kar Login security lagayenge."
        ),
        "steps": [
            {
                "step_number": 1,
                "title": "routes/ folder mein Blueprints aur login.html banao",
                "bullets": [
                    "routes/ folder ke andar __init__.py, auth.py (auth_bp) aur students.py (students_bp) banao",
                    "db.py mein users table aur hashed admin password (generate_password_hash) add karo",
                ],
                "command_or_code": "mkdir routes",
                "screen": {
                    "kind": "vscode",
                    "explorer_root": "STUDENT-MANAGEMENT-SYSTEM",
                    "explorer_files": [
                        {"name": "routes", "folder": True},
                        {"name": "__init__.py", "indent": 1},
                        {"name": "auth.py", "indent": 1, "hot": True},
                        {"name": "students.py", "indent": 1, "hot": True},
                        {"name": "templates", "folder": True},
                        {"name": "login.html", "indent": 1, "hot": True},
                        {"name": "app.py"},
                        {"name": "db.py"},
                    ],
                    "open_tab": "routes/auth.py",
                    "code_lines": [
                        "auth_bp = Blueprint('auth', __name__)",
                        "def login_required(view_func):",
                        "    @wraps(view_func)",
                        "    def wrapper(*args, **kwargs):",
                        "        if 'user_id' not in session: return redirect(url_for('auth.login'))",
                        "        return view_func(*args, **kwargs)",
                    ],
                },
                "success_check": "Har template mein url_for('students.dashboard') aur url_for('auth.login') blueprint prefix ke saath use ho.",
            },
            {
                "step_number": 2,
                "title": "Protected Dashboard & Login flow test karo",
                "bullets": [
                    "Logged out state mein http://127.0.0.1:5000/ kholo — sidha /login par redirect hoga",
                    "Username aur password daalne par check_password_hash() verify karke Dashboard kholega",
                ],
                "screen": {
                    "kind": "browser",
                    "url": "http://127.0.0.1:5000/login",
                    "tab_title": "Login · Student Management System",
                    "body_preview": {
                        "heading": "Staff Login",
                        "flash": {"text": "Please log in to continue.", "kind": "error"},
                        "form_fields": [
                            {"label": "Username", "placeholder": "admin"},
                            {"label": "Password", "placeholder": "••••••••"},
                        ],
                        "submit_label": "Sign In",
                    },
                },
                "success_check": "Bina login kiye koi student add/delete nahi kar payega.",
                "warning_tip": "BuildError aaye to check karo url_for mein blueprint ka naam joda hai ya nahi (e.g. 'students.dashboard').",
            },
        ],
        "code_flow": "Request / → @login_required checks session['user_id'] → Missing? Redirect /login → Valid Password Hash? Opens students_bp",
        "code_parts": [
            {
                "title": "Password Hashing & Blueprint Registration",
                "code": "check_password_hash(user['password_hash'], password)\napp.register_blueprint(auth_bp)",
                "points": [
                    {"token": "generate_password_hash()", "meaning": "Plain password ko salted one-way hash mein badal kar database mein save karta hai"},
                    {"token": "@wraps(view_func)", "meaning": "Decorator banate waqt function identity safe rakhta hai"},
                    {"token": "Blueprint('auth', __name__)", "meaning": "Bade project ke routes ko alag modular files mein organize karta hai"},
                ],
                "analogy": "Office ke har department (Auth counter, Student counter) ka alag room aur gate par security guard (@login_required).",
            }
        ],
        "submit_tip": "VS Code Explorer (routes/ structure) aur Login screen ka screenshot upload karo.",
    },

    # =========================================================================
    # SECTION 7: FINAL PROJECT, TESTING & DEPLOYMENT
    # =========================================================================
    "section-7-final-project-deployment": {
        "intro_title": "Testing, GitHub & Production Deployment: screen by screen",
        "intro_subtitle": (
            "Student Management System, Section 07 (Final). Automated tests chalao, requirements.txt + .gitignore banao, aur GitHub par push karo."
        ),
        "steps": [
            {
                "step_number": 1,
                "title": "Automated Flask tests chalao (test_client)",
                "bullets": [
                    "tests/test_app.py banao jo redirect aur login routes test kare",
                    "Terminal mein unittest discover command run karo",
                ],
                "command_or_code": "python -m unittest discover -s tests -v",
                "screen": {
                    "kind": "vscode",
                    "explorer_root": "STUDENT-MANAGEMENT-SYSTEM",
                    "explorer_files": [
                        {"name": "tests", "folder": True},
                        {"name": "test_app.py", "indent": 1, "hot": True},
                        {"name": ".gitignore", "hot": True},
                        {"name": "requirements.txt", "hot": True},
                        {"name": "app.py"},
                    ],
                    "open_tab": "tests/test_app.py",
                    "code_lines": [
                        "class StudentAppTestCase(unittest.TestCase):",
                        "    def setUp(self):",
                        "        self.app = create_app()",
                        "        self.client = self.app.test_client()",
                        "    def test_protected_dashboard_redirects_when_logged_out(self):",
                        "        res = self.client.get('/')",
                        "        self.assertEqual(res.status_code, 302)",
                    ],
                    "terminal_lines": [
                        {"text": "(.venv) PS ...\\student-management-system> python -m unittest discover -s tests -v", "tone": "cmd"},
                        {"text": "test_login_page_loads ... ok", "tone": "ok"},
                        {"text": "test_protected_dashboard_redirects_when_logged_out ... ok", "tone": "ok"},
                        {"text": "Ran 2 tests in 0.03s — OK", "tone": "ok"},
                    ],
                },
                "success_check": "Sabhi tests 'ok' aur end mein 'OK' likha dikhe.",
            },
            {
                "step_number": 2,
                "title": ".gitignore + requirements.txt bana kar GitHub par push karo",
                "bullets": [
                    "Pehle .gitignore mein .venv/ aur *.db daalo taaki bhari files Git par na jayein",
                    "requirements.txt mein gunicorn include karo aur git push chalao",
                ],
                "command_or_code": (
                    "git init\n"
                    "git add .\n"
                    "git commit -m \"Complete Flask Student Management System\"\n"
                    "git branch -M main\n"
                    "git push -u origin main"
                ),
                "screen": {
                    "kind": "vscode",
                    "explorer_root": "STUDENT-MANAGEMENT-SYSTEM",
                    "explorer_files": [
                        {"name": ".gitignore", "hot": True},
                        {"name": "requirements.txt", "hot": True},
                        {"name": "app.py"},
                    ],
                    "open_tab": "requirements.txt",
                    "code_lines": [
                        "Flask>=3.0,<4.0",
                        "Werkzeug>=3.0,<4.0",
                        "gunicorn>=22.0,<24.0",
                    ],
                    "terminal_lines": [
                        {"text": "(.venv) PS ...\\student-management-system> git commit -m \"Complete Flask Student Management System\"", "tone": "cmd"},
                        {"text": "[main ...] Complete Flask Student Management System", "tone": "ok"},
                        {"text": "To https://github.com/<username>/student-management-system.git", "tone": "ok"},
                    ],
                },
                "success_check": "GitHub repo par saare clean folders (bina .venv ke) dikh jayein.",
                "warning_tip": "Production deploy karte waqt gunicorn app:app use karo aur debug=True hamesha off rakho.",
            },
        ],
        "code_flow": "unittest (app.test_client) → .gitignore + requirements.txt → GitHub Push → Gunicorn Production Server (gunicorn app:app)",
        "code_parts": [
            {
                "title": "Testing & Production Entry Point",
                "code": "self.client = self.app.test_client()\n# Production start command:\ngunicorn app:app --bind 0.0.0.0:$PORT",
                "points": [
                    {"token": "app.test_client()", "meaning": "Bina live browser khole Python se HTTP GET/POST requests test karta hai"},
                    {"token": ".gitignore", "meaning": ".venv/, __pycache__/, aur *.db ko GitHub push se bahar rakhta hai"},
                    {"token": "gunicorn app:app", "meaning": "Render/Linux cloud servers par multi-worker WSGI server chalu karta hai"},
                ],
                "analogy": "Gaadi road (cloud) par nikalne se pehle workshop mein quality test (unittest) aur packing checklist (requirements.txt).",
            }
        ],
        "submit_tip": "Final passing unittest terminal screenshot AUR apna GitHub Repository URL Tab 3 (Submit) mein submit karo, phir 12-MCQ Quiz complete karo!",
    },
}
