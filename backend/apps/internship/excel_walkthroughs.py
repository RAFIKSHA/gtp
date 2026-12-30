"""
Zero-knowledge to Pro-level teacher-style Hinglish (hi-Latn) screen-by-screen visual
walkthroughs for all 7 Days of 'Excel – Data Analytics Mastery (7-Day Program)'.
Each step highlights exact Ribbon buttons, cells, dialog popups, Pivot panes, or Power Query steps.
"""

EXCEL_DAY_WALKTHROUGHS = {
    # =========================================================================
    # DAY 1: EXCEL FUNDAMENTALS (8 CRYSTAL-CLEAR ZERO-BEGINNER STEPS)
    # =========================================================================
    "day-1-excel-fundamentals-beginner": {
        "intro_title": "Day 1: Excel Bilkul Zero Se — Screen by Screen",
        "intro_subtitle": (
            "Practical: Student Marks Management System. Maan ke chalte hain aapne aaj pehli baar Excel khola hai — har click aur har formula yahan step by step milega."
        ),
        "prereq_note": "Computer mein Microsoft Excel (ya LibreOffice Calc / Google Sheets) hona chahiye. Har step karne ke baad hara ✅ box check karo.",
        "steps": [
            {
                "step_number": 1,
                "title": "Desktop par folder banao aur Blank Workbook kholo",
                "bullets": [
                    "Desktop par naya folder banao: Excel_Internship",
                    "Start menu mein 'Excel' search karke open karo → 'Blank workbook' par click karo",
                    "File → Save As se file ka naam rakho: Day1_Student_Marks.xlsx",
                ],
                "screen": {
                    "kind": "excel",
                    "tab_title": "Day1_Student_Marks.xlsx",
                    "ribbon_active_tab": "File",
                    "ribbon_buttons": [
                        {"label": "Blank Workbook", "hot": True, "pin": 1},
                        {"label": "Save As (Ctrl+S)", "hot": True, "pin": 2},
                    ],
                    "active_cell": "A1",
                    "formula_bar": "(Khali cell — yahan formula ya text dikhta hai)",
                    "sheet_tabs": ["Sheet1"],
                    "excel_columns": ["A", "B", "C", "D", "E"],
                    "excel_rows": [
                        {"row_num": 1, "cells": [{"text": "", "hot": True}, {"text": ""}, {"text": ""}, {"text": ""}, {"text": ""}]},
                        {"row_num": 2, "cells": [{"text": ""}, {"text": ""}, {"text": ""}, {"text": ""}, {"text": ""}]},
                    ],
                },
                "success_check": "Screen par A, B, C columns aur 1, 2, 3 rows ki grid khul jayegi.",
            },
            {
                "step_number": 2,
                "title": "Excel ki Screen aur Cell Address (B2) samjho",
                "bullets": [
                    "Poori file ko 'Workbook' kehte hain; neeche 'Sheet1' wale tabs ko 'Worksheet' kehte hain",
                    "Sheet1 par Right-click → Rename karke naam rakho: Student_Marks",
                    "Jis box par click karte ho uska address upar left Name Box mein dikhta hai (jaise Column B + Row 2 = B2)",
                ],
                "screen": {
                    "kind": "excel",
                    "tab_title": "Day1_Student_Marks.xlsx",
                    "ribbon_active_tab": "Home",
                    "active_cell": "B2",
                    "formula_bar": "Aarav Sharma",
                    "sheet_tabs": ["Student_Marks"],
                    "excel_columns": ["A", "B", "C", "D"],
                    "excel_rows": [
                        {"row_num": 1, "cells": [
                            {"text": "Roll No", "header": True}, {"text": "Name", "header": True},
                            {"text": "Exam Date", "header": True}, {"text": "Math", "header": True},
                        ]},
                        {"row_num": 2, "cells": [
                            {"text": "101"}, {"text": "Aarav Sharma", "hot": True, "pin": 1},
                            {"text": "15-Dec-2026"}, {"text": "84"},
                        ]},
                    ],
                },
                "success_check": "Cell B2 select karne par upar Name Box mein 'B2' likha dikhe.",
            },
            {
                "step_number": 3,
                "title": "Data Entry (Tab vs Enter) aur Column Width (#### fix)",
                "bullets": [
                    "A1 mein 'Roll No' likho, phir RIGHT jaane ke liye TAB dabao (Enter se neeche jaate hain)",
                    "Agar Date ya Number ki jagah '####' dikhe to Column border (C aur D ke beech) par Double-Click karo",
                ],
                "screen": {
                    "kind": "excel",
                    "tab_title": "Day1_Student_Marks.xlsx",
                    "ribbon_active_tab": "Home",
                    "ribbon_buttons": [
                        {"label": "Bold (Ctrl+B)", "hot": True, "pin": 1},
                        {"label": "Format -> AutoFit Column Width", "hot": True, "pin": 2},
                    ],
                    "active_cell": "C2",
                    "formula_bar": "15-12-2026",
                    "sheet_tabs": ["Student_Marks"],
                    "excel_columns": ["A", "B", "C ↔ (Double Click)", "D"],
                    "excel_rows": [
                        {"row_num": 1, "cells": [
                            {"text": "Roll No", "header": True}, {"text": "Student Name", "header": True},
                            {"text": "Exam Date", "header": True}, {"text": "Math", "header": True},
                        ]},
                        {"row_num": 2, "cells": [
                            {"text": "101"}, {"text": "Aarav Sharma"},
                            {"text": "########", "badge": "warn", "pin": 2}, {"text": "84"},
                        ]},
                    ],
                },
                "success_check": "Double-click karte hi #### gayab hokar poori date saaf dikhne lagegi.",
                "warning_tip": "#### koi formula error nahi hota, sirf column chhota hone ki wajah se aata hai!",
            },
            {
                "step_number": 4,
                "title": "Number, Currency (₹) aur Date Formatting lagao",
                "bullets": [
                    "Numbers mein kabhi haath se '₹' ya ',' mat likho — warna Excel use text samjhega aur SUM nahi hoga!",
                    "Cells select karke Home tab ke Number box se 'Currency (₹)' ya 'Short Date' chuno",
                ],
                "screen": {
                    "kind": "excel",
                    "tab_title": "Day1_Student_Marks.xlsx",
                    "ribbon_active_tab": "Home",
                    "ribbon_buttons": [
                        {"label": "Number Format: Currency (₹)", "hot": True, "pin": 1},
                        {"label": "Short Date", "hot": True, "pin": 2},
                        {"label": ".00 → .0 (Decimals)"},
                    ],
                    "active_cell": "C2",
                    "formula_bar": "15-Dec-2026",
                    "sheet_tabs": ["Student_Marks"],
                    "excel_columns": ["A (Roll)", "B (Name)", "C (Formatted Date)", "D (Fee ₹)"],
                    "excel_rows": [
                        {"row_num": 1, "cells": [
                            {"text": "Roll No", "header": True}, {"text": "Name", "header": True},
                            {"text": "Exam Date", "header": True}, {"text": "Exam Fee", "header": True},
                        ]},
                        {"row_num": 2, "cells": [
                            {"text": "101"}, {"text": "Aarav Sharma"},
                            {"text": "15-Dec-2026", "hot": True}, {"text": "₹500.00", "badge": "ok"},
                        ]},
                    ],
                },
                "success_check": "Formula bar mein asli value '500' dikhe aur cell mein '₹500.00' dikhe.",
            },
            {
                "step_number": 5,
                "title": "AutoFill (Roll No drag) aur Flash Fill (Ctrl + E magic)",
                "bullets": [
                    "AutoFill: A2 mein '101' aur A3 mein '102' likho → dono select karke green chhote dot (+) ko neeche A11 tak drag karo",
                    "Flash Fill: Name 'Aarav Sharma' ke bagal mein sirf 'Aarav' likho, neeche cell par jaakar Ctrl + E dabao — sabhi students ke First Name khud bhar jayenge!",
                ],
                "command_or_code": "Flash Fill Shortcut: Ctrl + E",
                "screen": {
                    "kind": "excel",
                    "tab_title": "Day1_Student_Marks.xlsx",
                    "ribbon_active_tab": "Data",
                    "ribbon_buttons": [
                        {"label": "⚡ Flash Fill (Ctrl+E)", "hot": True, "pin": 2},
                    ],
                    "active_cell": "C3",
                    "formula_bar": "Riya (Auto-filled via Flash Fill)",
                    "sheet_tabs": ["Student_Marks"],
                    "excel_columns": ["A (AutoFill +)", "B (Full Name)", "C (First Name - Ctrl+E)"],
                    "excel_rows": [
                        {"row_num": 1, "cells": [
                            {"text": "Roll No", "header": True}, {"text": "Student Name", "header": True},
                            {"text": "First Name", "header": True},
                        ]},
                        {"row_num": 2, "cells": [
                            {"text": "101", "pin": 1}, {"text": "Aarav Sharma"}, {"text": "Aarav", "badge": "info"},
                        ]},
                        {"row_num": 3, "cells": [
                            {"text": "102"}, {"text": "Riya Verma"}, {"text": "Riya (Ctrl+E)", "hot": True},
                        ]},
                        {"row_num": 4, "cells": [
                            {"text": "103"}, {"text": "Karan Mehta"}, {"text": "Karan (Ctrl+E)", "badge": "ok"},
                        ]},
                    ],
                },
                "success_check": "Roll 101..110 aur First Names bina type kiye apne aap bhar jayein!",
            },
            {
                "step_number": 6,
                "title": "Apna pehla SUM formula likho aur sabhi rows par drag karo",
                "bullets": [
                    "G2 cell par click karo jahan Total Marks chahiye",
                    "Type karo =SUM(D2:F2) aur Enter dabao (Excel mein har formula '=' se shuru hota hai)",
                    "Ab G2 select karke uske bottom-right green square (+) par Double-Click karo — saare 10 students ka Total calculate ho jayega!",
                ],
                "command_or_code": "=SUM(D2:F2)",
                "screen": {
                    "kind": "excel",
                    "tab_title": "Day1_Student_Marks.xlsx",
                    "ribbon_active_tab": "Formulas",
                    "ribbon_buttons": [{"label": "∑ AutoSum", "hot": True, "pin": 1}],
                    "active_cell": "G2",
                    "formula_bar": "=SUM(D2:F2)",
                    "sheet_tabs": ["Student_Marks"],
                    "excel_columns": ["B (Name)", "D (Math)", "E (Sci)", "F (Eng)", "G (Total)"],
                    "excel_rows": [
                        {"row_num": 1, "cells": [
                            {"text": "Name", "header": True}, {"text": "Math", "header": True},
                            {"text": "Science", "header": True}, {"text": "English", "header": True},
                            {"text": "Total", "header": True},
                        ]},
                        {"row_num": 2, "cells": [
                            {"text": "Aarav Sharma"}, {"text": "84"}, {"text": "79"}, {"text": "83"},
                            {"text": "246", "hot": True, "pin": 1},
                        ]},
                        {"row_num": 3, "cells": [
                            {"text": "Riya Verma"}, {"text": "92"}, {"text": "88"}, {"text": "90"},
                            {"text": "270 ↓", "badge": "ok"},
                        ]},
                    ],
                },
                "success_check": "G2 par click karne par cell mein '246' aur upar fx bar mein '=SUM(D2:F2)' dikhe.",
            },
            {
                "step_number": 7,
                "title": "AVERAGE, MAX, MIN aur COUNT se Class Summary table banao",
                "bullets": [
                    "Column H mein har student ka Average nikalo: =AVERAGE(D2:F2)",
                    "Neeche ek chhota Class Summary card banao: Highest (=MAX), Lowest (=MIN), Total Students (=COUNT)",
                ],
                "command_or_code": "=AVERAGE(D2:F2)\n=MAX(D2:D11)\n=MIN(D2:D11)\n=COUNT(A2:A11)",
                "screen": {
                    "kind": "excel",
                    "tab_title": "Day1_Student_Marks.xlsx",
                    "ribbon_active_tab": "Home",
                    "active_cell": "H2",
                    "formula_bar": "=AVERAGE(D2:F2)",
                    "sheet_tabs": ["Student_Marks"],
                    "excel_columns": ["B (Name)", "G (Total)", "H (Avg)", "Class Summary Metric"],
                    "excel_rows": [
                        {"row_num": 1, "cells": [
                            {"text": "Name", "header": True}, {"text": "Total", "header": True},
                            {"text": "Average", "header": True}, {"text": "Summary Cards", "header": True},
                        ]},
                        {"row_num": 2, "cells": [
                            {"text": "Aarav Sharma"}, {"text": "246"}, {"text": "82.0", "hot": True},
                            {"text": "Class Highest (MAX): 95", "badge": "ok"},
                        ]},
                        {"row_num": 3, "cells": [
                            {"text": "Riya Verma"}, {"text": "270"}, {"text": "90.0"},
                            {"text": "Class Lowest (MIN): 54", "badge": "warn"},
                        ]},
                        {"row_num": 4, "cells": [
                            {"text": "Karan Mehta"}, {"text": "210"}, {"text": "70.0"},
                            {"text": "Students (COUNT): 10", "badge": "info"},
                        ]},
                    ],
                },
                "success_check": "Har student ka Average aur Class Summary metrics sahi dikh rahe hain. Ctrl + S dabakar save karo!",
            },
        ],
        "code_flow": "Select Empty Cell → Type '=' → Function Name (SUM/AVERAGE/MAX) → Select Range (D2:F2) → Enter → Double-click Fill Handle (+)",
        "code_parts": [
            {
                "title": "Beginner Formula Rules (Yaad Rakhne Wali Baatein)",
                "code": "=SUM(D2:F2)   |   =AVERAGE(D2:F2)   |   =MAX(D2:D11)   |   =COUNT(A2:A11)",
                "points": [
                    {"token": "=", "meaning": "Koi bhi formula '=' ke bina kaam nahi karta"},
                    {"token": "D2:F2", "meaning": "Colon ':' ka matlab 'se lekar tak' (D2, E2, F2 teeno include)"},
                    {"token": "MAX / MIN", "meaning": "Poore column mein sabse bada aur sabse chhota number nikalta hai"},
                    {"token": "COUNT", "meaning": "Sirf number wali entries count karta hai (text ignore karta hai)"},
                ],
                "analogy": "Socho aap teacher ke register mein marks jod rahe ho — Excel mein bas 1 baar formula likho aur drag karke 1,000 bacchon ka result 1 second mein ready!",
            }
        ],
        "submit_tip": "Student_Marks sheet aur Class Summary ka ek clean screenshot lo (fx bar mein formula dikhna chahiye) aur Tab 3 par submit karo.",
    },

    # =========================================================================
    # DAY 2: ESSENTIAL EXCEL FUNCTIONS (5 TEACHER STEPS)
    # =========================================================================
    "day-2-essential-excel-functions": {
        "intro_title": "Day 2: $ Cell Locking, IF/AND Logic & Payroll System (Screen by Screen)",
        "intro_subtitle": "Practical: Employee Salary Management System. Kyun formula drag karne par galat hota hai aur F4 ($) se kaise fix karte hain!",
        "steps": [
            {
                "step_number": 1,
                "title": "Problem samjho: Bina '$' lagaye drag karne par Error kyun aata hai?",
                "bullets": [
                    "Maan lo Tax Rate '10%' cell K1 mein rakha hai",
                    "Agar aap =E2*K1 likh kar neeche drag karoge, to Row 3 mein wo khud =E3*K2 ban jayega (aur K2 khali hai → Answer 0!)",
                    "Solution: K1 par cursor rakh kar keyboard par F4 dabao — wo $K$1 ban kar FREEZE ho jayega!",
                ],
                "command_or_code": "=ROUND(E2*$K$1, 0)",
                "screen": {
                    "kind": "excel",
                    "tab_title": "Day2_Employee_Salary.xlsx",
                    "ribbon_active_tab": "Formulas",
                    "active_cell": "G2",
                    "formula_bar": "=ROUND(E2*$K$1, 0)",
                    "sheet_tabs": ["Payroll", "Dept_Summary"],
                    "excel_columns": ["A (Emp)", "E (Basic)", "G (Tax - Fixed $K$1)", "K (Global Setting)"],
                    "excel_rows": [
                        {"row_num": 1, "cells": [
                            {"text": "Employee", "header": True}, {"text": "Basic ₹", "header": True},
                            {"text": "Tax Formula", "header": True}, {"text": "Tax Rate = 10%", "hot": True, "pin": 1},
                        ]},
                        {"row_num": 2, "cells": [
                            {"text": "Neha K."}, {"text": "60000"},
                            {"text": "=ROUND(E2*$K$1,0) -> 6000", "hot": True, "pin": 2}, {"text": "(K1 Locked with $)"},
                        ]},
                        {"row_num": 3, "cells": [
                            {"text": "Rohit M."}, {"text": "45000"},
                            {"text": "=ROUND(E3*$K$1,0) -> 4500", "badge": "ok"}, {"text": ""},
                        ]},
                    ],
                },
                "success_check": "Row 3 mein E3 badal jaye par $K$1 wahi rahe — Rohit ka Tax 4500 aaye, 0 nahi!",
            },
            {
                "step_number": 2,
                "title": "IF + AND rule se Performance Bonus calculate karo",
                "bullets": [
                    "Company rule: Attendance >= 90% AUR Rating >= 4.0 ho tabhi 15% Bonus milega",
                    "Formula: =IF(AND(C2>=90, D2>=4), E2*0.15, 0)",
                    "OR() tab use karte hain jab dono mein se koi EK shart poori hona kaafi ho",
                ],
                "command_or_code": "=IF(AND(C2>=90, D2>=4), E2*0.15, 0)",
                "screen": {
                    "kind": "excel",
                    "tab_title": "Day2_Employee_Salary.xlsx",
                    "ribbon_active_tab": "Formulas",
                    "active_cell": "F2",
                    "formula_bar": "=IF(AND(C2>=90,D2>=4),E2*0.15,0)",
                    "sheet_tabs": ["Payroll", "Dept_Summary"],
                    "excel_columns": ["A (Emp)", "C (Att %)", "D (Rating)", "E (Basic)", "F (Bonus)"],
                    "excel_rows": [
                        {"row_num": 1, "cells": [
                            {"text": "Emp", "header": True}, {"text": "Att%", "header": True},
                            {"text": "Rating", "header": True}, {"text": "Basic", "header": True},
                            {"text": "Bonus (IF+AND)", "header": True},
                        ]},
                        {"row_num": 2, "cells": [
                            {"text": "Neha K."}, {"text": "95", "badge": "ok"}, {"text": "4.5", "badge": "ok"},
                            {"text": "60000"}, {"text": "9000", "hot": True},
                        ]},
                        {"row_num": 3, "cells": [
                            {"text": "Rohit M."}, {"text": "82", "badge": "warn"}, {"text": "4.2"},
                            {"text": "45000"}, {"text": "0 (Att < 90)", "badge": "warn"},
                        ]},
                    ],
                },
                "success_check": "Neha ko 9000 aur Rohit ko 0 bonus dikhe.",
            },
            {
                "step_number": 3,
                "title": "SUMIFS, COUNTIFS, AVERAGEIFS se Department Summary aur IFERROR",
                "bullets": [
                    "Alag sheet 'Dept_Summary' par har Dept (IT, Sales, HR) ka Total Payroll (=SUMIFS) aur Headcount (=COUNTIFS) nikalo",
                    "Kisi division mein 0 aane par #DIV/0! error na dikhe isliye IFERROR(formula, 0) mein wrap karo",
                ],
                "command_or_code": "=SUMIFS(Payroll!$H$2:$H$13, Payroll!$B$2:$B$13, \"IT\")\n=COUNTIFS(Payroll!$B$2:$B$13, \"IT\", Payroll!$E$2:$E$13, \">50000\")\n=IFERROR(H2/C2, 0)",
                "success_check": "Ek bhi #DIV/0! ya #VALUE! error poore payroll workbook mein na dikhe.",
            },
        ],
        "code_parts": [
            {
                "title": "F4 Reference Lock & Conditional Aggregations",
                "code": "$A$1 (Both Locked) | A$1 (Row Locked) | $A1 (Column Locked)",
                "points": [
                    {"token": "COUNTA vs COUNTBLANK", "meaning": "COUNTA bhare hue sabhi cells ginta hai (text+number), COUNTBLANK sirf khali cells"},
                    {"token": "ROUND / ROUNDUP / ROUNDDOWN", "meaning": "Decimals ko exact control karte hain (e.g. ROUND(val, 0) paisa hatane ke liye)"},
                    {"token": "IFERROR(calc, 0)", "meaning": "Error aane par report crash hone se rok kar clean 0 dikhata hai"},
                ],
                "analogy": "F4 ($) nail ki tarah hota hai — jis number ko diwar par thok do wo drag karne par apni jagah nahi chhodta.",
            }
        ],
        "submit_tip": "Payroll sheet ($K$1 formula visible) aur Dept_Summary (SUMIFS) sheet ka screenshot upload karo.",
    },

    # =========================================================================
    # DAY 3: DATA CLEANING & TEXT FUNCTIONS (5 TEACHER STEPS)
    # =========================================================================
    "day-3-data-cleaning-text-functions": {
        "intro_title": "Day 3: Ganda Data Saaf Karna — E-commerce Customer DB (Screen by Screen)",
        "intro_subtitle": "Asli company CSV files mein extra spaces, duplicate emails aur ulte-seedhe capital letters hote hain. Seekho step by step clean karna!",
        "steps": [
            {
                "step_number": 1,
                "title": "Filter (Ctrl+Shift+L) aur Remove Duplicates popup chalao",
                "bullets": [
                    "Data par click karo → Data tab mein 'Filter' button dabao (shortcut Ctrl+Shift+L)",
                    "Duplicate emails hatane ke liye Data → Remove Duplicates click karo → Unselect All dabakar sirf 'Email' tick karo → OK!",
                ],
                "screen": {
                    "kind": "excel",
                    "tab_title": "Day3_Ecommerce_Cleaning.xlsx",
                    "ribbon_active_tab": "Data",
                    "ribbon_buttons": [
                        {"label": "Sort A→Z"},
                        {"label": "Filter (Ctrl+Shift+L)", "pin": 1},
                        {"label": "Text to Columns"},
                        {"label": "Remove Duplicates", "hot": True, "pin": 2},
                    ],
                    "active_cell": "B2",
                    "formula_bar": "aarav@shop.com",
                    "sheet_tabs": ["Cleaned_Customers", "Raw_Data"],
                    "excel_columns": ["A (Raw Name)", "B (Email)", "C (City)", "D (Phone)"],
                    "excel_rows": [
                        {"row_num": 1, "cells": [
                            {"text": "Raw Name", "header": True}, {"text": "Email", "header": True},
                            {"text": "City", "header": True}, {"text": "Phone", "header": True},
                        ]},
                        {"row_num": 2, "cells": [
                            {"text": "  aArAv   sHaRmA"}, {"text": "aarav@shop.com"}, {"text": "pune"}, {"text": "9876543210"},
                        ]},
                        {"row_num": 3, "cells": [
                            {"text": "Aarav S."}, {"text": "aarav@shop.com", "badge": "warn"}, {"text": "Pune"}, {"text": "9876543210"},
                        ]},
                    ],
                    "excel_dialog": {
                        "title": "Remove Duplicates",
                        "items": [
                            {"label": "Raw Name", "checked": False},
                            {"label": "Email", "checked": True, "hot": True},
                            {"label": "City", "checked": False},
                        ],
                        "action_label": "OK (Delete Duplicates)",
                    },
                },
                "success_check": "Popup batayega '1 duplicate value found and removed; unique values remain'.",
            },
            {
                "step_number": 2,
                "title": "PROPER(TRIM(CLEAN())) se Name aur TEXTJOIN se City-State saaf karo",
                "bullets": [
                    "Ek naya helper column banao: =PROPER(TRIM(CLEAN(A2))) — saare extra spaces aur galat capitals thik ho jayenge",
                    "Email ko hamesha =LOWER(TRIM(B2)) karo",
                    "First Name alag karne ke liye =LEFT(C2, FIND(\" \", C2)-1) aur City + State jodne ke liye =TEXTJOIN(\", \", TRUE, E2, F2) lagao",
                ],
                "command_or_code": "=PROPER(TRIM(CLEAN(A2)))\n=IFERROR(LEFT(C2, FIND(\" \", C2)-1), C2)\n=TEXTJOIN(\", \", TRUE, E2, F2)",
                "success_check": "'  aArAv   sHaRmA' cleanly 'Aarav Sharma' ban jaye aur LEN() check phone ko 10 digits verify kare.",
            },
            {
                "step_number": 3,
                "title": "Data Validation Dropdown & Conditional Formatting lagao",
                "bullets": [
                    "Status column select karo → Data → Data Validation → Allow: 'List' → Source: Active, VIP, Inactive",
                    "Home → Conditional Formatting → Highlight Cells Rules → Equal To 'VIP' → Green Fill!",
                ],
                "screen": {
                    "kind": "excel",
                    "tab_title": "Day3_Ecommerce_Cleaning.xlsx",
                    "ribbon_active_tab": "Home",
                    "ribbon_buttons": [
                        {"label": "Conditional Formatting", "hot": True, "pin": 2},
                        {"label": "Data Validation (List)", "pin": 1},
                    ],
                    "active_cell": "D2",
                    "formula_bar": "VIP",
                    "sheet_tabs": ["Cleaned_Customers"],
                    "excel_columns": ["A (Clean Name)", "B (Email)", "C (LEN=10)", "D (Status Validation)"],
                    "excel_rows": [
                        {"row_num": 1, "cells": [
                            {"text": "Clean Name", "header": True}, {"text": "Email", "header": True},
                            {"text": "Phone Check", "header": True}, {"text": "Segment", "header": True},
                        ]},
                        {"row_num": 2, "cells": [
                            {"text": "Aarav Sharma"}, {"text": "aarav@shop.com"},
                            {"text": "Valid", "badge": "ok"}, {"text": "VIP ▾", "hot": True, "pin": 1},
                        ]},
                        {"row_num": 3, "cells": [
                            {"text": "Priya Patel"}, {"text": "priya@shop.com"},
                            {"text": "Check Phone", "badge": "warn"}, {"text": "Active ▾"},
                        ]},
                    ],
                },
                "success_check": "Cell par click karte hi dropdown teer (▾) aaye aur VIP choose karte hi cell hara ho jaye.",
            },
        ],
        "code_parts": [
            {
                "title": "Text Cleaning & Splitting Toolkit",
                "code": "=PROPER(TRIM(CLEAN(A2)))  |  =LEFT(C2, FIND(\" \", C2)-1)  |  =LEN(TRIM(D2))",
                "points": [
                    {"token": "TRIM / CLEAN", "meaning": "TRIM extra space hatata hai; CLEAN hidden copy-paste characters saaf karta hai"},
                    {"token": "LEFT / RIGHT / MID", "meaning": "Text ke shuru, end ya beech ke letters cut karte hain"},
                    {"token": "Paste Values (Ctrl+Alt+V -> V)", "meaning": "Formula hatakar clean text ko permanent save karne ke liye"},
                ],
            }
        ],
        "submit_tip": "Saaf E-commerce Customer sheet (with Dropdown + Conditional colors) ka screenshot upload karo.",
    },

    # =========================================================================
    # DAY 4: LOOKUP & ADVANCED FUNCTIONS (4 TEACHER STEPS)
    # =========================================================================
    "day-4-lookup-advanced-functions": {
        "intro_title": "Day 4: VLOOKUP, XLOOKUP, INDEX+MATCH & Inventory System (Screen by Screen)",
        "intro_subtitle": "Practical: Product Inventory Management System. Do alag sheets ko automatically jodna aur live Low-Stock alerts banana seekho!",
        "steps": [
            {
                "step_number": 1,
                "title": "Do Sheets samjho: Products Master aur Stock Orders",
                "bullets": [
                    "Sheet 1 ('Products') mein har SKU ka Product Name, Category aur Price rakho",
                    "Sheet 2 ('Stock_Orders') mein sirf SKU likho — Price aur Name formula se apne aap aayega!",
                    "Hamesha lookup range ko F4 ($) se lock rakho ($A$2:$D$25) taaki drag karne par table na sarke",
                ],
                "command_or_code": "=XLOOKUP(A2, Products!$A$2:$A$25, Products!$D$2:$D$25, 0)\n=INDEX(Products!$D$2:$D$25, MATCH(A2, Products!$A$2:$A$25, 0))",
                "screen": {
                    "kind": "excel",
                    "tab_title": "Day4_Product_Inventory.xlsx",
                    "ribbon_active_tab": "Formulas",
                    "active_cell": "C2",
                    "formula_bar": "=XLOOKUP(A2, Products!$A$2:$A$25, Products!$D$2:$D$25, 0)",
                    "sheet_tabs": ["Stock_Orders", "Products", "Watchlist"],
                    "excel_columns": ["A (SKU)", "B (Product)", "C (Auto Price)", "D (Stock)", "E (IFS Alert)"],
                    "excel_rows": [
                        {"row_num": 1, "cells": [
                            {"text": "SKU", "header": True}, {"text": "Product", "header": True},
                            {"text": "Unit Price", "header": True}, {"text": "Qty", "header": True},
                            {"text": "Alert (IFS)", "header": True},
                        ]},
                        {"row_num": 2, "cells": [
                            {"text": "SKU-101"}, {"text": "USB-C Hub"},
                            {"text": "1499", "hot": True, "pin": 1}, {"text": "8"},
                            {"text": "Reorder Now", "badge": "warn"},
                        ]},
                        {"row_num": 3, "cells": [
                            {"text": "SKU-102"}, {"text": "Mechanical Keyb"},
                            {"text": "3299"}, {"text": "42"},
                            {"text": "OK", "badge": "ok"},
                        ]},
                    ],
                },
                "success_check": "SKU badalte hi Price turant update ho; missing SKU par #N/A ke bajaye 0 dikhe.",
            },
            {
                "step_number": 2,
                "title": "UNIQUE, SORT, FILTER aur DATEDIF se Live Watchlist banao",
                "bullets": [
                    "Sheet 'Watchlist' ke cell A2 mein likho: =SORT(FILTER(Stock_Orders!B2:E25, Stock_Orders!D2:D25<15, \"All OK\"), 3, 1)",
                    "Iske neeche wale cells bilkul KHALI chhod do warna #SPILL! error aayega",
                    "DATEDIF(Restock_Date, TODAY(), \"D\") se check karo stock kitne din purana hai",
                ],
                "command_or_code": "=SORT(FILTER(B2:E25, D2:D25<15, \"All OK\"), 3, 1)\n=UNIQUE(C2:C25)\n=DATEDIF(F2, TODAY(), \"D\")",
                "success_check": "Sirf kam stock wale items apne aap sorted list mein dikhne lagenge!",
            },
        ],
        "code_parts": [
            {
                "title": "VLOOKUP vs XLOOKUP vs INDEX+MATCH",
                "code": "=VLOOKUP(A2, Table, 4, FALSE)\n=XLOOKUP(A2, LookupCol, ReturnCol, \"Not Found\")",
                "points": [
                    {"token": "FALSE (or 0)", "meaning": "VLOOKUP mein exact match ke liye hamesha FALSE likho"},
                    {"token": "XLOOKUP", "meaning": "Left ya right dono side dekh sakta hai aur column ginn-ne ki zarurat nahi"},
                    {"token": "#SPILL! Error", "meaning": "FILTER/UNIQUE ke output ke neeche koi purana text rakha ho to aata hai — use clear karo"},
                ],
            }
        ],
        "submit_tip": "Stock_Orders sheet (XLOOKUP formula visible) aur Watchlist (FILTER output) ka screenshot upload karo.",
    },

    # =========================================================================
    # DAY 5: DATA ANALYSIS & PIVOT TABLES (4 TEACHER STEPS)
    # =========================================================================
    "day-5-data-analysis-pivot-tables": {
        "intro_title": "Day 5: 1,000+ Rows ka Analysis 1 Minute Mein — Pivot Tables (Screen by Screen)",
        "intro_subtitle": "Practical: Retail Sales Analysis. Bina formula likhe hazaro rows ko drag-drop se summarize karna seekho!",
        "steps": [
            {
                "step_number": 1,
                "title": "Data par Ctrl + T dabakar Official Excel Table banao",
                "bullets": [
                    "1,000+ retail rows ke kisi bhi ek cell par click karo aur Ctrl + T dabao → OK",
                    "Table Design tab mein left side Table Name likho: SalesData",
                ],
                "command_or_code": "Shortcut: Ctrl + T  -> Rename table to 'SalesData'",
                "success_check": "Poora data blue-white zebra stripes mein badal jayega aur Table Design tab dikhega.",
            },
            {
                "step_number": 2,
                "title": "Insert → PivotTable aur PivotTable Fields Drag-Drop samjho",
                "bullets": [
                    "Insert tab → PivotTable → OK (nayi sheet khulegi)",
                    "Right side wale 'PivotTable Fields' panel mein fields drag karo: Category → Rows, Region → Columns, Revenue → Values",
                    "Date ko Rows mein rakh kar kisi ek date par Right-click → Group → Months & Years chuno",
                ],
                "screen": {
                    "kind": "excel",
                    "tab_title": "Day5_Retail_Sales_Pivot.xlsx",
                    "ribbon_active_tab": "Insert",
                    "ribbon_buttons": [
                        {"label": "PivotTable", "hot": True, "pin": 1},
                        {"label": "Insert Slicer", "hot": True, "pin": 2},
                        {"label": "What-If -> Goal Seek"},
                    ],
                    "active_cell": "B4",
                    "formula_bar": "PivotTable: Sum of Revenue by Category & Region",
                    "sheet_tabs": ["Pivot_Analysis", "SalesData"],
                    "excel_columns": ["Category", "North", "South", "Grand Total"],
                    "excel_rows": [
                        {"row_num": 1, "cells": [
                            {"text": "Category", "header": True}, {"text": "North", "header": True},
                            {"text": "South", "header": True}, {"text": "Grand Total", "header": True},
                        ]},
                        {"row_num": 2, "cells": [
                            {"text": "Electronics"}, {"text": "₹4,20,000"}, {"text": "₹5,10,000"},
                            {"text": "₹9,30,000", "hot": True},
                        ]},
                        {"row_num": 3, "cells": [
                            {"text": "Apparel"}, {"text": "₹2,15,000"}, {"text": "₹1,95,000"},
                            {"text": "₹4,10,000", "badge": "ok"},
                        ]},
                    ],
                    "pivot_pane": {
                        "rows": ["Category"],
                        "columns": ["Region"],
                        "filters": ["Year"],
                        "values": ["Sum of Revenue"],
                    },
                },
                "success_check": "Right pane mein Rows/Columns/Values drag karte hi poori summary table taiyar dikhe!",
            },
            {
                "step_number": 3,
                "title": "Slicers lagao aur Goal Seek (What-If) test karo",
                "bullets": [
                    "Pivot par click → PivotTable Analyze → Insert Slicer (Region, Category) & Insert Timeline (Order Date)",
                    "Goal Seek: Data → What-If Analysis → Goal Seek → Set Profit cell to ₹5,00,000 by changing Units Sold!",
                ],
                "success_check": "Slicer click karte hi numbers update hon aur source edit ke baad Right-click -> Refresh yaad rakho.",
            },
        ],
        "code_parts": [
            {
                "title": "Pivot Table 4-Box Rule",
                "code": "Rows (Groups) | Columns (Breakdown) | Values (∑ Sum/Count) | Filters / Slicers",
                "points": [
                    {"token": "Right-Click -> Refresh", "meaning": "Jab bhi SalesData mein naye rows jodo, Pivot update karne ke liye Refresh zaroori hai"},
                    {"token": "Goal Seek", "meaning": "Ulta calculation: target profit pane ke liye kitne units bechne honge"},
                ],
            }
        ],
        "submit_tip": "Pivot Table + Fields Pane aur active Region Slicer dikhta hua screenshot upload karo.",
    },

    # =========================================================================
    # DAY 6: EXCEL DASHBOARD & VISUALIZATION (4 TEACHER STEPS)
    # =========================================================================
    "day-6-excel-dashboard-visualization": {
        "intro_title": "Day 6: Executive Sales Dashboard Design (Screen by Screen)",
        "intro_subtitle": "Practical: Interactive Sales Performance Dashboard. Boring tables ko management-ready interactive dashboard mein badlo!",
        "steps": [
            {
                "step_number": 1,
                "title": "3-Layer Rule aur Gridlines OFF karo",
                "bullets": [
                    "Professional Dashboard mein 3 alag sheets hoti hain: 1. Raw Data → 2. Pivot_Engine → 3. Dashboard",
                    "Dashboard sheet kholo → View tab par jaao → 'Gridlines' checkbox HATA DO — page ekdum clean report ban jayega",
                ],
                "screen": {
                    "kind": "excel",
                    "tab_title": "Day6_Sales_Dashboard.xlsx",
                    "ribbon_active_tab": "View",
                    "ribbon_buttons": [
                        {"label": "☐ Gridlines (Uncheck!)", "hot": True, "pin": 1},
                        {"label": "Insert -> Shapes (KPI Card)", "pin": 2},
                        {"label": "Insert -> Sparklines"},
                    ],
                    "active_cell": "KPI Card 1",
                    "formula_bar": "=Pivot_Engine!D10",
                    "sheet_tabs": ["Dashboard", "Pivot_Engine", "SalesData"],
                    "excel_columns": ["KPI 1: Revenue", "KPI 2: Profit", "KPI 3: Orders", "KPI 4: Margin %"],
                    "excel_rows": [
                        {"row_num": 1, "cells": [
                            {"text": "₹19,80,000", "hot": True, "pin": 2}, {"text": "₹4,35,600", "badge": "ok"},
                            {"text": "1,240", "badge": "info"}, {"text": "22.0%", "badge": "ok"},
                        ]},
                    ],
                    "excel_chart": {
                        "title": "Interactive Dashboard — Synced Charts & Sparklines",
                        "bars": [
                            {"label": "South Region", "value": "₹7.05L", "pct": 90},
                            {"label": "West Region", "value": "₹6.40L", "pct": 82},
                            {"label": "North Region", "value": "₹6.35L", "pct": 81},
                            {"label": "Combo Margin", "value": "22.0%", "pct": 65},
                        ],
                    },
                },
                "success_check": "Gridlines hat-te hi white/light-grey canvas par KPI cards aur charts saaf chamkein.",
            },
            {
                "step_number": 2,
                "title": "KPI Cards link karo, Dynamic Chart Title aur Slicer Sync lagao",
                "bullets": [
                    "KPI Box select karo → upar Formula Bar mein click karke '=Pivot_Engine!B4' likho (text box ke andar nahi, Formula Bar mein!)",
                    "Dynamic Title: Ek cell mein formula banao =\"Sales Overview — \" & Pivot_Engine!B1, phir Chart Title click karke Formula Bar mein '=wo_cell' link karo",
                    "Slicer par Right-click → Report Connections → sabhi Pivot Tables ko tick karo!",
                ],
                "command_or_code": "=\"Sales Performance — \" & TEXT(Pivot_Engine!B4, \"₹#,##0\")",
                "success_check": "Kisi ek Region Slicer par click karne par sabhi 4 KPIs, Charts aur Dynamic Title saath badlein!",
            },
        ],
        "code_parts": [
            {
                "title": "Dashboard Pro Rules",
                "code": "Card Border Click -> Formula Bar -> =Pivot_Engine!Cell\nSlicer -> Report Connections -> Check ALL Pivots",
                "points": [
                    {"token": "Combo Chart", "meaning": "Revenue (Bars) aur Margin % (Line on Secondary Axis) ek saath dikhane ke liye"},
                    {"token": "Sparklines", "meaning": "Ek single cell ke andar mini trend graph (Insert -> Sparklines)"},
                ],
            }
        ],
        "submit_tip": "Gridlines OFF wale complete Interactive Dashboard aur active Slicer ka screenshot upload karo.",
    },

    # =========================================================================
    # DAY 7: MASTER POWER QUERY & FINAL CAPSTONE (4 TEACHER STEPS)
    # =========================================================================
    "day-7-master-level-final-capstone": {
        "intro_title": "Day 7: Power Query Automation & Final Capstone (Screen by Screen)",
        "intro_subtitle": "Master Level: Ek baar cleaning pipeline banao, phir har mahine bas 1-click Refresh All + 5 Business Insights present karo!",
        "steps": [
            {
                "step_number": 1,
                "title": "Data → Get Data → Transform Data (Power Query Editor kholo)",
                "bullets": [
                    "Data tab → Get Data → From File → From Text/CSV (ya Excel Workbook) chuno",
                    "'Load' mat dabao — 'Transform Data' par click karo taaki Power Query Editor khule",
                    "Har click right side 'Applied Steps' mein record hota rehta hai (jaise Trim, Clean, Remove Duplicates, Replace N/A with 0)",
                ],
                "screen": {
                    "kind": "excel",
                    "tab_title": "Power Query Editor — Day7_Capstone",
                    "ribbon_active_tab": "Data",
                    "ribbon_buttons": [
                        {"label": "Get Data -> Transform", "hot": True, "pin": 1},
                        {"label": "Append Queries", "pin": 2},
                        {"label": "Merge Queries (Join)", "pin": 3},
                        {"label": "Close & Load"},
                    ],
                    "active_cell": "Applied Steps",
                    "formula_bar": "= Table.Distinct(#\"Trimmed Text\", {\"Order_ID\"})",
                    "sheet_tabs": ["Executive_Insights", "Dashboard", "PowerQuery_Clean"],
                    "excel_columns": ["Order_ID", "Customer", "Product_ID", "Revenue ₹"],
                    "excel_rows": [
                        {"row_num": 1, "cells": [
                            {"text": "Order_ID", "header": True}, {"text": "Customer (Trimmed)", "header": True},
                            {"text": "Product_ID", "header": True}, {"text": "Revenue ₹", "header": True},
                        ]},
                        {"row_num": 2, "cells": [
                            {"text": "ORD-901"}, {"text": "Aarav Sharma", "badge": "ok"},
                            {"text": "SKU-101"}, {"text": "4497"},
                        ]},
                        {"row_num": 3, "cells": [
                            {"text": "ORD-902"}, {"text": "Priya Patel", "badge": "ok"},
                            {"text": "SKU-102"}, {"text": "3299"},
                        ]},
                    ],
                    "pq_steps": [
                        "Source (Raw CSV)",
                        "Promoted Headers",
                        "Trimmed & Cleaned Text",
                        "Replaced 'N/A' -> 0",
                        "Removed Duplicates",
                        "Merged Product Master",
                    ],
                },
                "success_check": "Right pane 'Applied Steps' mein saare cleaning steps line se record dikh rahe hain.",
                "warning_tip": "Price/Qty column ka type Number karne se PEHLE 'N/A' ya text values Replace karo warna Error aayega!",
            },
            {
                "step_number": 2,
                "title": "Append & Merge Queries + Close & Load + Refresh All (Ctrl+Alt+F5)",
                "bullets": [
                    "Append Queries: Jan + Feb + Mar sales sheets ko vertical stack (jodne) ke liye",
                    "Merge Queries: Sales table ko Product_Master se SKU par Left Join karne ke liye",
                    "Home → Close & Load click karo, phir kabhi naya data aaye to Data → Refresh All (Ctrl+Alt+F5) dabao!",
                ],
                "command_or_code": "Refresh Pipeline Shortcut: Ctrl + Alt + F5",
                "success_check": "Nayi CSV row add karne ke baad Refresh All dabate hi cleaned table aur dashboard update ho jayein.",
            },
            {
                "step_number": 3,
                "title": "Final Capstone: Executive_Insights Sheet (Minimum 5 Business Insights)",
                "bullets": [
                    "Workbook ke sabse aage ek sheet lagao 'Executive_Insights'",
                    "Sirf charts mat dikhao — apne dashboard se nikalne wale kam se kam 5 clear business findings + recommendations likho",
                ],
                "screen": {
                    "kind": "excel",
                    "tab_title": "Day7_Final_Capstone.xlsx",
                    "ribbon_active_tab": "Home",
                    "active_cell": "B2",
                    "formula_bar": "South Region drives 42% of total net revenue led by Electronics",
                    "sheet_tabs": ["Executive_Insights", "Dashboard", "Pivot_Engine"],
                    "excel_columns": ["#", "Business Insight", "Data Evidence", "Recommended Action"],
                    "excel_rows": [
                        {"row_num": 1, "cells": [
                            {"text": "#", "header": True}, {"text": "Business Insight", "header": True},
                            {"text": "Metric Impact", "header": True}, {"text": "Business Decision", "header": True},
                        ]},
                        {"row_num": 2, "cells": [
                            {"text": "1"}, {"text": "South Electronics #1 segment", "hot": True},
                            {"text": "42% Revenue Share", "badge": "ok"}, {"text": "Increase South stock +15%"},
                        ]},
                        {"row_num": 3, "cells": [
                            {"text": "2"}, {"text": "Over-discounting hurts Apparel"},
                            {"text": "-11% Net Margin", "badge": "warn"}, {"text": "Cap coupon max 15%"},
                        ]},
                    ],
                },
                "success_check": "Cleaned Data + Power Query + Pivot + Interactive Dashboard + 5 Business Insights sab ek hi .xlsx mein ready!",
            },
        ],
        "code_parts": [
            {
                "title": "Senior Analyst Checklist (Capstone Final)",
                "code": "Power Query ETL -> Append/Merge -> Excel Table -> Pivot Engine -> Dashboard -> 5 Insights",
                "points": [
                    {"token": "Append vs Merge", "meaning": "Append = rows neeche jodo (Jan+Feb); Merge = columns side mein jodo (Lookup/SQL Join)"},
                    {"token": "Formula Optimization", "meaning": "Pure A:A column references aur OFFSET/INDIRECT avoid karo taaki file fast chale"},
                    {"token": "Data Storytelling", "meaning": "Har insight mein 3 cheezein honi chahiye: Kya hua + Kitna impact + Kya action lein"},
                ],
            }
        ],
        "submit_tip": "Apna Final Capstone Dashboard + 5 Business Insights sheet ka screenshot upload karo, aur Final Quiz solve karke certification complete karo!",
    },
}
