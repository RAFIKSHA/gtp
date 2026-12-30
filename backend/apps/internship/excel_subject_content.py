"""
Complete 7-Day Excel Training & Practical Internship Program for Data Analyst Candidates.
Single Subject ('Excel – Data Analytics Mastery') organized into 7 sequential sections
(Day 1 through Day 7) matching the rich Flask subject format + Hinglish Excel screen walkthroughs.
"""

EXCEL_SUBJECT_METADATA = {
    "title": "Excel – Data Analytics Mastery (7-Day Program)",
    "slug": "excel-data-analytics-mastery",
    "track": "Data Analytics",
    "order_index": 17,
    "estimated_hours": 18,
    "is_published": True,
    "description": (
        "Duration: 7 Days (2–3 Hours Daily) · Level: Absolute Beginner to Master/Advanced. "
        "Train candidates to use Microsoft Excel professionally for real-world Data Analytics: "
        "formulas, logical & lookup functions, data cleaning, Pivot Tables, interactive dashboards, "
        "Power Query, and a complete end-to-end Capstone with 5+ business insights."
    ),
}


EXCEL_CAPSTONE_ASSESSMENT = {
    "title": "Excel Data Analytics Mastery — Final Interview & Practical Check",
    "mcqs": [
        {
            "question": "Which Excel cell reference locks ONLY the column while letting the row change when copied down?",
            "options": ["A1", "$A$1", "$A1", "A$1"],
            "correct_index": 2,
            "explanation": "$A1 fixes column A ($) while row 1 remains relative when dragged downward.",
        },
        {
            "question": "Which function removes leading, trailing, and extra middle spaces from dirty customer names?",
            "options": ["CLEAN()", "TRIM()", "PROPER()", "LEN()"],
            "correct_index": 1,
            "explanation": "TRIM() strips leading/trailing spaces and collapses multiple internal spaces into one. CLEAN() removes non-printable characters.",
        },
        {
            "question": "Why is XLOOKUP preferred over classic VLOOKUP for modern Data Analysts?",
            "options": [
                "It requires sorting the lookup column A-Z first",
                "It can look left or right without column index numbers and has built-in if_not_found handling",
                "It deletes duplicate rows automatically",
                "It works only inside Pivot Tables",
            ],
            "correct_index": 1,
            "explanation": "XLOOKUP searches any return column left or right, doesn't break if columns are inserted, and natively handles missing values.",
        },
        {
            "question": "What is the main difference between COUNT(A1:A10) and COUNTA(A1:A10)?",
            "options": [
                "COUNT counts only numeric cells; COUNTA counts all non-empty cells (numbers + text)",
                "COUNTA counts blank cells",
                "COUNT sums the cells; COUNTA averages them",
                "There is no difference",
            ],
            "correct_index": 0,
            "explanation": "COUNT counts numeric values only; COUNTA counts text, dates, errors, and numbers (any non-blank cell).",
        },
        {
            "question": "What does pressing Ctrl + T on a raw dataset create in Excel?",
            "options": [
                "A Text Box",
                "A Dynamic Excel Table that auto-expands formulas, Pivot ranges, and charts when new rows arrive",
                "A Transposed copy",
                "A TRIM formula",
            ],
            "correct_index": 1,
            "explanation": "Ctrl + T converts a range into an official Excel Table supporting structured references and automatic dynamic growth.",
        },
        {
            "question": "In a Pivot Table, what is a Slicer used for?",
            "options": [
                "Splitting text columns by delimiter",
                "Visual clickable filter buttons that control one or multiple Pivot Tables & Charts simultaneously",
                "Rounding decimal currency values",
                "Sorting duplicate rows",
            ],
            "correct_index": 1,
            "explanation": "Slicers provide interactive one-click filtering across connected Pivot Tables on an Excel Dashboard.",
        },
        {
            "question": "In Power Query, when should you use Append Queries vs Merge Queries?",
            "options": [
                "Append stacks tables vertically (combining Jan + Feb sales); Merge joins columns horizontally like SQL/XLOOKUP",
                "Merge deletes duplicates; Append filters dates",
                "They perform the exact same operation",
                "Append works only on PDF files",
            ],
            "correct_index": 0,
            "explanation": "Append unions rows from tables with matching columns; Merge joins two tables on a matching key column.",
        },
    ],
    "coding_challenges": [],
}


EXCEL_SECTIONS = [
    # ------------------------------------------------------------------
    # DAY 1 – EXCEL FUNDAMENTALS (BEGINNER)
    # ------------------------------------------------------------------
    {
        "order_index": 1,
        "title": "Day 1: Excel Fundamentals (Beginner)",
        "slug": "day-1-excel-fundamentals-beginner",
        "summary": (
            "Master the Excel ribbon, workbooks, worksheets, cell coordinates, formatting (number, currency, date), "
            "AutoFill & Flash Fill, core aggregation formulas, and build the Student Marks Management System."
        ),
        "step": {
            "title": "Interface, Formatting, Flash Fill & Student Marks System",
            "order_index": 1,
            "points_reward": 20,
            "learning_objective": (
                "Navigate Excel confidently, format numbers/currency/dates properly, automate entry with AutoFill and Flash Fill, "
                "and build a working Student Marks Management System using SUM, AVERAGE, MIN, MAX, and COUNT."
            ),
            "practical_instructions": (
                "Create a new Excel workbook 'Day1_Student_Marks.xlsx', enter 10 student records across Math, Science, and English, "
                "compute Total, Average, Highest, Lowest, and Student Count, format marks & dates cleanly, and upload a screenshot."
            ),
            "step_by_step_guide": [
                "Open Microsoft Excel and create a Blank Workbook saved as 'Day1_Student_Marks.xlsx'.",
                "Rename Sheet1 to 'Student_Marks' and enter headers in Row 1: Roll No, Student Name, Exam Date, Math, Science, English, Total, Average.",
                "Use AutoFill (drag bottom-right fill handle) to generate Roll Nos 101..110 instantly.",
                "Format Exam Date as DD-MMM-YYYY and add class summary cards using SUM, AVERAGE, MIN, MAX, and COUNT.",
            ],
            "ide_instructions": (
                "File: Excel_Internship/Day1_Student_Marks.xlsx (Sheet: Student_Marks). Capture screenshot showing Formula Bar + Grid."
            ),
            "expected_output": "All 10 students show exact Total & Average marks; Class Summary shows Highest (MAX), Lowest (MIN), and Total Students (COUNT).",
            "code_snippets": [
                {
                    "title": "Day 1 Formula Set — Student Marks Management System",
                    "language": "excel",
                    "filename": "Day1_Student_Marks.xlsx",
                    "folder_path": "Excel_Internship/",
                    "runnable": False,
                    "code": (
                        "Total Marks (G2):      =SUM(D2:F2)\n"
                        "Average Marks (H2):    =AVERAGE(D2:F2)\n"
                        "Class Highest Math:    =MAX(D2:D11)\n"
                        "Class Lowest Math:     =MIN(D2:D11)\n"
                        "Total Students:        =COUNT(A2:A11)\n"
                        "Flash Fill Shortcut:   Ctrl + E  (auto-extract First Name or Roll code from example)\n"
                    ),
                    "expected_output": "G2 = 246 | H2 = 82.0 | Class Highest = 95 | Count = 10",
                    "explanation": "Every Excel formula starts with '='. Drag the fill handle (bottom-right '+' on G2) downward to copy the formula across all students.",
                }
            ],
            "common_errors": [
                {
                    "error": "#### appearing inside a Date or Number cell",
                    "cause": "Column width is too narrow to display the formatted number or date.",
                    "fix": "Double-click the right edge of the column header (between C and D) to AutoFit width.",
                },
                {
                    "error": "Formula shows literally '=SUM(D2:F2)' instead of calculating",
                    "cause": "Cell was formatted as Text or has a leading space before '='.",
                    "fix": "Change Number Format to General (Home tab) and press F2 then Enter.",
                },
            ],
            "lesson_data": {
                "project_milestone": "Practical 1: Student Marks Management System (Day 1)",
                "topics_covered": [
                    "Excel interface & Ribbon",
                    "Workbook vs Worksheet",
                    "Rows, columns & cells",
                    "Number, currency & date formatting",
                    "AutoFill & Flash Fill (Ctrl+E)",
                    "SUM, AVERAGE, MIN, MAX, COUNT",
                ],
                "simple_explanation": [
                    "An Excel file is a Workbook (.xlsx) containing one or more tabs called Worksheets. Every box on the grid is a Cell identified by Column Letter + Row Number (like D2).",
                    "Clean formatting separates raw numbers from how they look: Currency (₹ / $), Percentage (%), and Dates (DD-MMM-YYYY) must use Home -> Number Format instead of typing ₹ or % manually.",
                    "AutoFill drags sequences like 101, 102... or Jan, Feb..., while Flash Fill (Ctrl + E) detects patterns like splitting 'Aarav Sharma' into 'Aarav' automatically after 1 typed example!",
                    "SUM(), AVERAGE(), MIN(), MAX(), and COUNT() are the 5 essential formulas every Data Analyst runs first to profile any numeric dataset.",
                ],
                "important_notes": [
                    "Never type commas or currency symbols directly inside numeric cells — apply Number Formatting instead so formulas still calculate.",
                    "Ctrl + ; inserts Today's Date; Ctrl + S saves your workbook.",
                ],
                "interview_questions": [
                    {
                        "question": "What is the difference between a Workbook and a Worksheet in Excel?",
                        "answer": "A Workbook is the entire .xlsx Excel file, while a Worksheet is an individual tab/page inside that workbook containing rows and columns.",
                    },
                    {
                        "question": "When do you use Flash Fill (Ctrl + E) vs AutoFill?",
                        "answer": "AutoFill copies values, formulas, or sequential series (1, 2, 3 or dates). Flash Fill recognizes text patterns from an example (like extracting first names or formatting phone numbers) without writing a formula.",
                    },
                ],
                "screen_walkthrough": {
                    "intro_title": "Day 1: Excel Interface & Student Marks System (Screen by Screen)",
                    "intro_subtitle": "Absolute beginner setup: grid samjho, Flash Fill chalao, aur Student Marks table banao.",
                    "steps": [
                        {
                            "step_number": 1,
                            "title": "Headers & AutoFill se Roll Numbers generate karo",
                            "bullets": [
                                "Excel kholo → Blank Workbook → Sheet1 par right-click karke 'Student_Marks' rename karo",
                                "Cell A2 mein 101 aur A3 mein 102 likho, dono select karke bottom-right green dot (Fill Handle) ko neeche drag karo",
                            ],
                            "screen": {
                                "kind": "excel",
                                "tab_title": "Day1_Student_Marks.xlsx",
                                "ribbon_active_tab": "Home",
                                "active_cell": "G2",
                                "formula_bar": "=SUM(D2:F2)",
                                "sheet_tabs": ["Student_Marks", "Summary"],
                                "excel_columns": ["A (Roll)", "B (Name)", "C (Exam Date)", "D (Math)", "E (Sci)", "F (Eng)", "G (Total)"],
                                "excel_rows": [
                                    {"row_num": 1, "cells": [
                                        {"text": "Roll No", "header": True}, {"text": "Name", "header": True},
                                        {"text": "Date", "header": True}, {"text": "Math", "header": True},
                                        {"text": "Science", "header": True}, {"text": "English", "header": True},
                                        {"text": "Total", "header": True},
                                    ]},
                                    {"row_num": 2, "cells": [
                                        {"text": "101"}, {"text": "Aarav Sharma"}, {"text": "15-Dec-2026"},
                                        {"text": "84"}, {"text": "79"}, {"text": "83"},
                                        {"text": "=SUM(D2:F2) -> 246", "hot": True},
                                    ]},
                                    {"row_num": 3, "cells": [
                                        {"text": "102"}, {"text": "Riya Verma"}, {"text": "15-Dec-2026"},
                                        {"text": "92"}, {"text": "88"}, {"text": "90"},
                                        {"text": "270", "badge": "ok"},
                                    ]},
                                ],
                            },
                            "success_check": "G2 mein =SUM(D2:F2) likhte hi 246 aa jaye aur drag karne par Riya ka Total 270 dikhe.",
                        },
                        {
                            "step_number": 2,
                            "title": "AVERAGE, MIN, MAX aur COUNT se Class Summary nikalo",
                            "bullets": [
                                "Column H mein =AVERAGE(D2:F2) lagao aur Home tab se decimals 1 place tak set karo",
                                "Neeche summary rows mein Class Highest (=MAX), Lowest (=MIN), aur Count (=COUNT) calculate karo",
                            ],
                            "command_or_code": "=SUM(D2:F2)\n=AVERAGE(D2:F2)\n=MAX(D2:D11)\n=MIN(D2:D11)\n=COUNT(A2:A11)",
                            "success_check": "Koi #### error na dikhe aur saare 10 students count hon.",
                        },
                    ],
                    "code_flow": "Select Cell → Type '=' → Choose Function (SUM / AVERAGE / MAX) → Select Range (D2:F2) → Enter",
                    "code_parts": [
                        {
                            "title": "Core Day 1 Formulas",
                            "code": "=SUM(D2:F2)   |   =AVERAGE(D2:F2)   |   =COUNT(A2:A11)",
                            "points": [
                                {"token": "=", "meaning": "Excel ko batata hai ki ye normal text nahi, calculation formula hai"},
                                {"token": "D2:F2", "meaning": "Range operator ':' — D2 se lekar F2 tak sabhi cells include karta hai"},
                                {"token": "COUNT()", "meaning": "Sirf numeric cells ginta hai (roll numbers ya marks ke liye best)"},
                            ],
                            "analogy": "Calculator mein har number alag type karne ke bajaye Excel ko poori row/column ka range pakda dena.",
                        }
                    ],
                },
            },
        },
    },

    # ------------------------------------------------------------------
    # DAY 2 – ESSENTIAL EXCEL FUNCTIONS
    # ------------------------------------------------------------------
    {
        "order_index": 2,
        "title": "Day 2: Essential Excel Functions",
        "slug": "day-2-essential-excel-functions",
        "summary": (
            "Master Relative vs Absolute ($A$1) & Mixed references, logical tests (IF, AND, OR, NOT), conditional counting/summing "
            "(COUNTIF/S, SUMIF/S, AVERAGEIF/S), ROUND, IFERROR, and build the Employee Salary Management System."
        ),
        "step": {
            "title": "Cell References ($), Logical & Conditional Payroll Functions",
            "order_index": 1,
            "points_reward": 25,
            "learning_objective": (
                "Lock tax/bonus rates with Absolute ($) references, write multi-condition IF/AND/OR rules, "
                "compute departmental totals via SUMIFS/COUNTIFS/AVERAGEIFS, and safeguard formulas with ROUND & IFERROR."
            ),
            "practical_instructions": (
                "Create 'Day2_Employee_Salary.xlsx' with 12 employees (Dept, Basic Salary, Attendance %, Performance Rating), "
                "apply locked Tax % ($K$1), calculate HRA/Bonus/Tax/Net Salary, and build a Department Payroll Summary table."
            ),
            "step_by_step_guide": [
                "Put Global Tax Rate '10%' in cell K1 and Bonus Threshold in K2.",
                "Use Relative + Absolute reference in Tax column: '=E2*$K$1' (press F4 to add $ signs!).",
                "Calculate Bonus eligibility with IF + AND: '=IF(AND(C2>=90, D2>=4), E2*0.15, 0)'.",
                "Build Department Summary using SUMIFS, COUNTIFS, and AVERAGEIFS + wrap division formulas with IFERROR(..., 0).",
            ],
            "ide_instructions": "File: Excel_Internship/Day2_Employee_Salary.xlsx. Press F4 while editing a cell reference to toggle $A$1.",
            "expected_output": "Copy-down Tax formula stays locked to $K$1; IT & Sales departments display exact Headcount, Total Payroll, and Avg Salary.",
            "code_snippets": [
                {
                    "title": "Day 2 Formulas — Employee Salary Management System",
                    "language": "excel",
                    "filename": "Day2_Employee_Salary.xlsx",
                    "folder_path": "Excel_Internship/",
                    "runnable": False,
                    "code": (
                        "Locked Tax (G2):           =ROUND(E2*$K$1, 0)\n"
                        "Performance Bonus (F2):    =IF(AND(C2>=90, D2>=4), E2*0.15, 0)\n"
                        "Net Salary (H2):           =ROUND(E2+F2-G2, 0)\n"
                        "Safe Ratio with IFERROR:   =IFERROR(H2/C2, 0)\n"
                        "Dept Headcount (COUNTIFS): =COUNTIFS(B2:B13, \"IT\", E2:E13, \">50000\")\n"
                        "Dept Payroll (SUMIFS):     =SUMIFS(H2:H13, B2:B13, \"IT\")\n"
                        "Dept Avg (AVERAGEIFS):     =AVERAGEIFS(H2:H13, B2:B13, \"IT\")\n"
                    ),
                }
            ],
            "common_errors": [
                {
                    "error": "Dragging Tax formula down gives 0 from Row 3 onwards",
                    "cause": "Tax cell K1 wasn't locked with '$', so Row 3 pointed to empty cell K2/K3.",
                    "fix": "Select K1 inside the formula bar and press F4 to turn it into '$K$1'.",
                }
            ],
            "lesson_data": {
                "project_milestone": "Practical 2: Employee Salary Management System (Day 2)",
                "topics_covered": [
                    "Relative, Absolute & Mixed ($)",
                    "IF, AND, OR, NOT",
                    "COUNT, COUNTA, COUNTBLANK",
                    "COUNTIF / COUNTIFS",
                    "SUMIF / SUMIFS",
                    "AVERAGEIF / AVERAGEIFS",
                    "ROUND, ROUNDUP, ROUNDDOWN, IFERROR",
                ],
                "simple_explanation": [
                    "Relative references (E2) shift when copied; Absolute references ($K$1) stay frozen on one cell (like a Tax % rate); Mixed references ($A2 or A$2) lock only column or row — essential for pricing matrices!",
                    "IF(test, true_val, false_val) makes decisions. Combining AND(), OR(), NOT() enforces multi-rule business logic like Bonus eligibility.",
                    "SUMIFS, COUNTIFS, and AVERAGEIFS aggregate filtered subsets without manually sorting data — the bread and butter of analyst KPI tables.",
                    "Always wrap division or lookup formulas inside IFERROR(formula, 0) so #DIV/0! or #N/A never ruins a management report.",
                ],
                "interview_questions": [
                    {
                        "question": "What happens when you press F4 on a cell reference in Excel?",
                        "answer": "F4 cycles through reference locks: A1 (relative) -> $A$1 (both locked) -> A$1 (row locked) -> $A1 (column locked).",
                    },
                    {
                        "question": "Difference between SUMIF and SUMIFS?",
                        "answer": "SUMIF checks a single condition and puts the sum_range last. SUMIFS checks one or multiple conditions and puts sum_range as the very first argument.",
                    },
                ],
                "screen_walkthrough": {
                    "intro_title": "Day 2: Payroll Formulas & $ Locking (Screen by Screen)",
                    "intro_subtitle": "Employee Salary sheet mein Tax rate lock karna aur SUMIFS/COUNTIFS se Dept summary nikalna seekho.",
                    "steps": [
                        {
                            "step_number": 1,
                            "title": "Absolute reference ($K$1) se Tax aur Bonus calculate karo",
                            "bullets": [
                                "Cell K1 mein Tax Rate 10% likho, aur Tax cell mein =ROUND(E2*$K$1, 0) daalo",
                                "F4 dabane se $K$1 lock ho jata hai — neeche drag karne par bhi K1 nahi hilega",
                            ],
                            "screen": {
                                "kind": "excel",
                                "tab_title": "Day2_Employee_Salary.xlsx",
                                "ribbon_active_tab": "Formulas",
                                "active_cell": "F2",
                                "formula_bar": "=IF(AND(C2>=90,D2>=4),E2*0.15,0)",
                                "sheet_tabs": ["Payroll", "Dept_Summary"],
                                "excel_columns": ["A (Emp)", "B (Dept)", "C (Att%)", "D (Rating)", "E (Basic)", "F (Bonus)", "G (Tax 10%)"],
                                "excel_rows": [
                                    {"row_num": 1, "cells": [
                                        {"text": "Employee", "header": True}, {"text": "Dept", "header": True},
                                        {"text": "Att %", "header": True}, {"text": "Rating", "header": True},
                                        {"text": "Basic", "header": True}, {"text": "Bonus", "header": True},
                                        {"text": "Tax ($K$1)", "header": True},
                                    ]},
                                    {"row_num": 2, "cells": [
                                        {"text": "Neha K."}, {"text": "IT"}, {"text": "95"},
                                        {"text": "4.5"}, {"text": "60000"},
                                        {"text": "9000", "hot": True}, {"text": "6000"},
                                    ]},
                                    {"row_num": 3, "cells": [
                                        {"text": "Rohit M."}, {"text": "Sales"}, {"text": "82"},
                                        {"text": "3.8"}, {"text": "45000"},
                                        {"text": "0", "badge": "warn"}, {"text": "4500"},
                                    ]},
                                ],
                            },
                            "success_check": "Neha ko 9000 bonus aur 6000 tax dikhe; Rohit ka bonus 0 aaye.",
                        }
                    ],
                    "code_parts": [
                        {
                            "title": "SUMIFS Syntax vs IF+AND",
                            "code": "=SUMIFS(H2:H13, B2:B13, \"IT\")\n=IF(AND(C2>=90, D2>=4), E2*0.15, 0)",
                            "points": [
                                {"token": "$K$1", "meaning": "Dollar sign column K aur row 1 dono ko freeze rakhta hai"},
                                {"token": "AND(...)", "meaning": "Dono conditions true hongi tabhi Bonus milega"},
                                {"token": "ROUND(..., 0)", "meaning": "Decimal paise hata kar nearest whole rupee deta hai"},
                            ],
                        }
                    ],
                },
            },
        },
    },

    # ------------------------------------------------------------------
    # DAY 3 – DATA CLEANING & TEXT FUNCTIONS
    # ------------------------------------------------------------------
    {
        "order_index": 3,
        "title": "Day 3: Data Cleaning & Text Functions",
        "slug": "day-3-data-cleaning-text-functions",
        "summary": (
            "Clean messy real-world datasets using Sorting, Filtering, Remove Duplicates, Text to Columns, "
            "TRIM, CLEAN, LEFT/RIGHT/MID, TEXTJOIN, PROPER, Data Validation & Conditional Formatting on E-commerce Customers."
        ),
        "step": {
            "title": "Text Cleaning, Deduplication & Validation Rules",
            "order_index": 1,
            "points_reward": 25,
            "learning_objective": (
                "Transform dirty e-commerce customer records using TRIM/PROPER/LEFT/MID/TEXTJOIN, split columns, "
                "remove duplicates, enforce dropdown validation, and highlight anomalies via Conditional Formatting."
            ),
            "practical_instructions": (
                "Create 'Day3_Ecommerce_Cleaning.xlsx' with messy customer names ('  aArAv   sHaRmA '), duplicate emails, "
                "phone numbers with spaces, full addresses needing Text-to-Columns split, and clean every column."
            ),
            "step_by_step_guide": [
                "Paste raw dirty customer data into Sheet 'Raw_Data', then copy to 'Cleaned_Customers'.",
                "Run Data -> Remove Duplicates on Email column to delete duplicate customer rows.",
                "Clean names with '=PROPER(TRIM(CLEAN(A2)))' and extract area codes with LEFT/RIGHT/MID.",
                "Use Data -> Data Validation (List: Active, Inactive, VIP) and Home -> Conditional Formatting to highlight VIP rows.",
            ],
            "ide_instructions": "File: Excel_Internship/Day3_Ecommerce_Cleaning.xlsx. Use Paste Values (Ctrl+Alt+V -> V) after cleaning formulas.",
            "expected_output": "Zero duplicate emails, uniform Title Case customer names, valid 10-digit phones, and color-coded status badges.",
            "code_snippets": [
                {
                    "title": "Day 3 Cleaning Formulas — E-commerce Customer DB",
                    "language": "excel",
                    "filename": "Day3_Ecommerce_Cleaning.xlsx",
                    "folder_path": "Excel_Internship/",
                    "runnable": False,
                    "code": (
                        "Clean Name:           =PROPER(TRIM(CLEAN(A2)))\n"
                        "Clean Email:          =LOWER(TRIM(B2))\n"
                        "First Name Only:      =LEFT(C2, FIND(\" \", C2)-1)\n"
                        "Check 10-Digit Phone: =IF(LEN(TRIM(D2))=10, \"Valid\", \"Check Phone\")\n"
                        "Full City-State Tag:  =TEXTJOIN(\", \", TRUE, E2, F2)\n"
                    ),
                }
            ],
            "common_errors": [
                {
                    "error": "#VALUE! from FIND(\" \", C2) on single-word names",
                    "cause": "FIND returns #VALUE! when no space exists inside a single-word name.",
                    "fix": "Wrap safely: =IFERROR(LEFT(C2, FIND(\" \", C2)-1), C2).",
                }
            ],
            "lesson_data": {
                "project_milestone": "Practical 3: E-commerce Customer Database Cleaning (Day 3)",
                "topics_covered": [
                    "Sorting & AutoFilter (Ctrl+Shift+L)",
                    "Remove Duplicates & Find/Replace",
                    "Text to Columns",
                    "TRIM, CLEAN, LEN",
                    "LEFT, RIGHT, MID, FIND, SEARCH",
                    "UPPER, LOWER, PROPER, TEXTJOIN",
                    "Data Validation & Conditional Formatting",
                ],
                "simple_explanation": [
                    "80% of a Data Analyst's job is cleaning messy exports. Extra spaces cause VLOOKUP/Pivot mismatch, so PROPER(TRIM(CLEAN(text))) is your fastest universal text cleaner.",
                    "FIND() is case-sensitive while SEARCH() ignores uppercase/lowercase. Pairing LEFT/MID with FIND splits names, domains, or product codes reliably.",
                    "Data Validation prevents future bad entries via strict dropdown lists, while Conditional Formatting highlights duplicates, blanks, or VIP orders visually.",
                ],
                "interview_questions": [
                    {
                        "question": "Difference between FIND and SEARCH in Excel?",
                        "answer": "FIND is case-sensitive and does not allow wildcards (* or ?). SEARCH is case-insensitive and supports wildcards.",
                    },
                    {
                        "question": "How does TEXTJOIN improve upon CONCAT?",
                        "answer": "TEXTJOIN accepts a delimiter (like ', ') once across a range and can automatically skip blank cells (ignore_empty=TRUE).",
                    },
                ],
                "screen_walkthrough": {
                    "intro_title": "Day 3: E-commerce Data Cleaning (Screen by Screen)",
                    "intro_subtitle": "Messy spaces, duplicate emails aur broken case ko ek formula aur Data tools se saaf karo.",
                    "steps": [
                        {
                            "step_number": 1,
                            "title": "PROPER(TRIM(CLEAN())) se Customer Names saaf karo",
                            "bullets": [
                                "Messy data mein '  aArAv   sHaRmA ' jaise extra spaces aur galat capitals hote hain",
                                "Column D mein =PROPER(TRIM(CLEAN(A2))) likho — ek second mein 'Aarav Sharma' ban jayega",
                            ],
                            "screen": {
                                "kind": "excel",
                                "tab_title": "Day3_Ecommerce_Cleaning.xlsx",
                                "ribbon_active_tab": "Data",
                                "active_cell": "B2",
                                "formula_bar": "=PROPER(TRIM(CLEAN(A2)))",
                                "sheet_tabs": ["Cleaned_Customers", "Raw_Data"],
                                "excel_columns": ["A (Raw Name)", "B (Clean Name)", "C (LEN Check)", "D (Status Dropdown)"],
                                "excel_rows": [
                                    {"row_num": 1, "cells": [
                                        {"text": "Raw Name", "header": True}, {"text": "Clean Name", "header": True},
                                        {"text": "Phone Valid", "header": True}, {"text": "Segment", "header": True},
                                    ]},
                                    {"row_num": 2, "cells": [
                                        {"text": "  aArAv   sHaRmA"}, {"text": "Aarav Sharma", "hot": True},
                                        {"text": "Valid", "badge": "ok"}, {"text": "VIP ▾", "badge": "info"},
                                    ]},
                                    {"row_num": 3, "cells": [
                                        {"text": "PRIYA  patel  "}, {"text": "Priya Patel", "badge": "ok"},
                                        {"text": "Check Phone", "badge": "warn"}, {"text": "Active ▾"},
                                    ]},
                                ],
                            },
                            "success_check": "Har name Title Case mein bina extra space ke dikhe aur VIP badge green/purple highlight ho.",
                        }
                    ],
                    "code_parts": [
                        {
                            "title": "Cleaning Pipeline Formula",
                            "code": "=PROPER(TRIM(CLEAN(A2)))\n=TEXTJOIN(\", \", TRUE, E2, F2)",
                            "points": [
                                {"token": "CLEAN()", "meaning": "Hidden line breaks aur non-printable symbols hatata hai"},
                                {"token": "TRIM()", "meaning": "Shuru, end aur beech ke extra spaces saaf karta hai"},
                                {"token": "PROPER()", "meaning": "Har word ka pehla letter Capital karta hai (Title Case)"},
                            ],
                        }
                    ],
                },
            },
        },
    },

    # ------------------------------------------------------------------
    # DAY 4 – LOOKUP & ADVANCED FUNCTIONS
    # ------------------------------------------------------------------
    {
        "order_index": 4,
        "title": "Day 4: Lookup & Advanced Functions",
        "slug": "day-4-lookup-advanced-functions",
        "summary": (
            "Master VLOOKUP, HLOOKUP, XLOOKUP, INDEX+MATCH, IFS, SWITCH, Dynamic Arrays (UNIQUE, SORT, FILTER), "
            "Date math (TODAY, DATEDIF), and build the Product Inventory Management System."
        ),
        "step": {
            "title": "XLOOKUP, INDEX+MATCH, Dynamic Arrays & Inventory Tracking",
            "order_index": 1,
            "points_reward": 30,
            "learning_objective": (
                "Connect relational tables using XLOOKUP / VLOOKUP / INDEX+MATCH, categorize stock status via IFS & SWITCH, "
                "extract live filtered tables with UNIQUE/SORT/FILTER, and track expiry days using DATEDIF."
            ),
            "practical_instructions": (
                "Create 'Day4_Product_Inventory.xlsx' with two sheets: 'Products_Master' (SKU, Name, Category, Unit Price) "
                "and 'Stock_Orders' looking up Product Name & Price via XLOOKUP / INDEX+MATCH, computing Stock Alerts and Expiry Days."
            ),
            "step_by_step_guide": [
                "On 'Stock_Orders', look up Product Name & Price from 'Products_Master' by SKU using XLOOKUP (or INDEX+MATCH).",
                "Tag reorder status using IFS(): '=IFS(E2=0, \"Out of Stock\", E2<15, \"Reorder Soon\", TRUE, \"Healthy\")'.",
                "Compute Days Since Restock using '=DATEDIF(F2, TODAY(), \"D\")' or '=TODAY()-F2'.",
                "Generate an automated Low-Stock Watchlist panel using FILTER() and SORT().",
            ],
            "ide_instructions": "File: Excel_Internship/Day4_Product_Inventory.xlsx. Lock lookup ranges ($A$2:$A$50) so dragging down never shifts tables.",
            "expected_output": "Entering any SKU auto-fills Product Name, Price, Category, and updates the live Low-Stock FILTER table.",
            "code_snippets": [
                {
                    "title": "Day 4 Lookup & Dynamic Array Formulas",
                    "language": "excel",
                    "filename": "Day4_Product_Inventory.xlsx",
                    "folder_path": "Excel_Internship/",
                    "runnable": False,
                    "code": (
                        "XLOOKUP Price:        =XLOOKUP(A2, Products!$A$2:$A$25, Products!$D$2:$D$25, 0)\n"
                        "Classic VLOOKUP:      =IFERROR(VLOOKUP(A2, Products!$A$2:$D$25, 4, FALSE), 0)\n"
                        "INDEX + MATCH:        =INDEX(Products!$D$2:$D$25, MATCH(A2, Products!$A$2:$A$25, 0))\n"
                        "Stock Alert (IFS):    =IFS(E2=0, \"Out of Stock\", E2<15, \"Reorder Now\", TRUE, \"OK\")\n"
                        "Days Held (DATEDIF):  =DATEDIF(F2, TODAY(), \"D\")\n"
                        "Live Low-Stock List:  =SORT(FILTER(B2:E25, E2:E25<15, \"All Stocked\"), 4, 1)\n"
                        "Distinct Categories:  =UNIQUE(C2:C25)\n"
                    ),
                }
            ],
            "common_errors": [
                {
                    "error": "#N/A error on VLOOKUP / XLOOKUP even though SKU looks identical",
                    "cause": "Trailing spaces or SKU stored as Text in one sheet vs Number in the other.",
                    "fix": "Run TRIM() and ensure matching Number/Text formatting across both SKU columns.",
                },
                {
                    "error": "#SPILL! error on UNIQUE / FILTER / SORT",
                    "cause": "Cells below or right of the formula contain existing values blocking dynamic array spill.",
                    "fix": "Clear empty/old data below the dynamic array cell so Excel can spill results freely.",
                },
            ],
            "lesson_data": {
                "project_milestone": "Practical 4: Product Inventory Management System (Day 4)",
                "topics_covered": [
                    "VLOOKUP & HLOOKUP",
                    "XLOOKUP",
                    "INDEX + MATCH",
                    "Nested IF, IFS, SWITCH",
                    "UNIQUE, SORT, FILTER",
                    "TODAY, NOW, YEAR, MONTH, DAY, DATEDIF",
                ],
                "simple_explanation": [
                    "Lookups link tables across sheets without manual copy-paste. VLOOKUP searches left-to-right (always use FALSE for exact match), while INDEX + MATCH and modern XLOOKUP look in ANY direction cleanly.",
                    "IFS() replaces messy nested IF((IF(...))) ladders with clean condition/value pairs, and SWITCH() maps exact codes (1->Jan, 2->Feb) concisely.",
                    "Modern Dynamic Arrays (UNIQUE, SORT, FILTER) spill live lists that automatically refresh whenever underlying inventory changes!",
                ],
                "interview_questions": [
                    {
                        "question": "Why is INDEX + MATCH considered superior to VLOOKUP?",
                        "answer": "VLOOKUP breaks if a new column is inserted (hardcoded col_index_num) and cannot look left of the lookup column. INDEX+MATCH dynamically tracks the exact column and looks both left and right.",
                    },
                    {
                        "question": "What causes a #SPILL! error in modern Excel?",
                        "answer": "Dynamic array formulas like FILTER(), SORT(), or UNIQUE() return multiple cells, and #SPILL! occurs when another value or merged cell blocks that output area.",
                    },
                ],
                "screen_walkthrough": {
                    "intro_title": "Day 4: XLOOKUP & Live Inventory Watchlist (Screen by Screen)",
                    "intro_subtitle": "Products sheet se price auto-fetch karo aur FILTER + IFS se Low-Stock alert table banao.",
                    "steps": [
                        {
                            "step_number": 1,
                            "title": "XLOOKUP / INDEX+MATCH se SKU details pull karo",
                            "bullets": [
                                "SKU enter karte hi Price aur Product Name 'Products' sheet se auto-fill ho jayein",
                                "Column E mein IFS() laga kar 'Reorder Now' alert highlight karo",
                            ],
                            "screen": {
                                "kind": "excel",
                                "tab_title": "Day4_Product_Inventory.xlsx",
                                "ribbon_active_tab": "Formulas",
                                "active_cell": "C2",
                                "formula_bar": "=XLOOKUP(A2, Products!$A$2:$A$25, Products!$D$2:$D$25, 0)",
                                "sheet_tabs": ["Stock_Orders", "Products", "Low_Stock_FILTER"],
                                "excel_columns": ["A (SKU)", "B (Item)", "C (Unit Price)", "D (Qty)", "E (Status IFS)"],
                                "excel_rows": [
                                    {"row_num": 1, "cells": [
                                        {"text": "SKU", "header": True}, {"text": "Product", "header": True},
                                        {"text": "Price", "header": True}, {"text": "Qty", "header": True},
                                        {"text": "Stock Status", "header": True},
                                    ]},
                                    {"row_num": 2, "cells": [
                                        {"text": "SKU-101"}, {"text": "USB-C Hub"},
                                        {"text": "1499", "hot": True}, {"text": "8"},
                                        {"text": "Reorder Now", "badge": "warn"},
                                    ]},
                                    {"row_num": 3, "cells": [
                                        {"text": "SKU-102"}, {"text": "Mechanical Keyb"},
                                        {"text": "3299"}, {"text": "42"},
                                        {"text": "OK", "badge": "ok"},
                                    ]},
                                ],
                            },
                            "success_check": "SKU badalte hi Price update ho aur Qty < 15 par 'Reorder Now' dikhe.",
                        }
                    ],
                    "code_parts": [
                        {
                            "title": "Lookup + Dynamic Filter",
                            "code": "=XLOOKUP(A2, Products!$A$2:$A$25, Products!$D$2:$D$25, 0)\n=SORT(FILTER(B2:E25, E2:E25<15), 4, 1)",
                            "points": [
                                {"token": "0 (4th arg)", "meaning": "Agar SKU missing ho to #N/A ke bajaye cleanly 0 return kare"},
                                {"token": "FILTER(...)", "meaning": "Sirf wo products nikalta hai jinki Qty 15 se kam hai"},
                                {"token": "DATEDIF(d1, TODAY(), \"D\")", "meaning": "Do dates ke beech exact days ginta hai"},
                            ],
                        }
                    ],
                },
            },
        },
    },

    # ------------------------------------------------------------------
    # DAY 5 – DATA ANALYSIS & PIVOT TABLES
    # ------------------------------------------------------------------
    {
        "order_index": 5,
        "title": "Day 5: Data Analysis & Pivot Tables",
        "slug": "day-5-data-analysis-pivot-tables",
        "summary": (
            "Convert 1,000+ retail rows into dynamic Excel Tables (Ctrl+T), build Pivot Tables & Pivot Charts, "
            "group dates by Month/Quarter, wire Slicers & Timelines, Subtotals, and run Goal Seek What-If analysis."
        ),
        "step": {
            "title": "Excel Tables, Pivot Tables, Slicers & Goal Seek (1,000+ Rows)",
            "order_index": 1,
            "points_reward": 30,
            "learning_objective": (
                "Analyze a 1,000+ row Retail Sales dataset in seconds using Excel Tables, multi-dimensional Pivot Tables, "
                "date grouping, interactive Slicers & Timelines, and What-If Goal Seek targets."
            ),
            "practical_instructions": (
                "Load or generate 1,000+ retail transactions (Order Date, Region, Category, Sales, Profit), press Ctrl+T, "
                "insert 2 Pivot Tables (Revenue by Region/Category & Monthly Trend), attach Region Slicer + Date Timeline, and run Goal Seek."
            ),
            "step_by_step_guide": [
                "Select dataset -> press Ctrl + T -> name table 'SalesData' under Table Design.",
                "Click Insert -> PivotTable -> New Worksheet. Drag Category to Rows, Region to Columns, Revenue to Values.",
                "Build a second Pivot Table with Order Date in Rows -> Right-click date -> Group by Months & Quarters.",
                "Insert Slicer (Region, Category) and Timeline (Order Date) + test Data -> What-If Analysis -> Goal Seek.",
            ],
            "ide_instructions": "File: Excel_Internship/Day5_Retail_Sales_Pivot.xlsx. Right-click inside any Pivot Table -> Refresh after editing source data.",
            "expected_output": "Instant Region x Category summary matrix + Monthly revenue breakdown controlled by Slicers.",
            "code_snippets": [
                {
                    "title": "Day 5 Pivot & Goal Seek Analyst Workflow",
                    "language": "excel",
                    "filename": "Day5_Retail_Sales_Pivot.xlsx",
                    "folder_path": "Excel_Internship/",
                    "runnable": False,
                    "code": (
                        "1. Convert to Excel Table:    Ctrl + T  -> Rename to 'SalesData'\n"
                        "2. Structured Table Total:    =SUM(SalesData[Revenue])\n"
                        "3. Calculated Margin Field:   PivotTable Analyze -> Fields, Items & Sets -> Profit / Revenue\n"
                        "4. Group Dates Monthly:       Right-click Date Row in Pivot -> Group -> Months + Years\n"
                        "5. What-If Goal Seek:         Data -> What-If Analysis -> Goal Seek\n"
                        "                              (Set Cell: Net_Profit, To Value: 500000, By Changing: Units_Sold)\n"
                    ),
                }
            ],
            "common_errors": [
                {
                    "error": "Pivot Table 'Group' option disabled or greyed out on Date column",
                    "cause": "One or more cells in the Date column are blank or stored as Text.",
                    "fix": "Clean/convert all dates to true Date format, refresh Pivot, then Group by Months/Years.",
                }
            ],
            "lesson_data": {
                "project_milestone": "Practical 5: Retail Sales Analysis (1,000+ Records) (Day 5)",
                "topics_covered": [
                    "Excel Tables (Ctrl+T)",
                    "Pivot Tables & Pivot Charts",
                    "Grouping & Summarizing Data",
                    "Slicers & Timelines",
                    "Subtotals & Grand Totals",
                    "What-If Analysis & Goal Seek",
                ],
                "simple_explanation": [
                    "Pivot Tables summarize thousands of rows in 5 seconds without writing a single formula — dragging fields into Rows, Columns, Values, and Filters lets you slice business metrics from any angle.",
                    "Always convert raw data into an Excel Table (Ctrl + T) BEFORE inserting Pivot Tables so adding rows next month only needs one 'Refresh All' click.",
                    "Goal Seek solves backwards: tell Excel your target Profit (₹5,00,000) and which input variable (Units Sold or Price) to adjust automatically.",
                ],
                "interview_questions": [
                    {
                        "question": "Why convert raw data to an Excel Table (Ctrl + T) before building Pivot Tables?",
                        "answer": "Tables automatically expand their range when new rows are added, ensuring Pivot Tables pick up fresh data on Refresh without redefining cell ranges.",
                    },
                    {
                        "question": "What does Goal Seek do in Excel What-If Analysis?",
                        "answer": "Goal Seek automatically finds the exact input value needed in one cell so a dependent formula cell hits a specified target output.",
                    },
                ],
                "screen_walkthrough": {
                    "intro_title": "Day 5: Pivot Table & Slicer Analysis (Screen by Screen)",
                    "intro_subtitle": "1,000+ Retail rows ko Ctrl+T Table bana kar Pivot Summary, Slicers aur Goal Seek lagana seekho.",
                    "steps": [
                        {
                            "step_number": 1,
                            "title": "Insert PivotTable + Group by Month + Slicer connect karo",
                            "bullets": [
                                "Ctrl + T se table banao, phir Insert → PivotTable → New Worksheet click karo",
                                "PivotTable Analyze → Insert Slicer se Region buttons add karo",
                            ],
                            "screen": {
                                "kind": "excel",
                                "tab_title": "Day5_Retail_Sales_Pivot.xlsx",
                                "ribbon_active_tab": "Insert",
                                "active_cell": "B4",
                                "formula_bar": "PivotTable: Sum of Revenue by Region & Category",
                                "sheet_tabs": ["Pivot_Analysis", "SalesData (1000+ rows)"],
                                "excel_columns": ["Row Labels", "North", "South", "West", "Grand Total"],
                                "excel_rows": [
                                    {"row_num": 1, "cells": [
                                        {"text": "Category", "header": True}, {"text": "North", "header": True},
                                        {"text": "South", "header": True}, {"text": "West", "header": True},
                                        {"text": "Grand Total", "header": True},
                                    ]},
                                    {"row_num": 2, "cells": [
                                        {"text": "Electronics"}, {"text": "₹4,20,000"},
                                        {"text": "₹5,10,000"}, {"text": "₹3,80,000"},
                                        {"text": "₹13,10,000", "hot": True},
                                    ]},
                                    {"row_num": 3, "cells": [
                                        {"text": "Apparel"}, {"text": "₹2,15,000"},
                                        {"text": "₹1,95,000"}, {"text": "₹2,60,000"},
                                        {"text": "₹6,70,000", "badge": "ok"},
                                    ]},
                                ],
                                "excel_chart": {
                                    "title": "Slicer Active: All Regions · Pivot Revenue Share",
                                    "bars": [
                                        {"label": "Electronics", "value": "66%", "pct": 85},
                                        {"label": "Apparel", "value": "34%", "pct": 48},
                                        {"label": "Top Region", "value": "South", "pct": 92},
                                        {"label": "Rows Analyzed", "value": "1,240", "pct": 100},
                                    ],
                                },
                            },
                            "success_check": "Slicer button click karte hi Pivot table ke saare totals instantly update hon.",
                        }
                    ],
                    "code_parts": [
                        {
                            "title": "Table & Goal Seek Logic",
                            "code": "Ctrl + T  ->  SalesData\nCalculated Field: Profit Margin = Profit / Revenue",
                            "points": [
                                {"token": "Report Connections", "meaning": "Slicer par right-click karke ek hi click se sabhi Pivot Tables link karo"},
                                {"token": "Goal Seek", "meaning": "Target revenue achieve karne ke liye exact units required turant nikalta hai"},
                            ],
                        }
                    ],
                },
            },
        },
    },

    # ------------------------------------------------------------------
    # DAY 6 – EXCEL DASHBOARD & VISUALIZATION
    # ------------------------------------------------------------------
    {
        "order_index": 6,
        "title": "Day 6: Excel Dashboard & Visualization",
        "slug": "day-6-excel-dashboard-visualization",
        "summary": (
            "Design executive-grade Interactive Sales Dashboards using Bar, Column, Line, Pie & Combo Charts, "
            "KPI Cards, Sparklines, Dynamic Chart Titles, unified Slicers, and clean layout formatting."
        ),
        "step": {
            "title": "KPI Cards, Charts, Sparklines & Interactive Sales Dashboard",
            "order_index": 1,
            "points_reward": 35,
            "learning_objective": (
                "Transform Pivot summaries into an executive Interactive Sales Performance Dashboard using KPI cards, "
                "Line/Bar/Combo charts, Sparklines, dynamic formula-linked chart titles, and connected Slicers."
            ),
            "practical_instructions": (
                "Build a dedicated 'Dashboard' tab (Gridlines turned OFF under View tab) displaying 4 KPI Cards "
                "(Revenue, Profit, Orders, Margin %), 3 linked Pivot Charts, Sparklines, and 2 Slicers synced via Report Connections."
            ),
            "step_by_step_guide": [
                "Hide gridlines on the 'Dashboard' sheet (View -> uncheck Gridlines) and set a clean light-grey canvas.",
                "Create 4 KPI Cards (Shapes/Cards linked directly to Pivot Grand Totals using '=').",
                "Build a Monthly Trend Line + Profit Combo Chart and a Top Category Bar Chart + Sparklines.",
                "Create a Dynamic Chart Title cell: '=\"Sales Performance — \" & TEXT(B1, \"0\")' and link Chart Title to it via Formula Bar.",
                "Add Slicers and click Slicer -> Report Connections to sync ALL dashboard charts & KPIs together.",
            ],
            "ide_instructions": "File: Excel_Internship/Day6_Sales_Dashboard.xlsx. Keep all backend Pivot Tables in a separate 'Pivot_Engine' sheet.",
            "expected_output": "Clicking any Region or Year Slicer updates every KPI Card, Chart, and Dynamic Title simultaneously.",
            "code_snippets": [
                {
                    "title": "Day 6 Dynamic Dashboard Title & KPI Linking",
                    "language": "excel",
                    "filename": "Day6_Sales_Dashboard.xlsx",
                    "folder_path": "Excel_Internship/",
                    "runnable": False,
                    "code": (
                        "KPI Card Link:        =Pivot_Engine!B4    (click Card border -> Formula Bar -> type '=cell')\n"
                        "Dynamic Chart Title:  =\"Revenue Overview — \" & Pivot_Engine!B1 & \" (Total: \" & TEXT(Pivot_Engine!B4,\"₹#,##0\") & \")\"\n"
                        "Sparkline Formula:    Insert -> Sparklines -> Line -> Select monthly sales row\n"
                    ),
                }
            ],
            "common_errors": [
                {
                    "error": "Slicer updates only ONE chart instead of the whole Dashboard",
                    "cause": "Slicer was created from one Pivot Table and wasn't connected to the others.",
                    "fix": "Right-click Slicer -> Report Connections -> check ALL Pivot Tables on Pivot_Engine.",
                }
            ],
            "lesson_data": {
                "project_milestone": "Practical 6: Interactive Sales Performance Dashboard (Day 6)",
                "topics_covered": [
                    "Bar, Column, Line, Pie & Combo Charts",
                    "KPI Cards",
                    "Sparklines",
                    "Interactive Dashboards",
                    "Dynamic Chart Titles",
                    "Slicers & Report Connections",
                    "Dashboard Formatting",
                ],
                "simple_explanation": [
                    "Choosing the right chart tells the story cleanly: Line charts show trends over time, Horizontal Bar charts compare categories/products, and Combo charts compare Revenue bars against Margin % lines on two axes.",
                    "Great dashboards always separate Data -> Pivot Engine -> Clean Dashboard Canvas (with Gridlines OFF and consistent 2-3 brand colors).",
                    "Linking Chart Titles and KPI Shapes directly to worksheet cells via the Formula Bar makes every heading change dynamically when users click Slicers!",
                ],
                "interview_questions": [
                    {
                        "question": "When would you use a Combo Chart in Excel?",
                        "answer": "When visualizing two metrics on different scales together — such as Total Revenue in ₹ Lakhs (Column) alongside Profit Margin % (Secondary Line axis).",
                    },
                    {
                        "question": "How do you create a Dynamic Chart Title in Excel?",
                        "answer": "Build the title text with a formula inside a helper cell, click the Chart Title box, click in the Formula Bar, type '=', and select that helper cell.",
                    },
                ],
                "screen_walkthrough": {
                    "intro_title": "Day 6: Executive Sales Dashboard Layout (Screen by Screen)",
                    "intro_subtitle": "Gridlines band karke KPI Cards, Dynamic Title aur synced Slicers wala interactive dashboard banao.",
                    "steps": [
                        {
                            "step_number": 1,
                            "title": "Dashboard Canvas, KPI Cards & Slicer Sync setup karo",
                            "bullets": [
                                "View → Gridlines uncheck karo, upar 4 KPI cards aur neeche Charts rakho",
                                "Har Slicer par Right-click → Report Connections karke sabhi Pivots tick karo",
                            ],
                            "screen": {
                                "kind": "excel",
                                "tab_title": "Day6_Sales_Dashboard.xlsx",
                                "ribbon_active_tab": "View",
                                "active_cell": "Title",
                                "formula_bar": "=\"Sales Performance Dashboard — Active Region\"",
                                "sheet_tabs": ["Dashboard", "Pivot_Engine", "SalesData"],
                                "excel_columns": ["KPI 1: Revenue", "KPI 2: Profit", "KPI 3: Orders", "KPI 4: Margin %"],
                                "excel_rows": [
                                    {"row_num": 1, "cells": [
                                        {"text": "₹19,80,000", "hot": True}, {"text": "₹4,35,600", "badge": "ok"},
                                        {"text": "1,240", "badge": "info"}, {"text": "22.0%", "badge": "ok"},
                                    ]},
                                ],
                                "excel_chart": {
                                    "title": "Executive Dashboard — Regional Share & Sparkline Trend",
                                    "bars": [
                                        {"label": "South Region", "value": "₹7.05L", "pct": 90},
                                        {"label": "North Region", "value": "₹6.35L", "pct": 81},
                                        {"label": "West Region", "value": "₹6.40L", "pct": 82},
                                        {"label": "Q4 Growth", "value": "+18.4%", "pct": 95},
                                    ],
                                },
                            },
                            "success_check": "Ek Slicer click par sabhi 4 KPI Cards aur charts saath update hon.",
                        }
                    ],
                    "code_parts": [
                        {
                            "title": "Linking KPI Cards & Dynamic Titles",
                            "code": "=\"Sales Report: \" & Pivot_Engine!B1\nSparklines -> High Point + Low Point markers ON",
                            "points": [
                                {"token": "View -> Gridlines OFF", "meaning": "Spreadsheet lines hata kar SaaS report jaisa clean look deta hai"},
                                {"token": "Report Connections", "meaning": "Ek hi Slicer se multiple Pivot charts control karne ki key setting"},
                            ],
                        }
                    ],
                },
            },
        },
    },

    # ------------------------------------------------------------------
    # DAY 7 – MASTER LEVEL & FINAL CAPSTONE
    # ------------------------------------------------------------------
    {
        "order_index": 7,
        "title": "Day 7: Master Level & Final Capstone",
        "slug": "day-7-master-level-final-capstone",
        "summary": (
            "Master Power Query ETL (Import CSV/Excel, Append & Merge Queries, M-step Transformations, Refreshable Reports), "
            "Formula Optimization, and deliver the End-to-End Capstone Dashboard with 5+ Business Insights."
        ),
        "step": {
            "title": "Power Query ETL, Refreshable Reports & Capstone Presentation",
            "order_index": 1,
            "points_reward": 40,
            "learning_objective": (
                "Automate repeatable data cleaning pipelines using Power Query (Import, Append, Merge), optimize slow workbooks, "
                "build a fully refreshable Capstone Dashboard, and present at least 5 actionable business insights."
            ),
            "practical_instructions": (
                "Complete the Final Capstone Workbook: import raw CSV/Excel data via Power Query, remove duplicates & nulls in Applied Steps, "
                "merge/append lookup tables, load cleanly to Excel, build Pivot + Dashboard + an 'Executive_Insights' sheet listing 5+ clear findings."
            ),
            "step_by_step_guide": [
                "Open Data -> Get Data -> From File -> From Text/CSV or Excel Workbook -> click Transform Data to enter Power Query Editor.",
                "Inside Power Query: Trim/Clean columns, Remove Duplicates, Replace/Fill Null values, and Merge/Append related tables.",
                "Click Close & Load -> Only Create Connection / Table so future months refresh with one 'Refresh All' click.",
                "Build final Pivot Tables + Interactive Dashboard + add an 'Executive_Insights' sheet presenting at least 5 concrete data-backed business insights.",
                "Submit screenshot of your Capstone Dashboard + Insights sheet and finish the Final Mastery Quiz!",
            ],
            "ide_instructions": "File: Excel_Internship/Day7_Final_Capstone.xlsx (Sheets: Dashboard, Executive_Insights, Pivot_Engine, Clean_Data).",
            "expected_output": "Data -> Refresh All runs full Power Query cleaning + updates all Pivots/Charts cleanly; 5+ clear Business Insights documented.",
            "code_snippets": [
                {
                    "title": "Day 7 Power Query ETL & Business Storytelling Checklist",
                    "language": "excel",
                    "filename": "Day7_Final_Capstone.xlsx",
                    "folder_path": "Excel_Internship/",
                    "runnable": False,
                    "code": (
                        "1. Import CSV/Excel:      Data -> Get Data -> From Text/CSV -> Transform Data\n"
                        "2. Clean in Power Query:  Right-click Column -> Transform -> Trim / Clean / Proper Case\n"
                        "                          Home -> Remove Rows -> Remove Duplicates & Remove Blank Rows\n"
                        "3. Stack Monthly Files:   Home -> Append Queries (stacks Jan + Feb + Mar rows)\n"
                        "4. Join Master Lookup:    Home -> Merge Queries (Left Outer Join on Product_ID)\n"
                        "5. Load & Refresh:        Close & Load -> Data -> Refresh All (Ctrl + Alt + F5)\n"
                        "6. Avoid Slow Formulas:   Prefer Excel Tables & XLOOKUP/Power Query over full-column A:A volatile formulas\n"
                    ),
                }
            ],
            "common_errors": [
                {
                    "error": "Power Query throws 'DataFormat.Error: We couldn't convert to Number'",
                    "cause": "Text values like 'N/A' or 'TBD' exist inside a numeric Price/Quantity column before Changed Type.",
                    "fix": "Use Replace Values ('N/A' -> 0 or null) BEFORE changing column data type to Decimal/Whole Number.",
                }
            ],
            "lesson_data": {
                "project_milestone": "Final Capstone: Power Query ETL + Dashboard + 5 Business Insights (Day 7)",
                "topics_covered": [
                    "Introduction to Power Query",
                    "Import CSV & Excel Data",
                    "Append & Merge Queries",
                    "Data Transformation (Applied Steps)",
                    "Refreshable Reports (Ctrl+Alt+F5)",
                    "Formula Optimization",
                    "Business Insights & Storytelling",
                ],
                "simple_explanation": [
                    "Power Query is Excel's built-in ETL (Extract, Transform, Load) automation engine. Every cleaning click is recorded in 'Applied Steps' — next month, drop a new CSV and hit Refresh All instead of repeating 20 manual steps!",
                    "Append Queries stacks similar monthly tables vertically; Merge Queries joins columns horizontally across keys like SQL Left Join.",
                    "A senior Data Analyst never stops at pretty charts: always translate numbers into crisp Business Insights (e.g., 'West region Electronics returns dropped profit by 14% — bundle accessories to recover margin').",
                ],
                "interview_questions": [
                    {
                        "question": "What are Applied Steps in Power Query?",
                        "answer": "Applied Steps record every data transformation sequentially like a repeatable recipe, so hitting Refresh All automatically replays all cleaning steps on newly arrived files.",
                    },
                    {
                        "question": "How do you optimize a slow, heavy Excel workbook?",
                        "answer": "Avoid volatile functions (OFFSET, INDIRECT) and entire-column ranges (A:A); offload heavy multi-file joins/cleaning to Power Query and save large workbooks as .xlsb if needed.",
                    },
                ],
                "screen_walkthrough": {
                    "intro_title": "Day 7: Power Query ETL & Capstone Insights (Screen by Screen)",
                    "intro_subtitle": "Automated Power Query cleaning pipeline banao aur 5 business insights ke saath Capstone complete karo.",
                    "steps": [
                        {
                            "step_number": 1,
                            "title": "Power Query Applied Steps + Refreshable Capstone Dashboard",
                            "bullets": [
                                "Data → Get Data → Transform Data khol kar Duplicates/Nulls remove karo aur Lookup Merge karo",
                                "Executive_Insights sheet par kam se kam 5 actionable business findings likho",
                            ],
                            "screen": {
                                "kind": "excel",
                                "tab_title": "Day7_Final_Capstone.xlsx",
                                "ribbon_active_tab": "Data",
                                "active_cell": "Insight #1",
                                "formula_bar": "Power Query: Source -> Removed Duplicates -> Merged Products -> Loaded",
                                "sheet_tabs": ["Executive_Insights", "Dashboard", "PowerQuery_Clean"],
                                "excel_columns": ["#", "Business Insight", "Metric Impact", "Recommended Action"],
                                "excel_rows": [
                                    {"row_num": 1, "cells": [
                                        {"text": "ID", "header": True}, {"text": "Key Finding", "header": True},
                                        {"text": "Impact", "header": True}, {"text": "Next Action", "header": True},
                                    ]},
                                    {"row_num": 2, "cells": [
                                        {"text": "1"}, {"text": "South Electronics leads 42% revenue"},
                                        {"text": "+₹5.1L", "badge": "ok"}, {"text": "Expand South stock buffer"},
                                    ]},
                                    {"row_num": 3, "cells": [
                                        {"text": "2"}, {"text": "High discounts hurt Apparel margin"},
                                        {"text": "-11% Margin", "badge": "warn"}, {"text": "Cap promo discount at 15%"},
                                    ]},
                                ],
                                "excel_chart": {
                                    "title": "Capstone Ready: 1-Click Refresh All (Ctrl+Alt+F5) Enabled",
                                    "bars": [
                                        {"label": "Cleaned Rows", "value": "100%", "pct": 100},
                                        {"label": "Merge + Append", "value": "Auto", "pct": 100},
                                        {"label": "Pivot Sync", "value": "Live", "pct": 100},
                                        {"label": "Insights", "value": "5 / 5", "pct": 100},
                                    ],
                                },
                            },
                            "success_check": "Refresh All dabane par koi error na aaye aur 5 insights ready hon.",
                        }
                    ],
                    "code_parts": [
                        {
                            "title": "Power Query ETL Mental Model",
                            "code": "Get Data (CSV/Excel) -> Applied Steps (Clean/Merge) -> Close & Load -> Refresh All",
                            "points": [
                                {"token": "Append Queries", "meaning": "Jan + Feb + Mar sheets ko ek ke neeche ek jodta hai"},
                                {"token": "Merge Queries", "meaning": "Do tables ko common ID column se side-by-side jodta hai"},
                                {"token": "Ctrl + Alt + F5", "meaning": "Poore workbook ke sabhi Power Query + Pivot Tables ko refresh karta hai"},
                            ],
                        }
                    ],
                    "submit_tip": "Apna Final Capstone Dashboard + 5 Business Insights sheet ka screenshot upload karo aur neeche wala Final Quiz solve karo!",
                },
            },
        },
    },
]

from apps.internship.excel_walkthroughs import EXCEL_DAY_WALKTHROUGHS  # noqa: E402

for _sec in EXCEL_SECTIONS:
    _slug = _sec["slug"]
    if _slug in EXCEL_DAY_WALKTHROUGHS:
        _sec["step"]["lesson_data"]["screen_walkthrough"] = EXCEL_DAY_WALKTHROUGHS[_slug]
