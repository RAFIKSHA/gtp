"""
Deep, patient, zero-knowledge to Pro teacher-style Hinglish walkthroughs for ALL 7 Days
of 'Excel – Data Analytics Mastery (7-Day Program)'.
Every step explicitly contrasts WITHOUT APPLYING (Before) vs AFTER APPLYING (After)
alongside multi-paragraph beginner explanations and Excel UI illustrations.
"""

EXCEL_DAY_WALKTHROUGHS = {
    # =========================================================================
    # DAY 1: EXCEL FUNDAMENTALS (7 DEEP BEGINNER STEPS WITH BEFORE/AFTER)
    # =========================================================================
    "day-1-excel-fundamentals-beginner": {
        "intro_title": "Day 1: Excel Bilkul Zero Se — Har Click, Har Formula, Before & After",
        "intro_subtitle": (
            "Practical: Student Marks Management System. Maan ke chalte hain aapko Excel bilkul nahi aata — yahan har chhoti cheez (without apply kya hota hai aur apply karne ke baad kya badalta hai) detail mein sikhayi gayi hai."
        ),
        "prereq_note": "Computer mein Microsoft Excel open karo. Har step apne laptop par sath-sath try karo, Before vs After match karo, tab aage badho.",
        "steps": [
            {
                "step_number": 1,
                "title": "Workbook vs Worksheet samjho aur apni pehli Excel file save karo",
                "bullets": [
                    "Start Menu mein 'Excel' likh kar open karo → 'Blank workbook' click karo",
                    "File → Save As → Folder 'Excel_Internship' ke andar naam rakho: Day1_Student_Marks.xlsx",
                ],
                "detail_notes": [
                    "Beginners aksar Workbook aur Worksheet mein confuse hote hain. Socho aapke haath mein ek poori register notebook hai — poori .xlsx file ek 'Workbook' hai. Us notebook ke andar neeche jo tabs dikhte hain ('Sheet1', 'Sheet2'), wo us register ke alag-alag pages hain jinhe 'Worksheet' kehte hain.",
                    "Neeche 'Sheet1' par Right-click karke Rename dabao aur naam likho 'Student_Marks'. Jab ek hi project mein Marks, Attendance aur Fees alag pages par rakhni ho, to ek hi Workbook mein 3 Worksheets banayi jaati hain instead of 3 alag files.",
                ],
                "before_after": {
                    "title": "Without Saving vs After Saving Properly",
                    "before_title": "Without Save (Default Book1)",
                    "before_items": [
                        "Title bar: Book1 (Unsaved)",
                        "Sheet tab: Sheet1 (samajh nahi aata kya data hai)",
                        "Light/laptop band hone par poora kaam udd sakta hai",
                    ],
                    "after_title": "After Save As & Rename",
                    "after_items": [
                        "Title bar: Day1_Student_Marks.xlsx",
                        "Sheet tab: Student_Marks (clean & organized)",
                        "Ctrl + S dabate hi har change permanently save hota hai",
                    ],
                    "why_it_matters": "File name aur sheet tab naam clear hone se jab aap 10+ files par kaam karoge tab kabhi galat file edit nahi hogi.",
                },
                "screen": {
                    "kind": "excel",
                    "tab_title": "Day1_Student_Marks.xlsx",
                    "ribbon_active_tab": "File",
                    "ribbon_buttons": [
                        {"label": "Blank Workbook", "hot": True, "pin": 1},
                        {"label": "Save As -> Day1_Student_Marks.xlsx", "hot": True, "pin": 2},
                    ],
                    "active_cell": "A1",
                    "formula_bar": "(Khali cell — yahan likha text ya formula dikhta hai)",
                    "sheet_tabs": ["Student_Marks"],
                    "excel_columns": ["A", "B", "C", "D", "E"],
                    "excel_rows": [
                        {"row_num": 1, "cells": [{"text": "", "hot": True}, {"text": ""}, {"text": ""}, {"text": ""}, {"text": ""}]},
                        {"row_num": 2, "cells": [{"text": ""}, {"text": ""}, {"text": ""}, {"text": ""}, {"text": ""}]},
                    ],
                },
                "success_check": "Top bar par 'Day1_Student_Marks.xlsx' aur neeche sheet tab par 'Student_Marks' dikhe.",
            },
            {
                "step_number": 2,
                "title": "Rows, Columns, Cell Address (B2) aur Fast Keyboard Navigation (Tab vs Enter)",
                "bullets": [
                    "Upar ABCD... ko Columns (khade pillars) kehte hain; left 1, 2, 3... ko Rows (leti lines) kehte hain",
                    "Jahan Column B aur Row 2 milte hain, us box ka naam 'B2' hota hai (hamesha upar Name Box mein dikhta hai)",
                    "Data entry speed rule: Right box (A1 -> B1 -> C1) mein jaane ke liye TAB dabao; neeche jaane ke liye ENTER dabao",
                ],
                "detail_notes": [
                    "Agar aap mouse se har cell par click karoge to 50 students ke marks bharne mein 15 minute lagenge. Professional analysts sirf keyboard use karte hain: A1 mein 'Roll No' likho → TAB dabao (B1 mein pahuche) → 'Student Name' likho → TAB → 'Exam Date' → TAB → 'Math' → ENTER dabao (seedha neeche agli row par aa jaoge)!",
                ],
                "screen": {
                    "kind": "excel",
                    "tab_title": "Day1_Student_Marks.xlsx",
                    "ribbon_active_tab": "Home",
                    "active_cell": "B2",
                    "formula_bar": "Aarav Sharma",
                    "sheet_tabs": ["Student_Marks"],
                    "excel_columns": ["A (Column A)", "B (Column B)", "C (Column C)", "D (Column D)"],
                    "excel_rows": [
                        {"row_num": 1, "cells": [
                            {"text": "Roll No", "header": True}, {"text": "Student Name", "header": True},
                            {"text": "Exam Date", "header": True}, {"text": "Math", "header": True},
                        ]},
                        {"row_num": 2, "cells": [
                            {"text": "101"}, {"text": "Aarav Sharma (Cell B2)", "hot": True, "pin": 1},
                            {"text": "15-12-2026"}, {"text": "84"},
                        ]},
                    ],
                },
                "success_check": "B2 par click karte hi upar left Name Box mein 'B2' aur fx bar mein 'Aarav Sharma' dikhe.",
            },
            {
                "step_number": 3,
                "title": "#### Error kyun aata hai aur AutoFit Column Width kaise theek karta hai?",
                "bullets": [
                    "Kabhi-kabhi Date ya bada Number likhte hi cell mein '########' dikhne lagta hai",
                    "Column header C aur D ke beech wali line par mouse le jaao (double arrow ↔ dikhega) → Double-Click karo!",
                ],
                "detail_notes": [
                    "Naye students '####' dekh kar darr jaate hain ki formula galat ho gaya. Ye error nahi hai — iska sirf itna matlab hai ki Column patla (narrow) hai aur andar likhi Date ya bada rupaya usmein fit nahi ho raha.",
                    "Double-click karte hi Excel poore column ke sabse lambe text ke hisaab se column ko auto-wide (AutoFit) kar deta hai.",
                ],
                "before_after": {
                    "title": "Without AutoFit vs After Double-Click AutoFit",
                    "before_title": "Before (Narrow Column C)",
                    "before_items": [
                        "Cell C2 shows: ########",
                        "Long name 'Aarav Sharma...' cut off after 'Aarav Sh'",
                        "Reader cannot see actual Exam Date or Salary figure",
                    ],
                    "after_title": "After AutoFit (Double-Click C|D border)",
                    "after_items": [
                        "Cell C2 cleanly shows: 15-Dec-2026",
                        "Full name 'Aarav Sharma' readable cleanly",
                        "Every column takes exact required space automatically",
                    ],
                    "why_it_matters": "Printout ya PDF bhejne se pehle AutoFit na karne par client ko numbers ke badle #### dikhta hai.",
                },
                "screen": {
                    "kind": "excel",
                    "tab_title": "Day1_Student_Marks.xlsx",
                    "ribbon_active_tab": "Home",
                    "ribbon_buttons": [{"label": "Format -> AutoFit Column Width", "hot": True, "pin": 1}],
                    "active_cell": "C2",
                    "formula_bar": "15-12-2026",
                    "sheet_tabs": ["Student_Marks"],
                    "excel_columns": ["A", "B", "C ↔ (Double-Click)", "D"],
                    "excel_rows": [
                        {"row_num": 1, "cells": [
                            {"text": "Roll No", "header": True}, {"text": "Name", "header": True},
                            {"text": "Exam Date", "header": True}, {"text": "Math", "header": True},
                        ]},
                        {"row_num": 2, "cells": [
                            {"text": "101"}, {"text": "Aarav Sharma"},
                            {"text": "########  →  15-Dec-2026", "badge": "warn", "pin": 1}, {"text": "84"},
                        ]},
                    ],
                },
                "success_check": "#### gayab hokar poori Date aur Number clear dikhne lage.",
            },
            {
                "step_number": 4,
                "title": "Number, ₹ Currency aur Date Formatting (Without vs With Proper Formatting)",
                "bullets": [
                    "Fees cell mein sirf '500' likho (keyboard se '₹' ya 'Rs.' bilkul mat likho!)",
                    "Phir Home tab → Number dropdown → 'Currency (₹)' ya 'Short Date' select karo",
                ],
                "detail_notes": [
                    "Ye beginner ki #1 galti hoti hai: student cell mein haath se '₹500' ya '84 marks' likh deta hai. Jaise hi aap kisi number ke saath letter ya symbol type kar dete ho, Excel use TEXT maan leta hai (left-aligned ho jata hai) aur us par =SUM() ya =AVERAGE() kaam nahi karta — wo 0 deta hai!",
                    "Correct tareeka: Cell ke andar sirf shuddh number '500' rakho, aur Home -> Number format se upar se 'Currency (₹)' pehnado. Aisa karne se dikhne mein '₹500.00' dikhega par formula bar mein '500' rahega aur sabhi calculations 100% chalengi!",
                ],
                "before_after": {
                    "title": "Typing '₹500' Manually vs Using Excel Number Formatting",
                    "before_title": "Without Formatting (Manual '₹500' + '84 marks')",
                    "before_items": [
                        "Cell stored as TEXT (not a real number)",
                        "=SUM(D2:D5) skips those cells -> Returns 0!",
                        "Sorting dates puts '10-Jan' before '2-Feb' alphabetically",
                    ],
                    "after_title": "After Home -> Currency (₹) & Date Format",
                    "after_items": [
                        "Cell holds pure numeric value 500, displays ₹500.00",
                        "=SUM(D2:D5) accurately totals ₹5,000.00!",
                        "Dates sort chronologically Jan -> Feb -> Dec",
                    ],
                    "why_it_matters": "Data Analytics mein raw values hamesha pure numbers/dates honi chahiye; formatting sirf display layer hoti hai.",
                },
                "screen": {
                    "kind": "excel",
                    "tab_title": "Day1_Student_Marks.xlsx",
                    "ribbon_active_tab": "Home",
                    "ribbon_buttons": [
                        {"label": "₹ Currency Format", "hot": True, "pin": 1},
                        {"label": "Short / Long Date", "hot": True, "pin": 2},
                        {"label": ".00 Increase/Decrease Decimal"},
                    ],
                    "active_cell": "D2",
                    "formula_bar": "500  (Asli value number hai, display ₹500.00)",
                    "sheet_tabs": ["Student_Marks"],
                    "excel_columns": ["A (Roll)", "B (Name)", "C (Formatted Date)", "D (Fee Currency)"],
                    "excel_rows": [
                        {"row_num": 1, "cells": [
                            {"text": "Roll No", "header": True}, {"text": "Name", "header": True},
                            {"text": "Exam Date", "header": True}, {"text": "Exam Fee", "header": True},
                        ]},
                        {"row_num": 2, "cells": [
                            {"text": "101"}, {"text": "Aarav Sharma"},
                            {"text": "15-Dec-2026", "badge": "info"}, {"text": "₹500.00", "hot": True, "pin": 1},
                        ]},
                    ],
                },
                "success_check": "Cell right-aligned ₹500.00 dikhaye aur fx bar mein sirf 500 dikhe.",
            },
            {
                "step_number": 5,
                "title": "AutoFill (Drag Series) aur Flash Fill (Ctrl + E) — Kaam 10x Tez Karo",
                "bullets": [
                    "AutoFill: A2 mein '101', A3 mein '102' likho → dono select karke green box (+) neeche drag karo → 103..110 khud bhar jayega",
                    "Flash Fill: B2 mein 'Aarav Sharma' hai; C2 mein haath se 'Aarav' likho → Enter dabakar C3 par aao → Data -> Flash Fill (ya Ctrl + E) dabao!",
                ],
                "detail_notes": [
                    "AutoFill tab use hota hai jab aapko sequence chalana ho: 1, 2, 3... ya Monday, Tuesday... ya Jan, Feb.... Agar aap sirf 101 select karke drag karoge to har jagah 101 copy hoga; 101 aur 102 DONO select karke drag karne par Excel +1 pattern samajh kar 103, 104, 105 banata hai.",
                    "Flash Fill (Ctrl + E) Excel ka smart pattern recognizer hai. Jab aap 1st row mein example dete ho (jaise 'Aarav Sharma' se 'Aarav' ya email se domain '@gmail.com'), to Ctrl + E dabate hi Excel baaki ke 500 rows mein wahi pattern lagakar text nikal deta hai!",
                ],
                "before_after": {
                    "title": "Manual Entry vs AutoFill & Flash Fill",
                    "before_title": "Without AutoFill / Flash Fill",
                    "before_items": [
                        "Typing Roll No 101..110 & splitting 500 Full Names manually",
                        "Takes 25+ minutes with spelling mistakes ('Arav' vs 'Aarav')",
                    ],
                    "after_title": "After AutoFill (+) & Flash Fill (Ctrl + E)",
                    "after_items": [
                        "101, 102 drag fills 101..110 in 1 second",
                        "1 example 'Aarav' + Ctrl+E extracts all 500 First Names in 1 second!",
                    ],
                    "why_it_matters": "Real datasets mein 1,000+ customers ke first name ya codes alag karne mein Flash Fill ghanto bachata hai.",
                },
                "command_or_code": "Flash Fill Shortcut: Ctrl + E",
                "video": {
                    "url": "/videos/excel/day1-autofill-flashfill.mp4",
                    "title": "AutoFill (+) Drag aur Flash Fill (Ctrl + E) — Live Demo",
                    "caption": "Dekho kaise 101-102 ko neeche drag (+) karne se Roll No fill hote hain aur ek example + Ctrl+E dabate hi sabhi First Names ek second mein nikal aate hain.",
                },
                "screen": {
                    "kind": "excel",
                    "tab_title": "Day1_Student_Marks.xlsx",
                    "ribbon_active_tab": "Data",
                    "ribbon_buttons": [{"label": "⚡ Flash Fill (Ctrl+E)", "hot": True, "pin": 2}],
                    "active_cell": "C3",
                    "formula_bar": "Riya",
                    "sheet_tabs": ["Student_Marks"],
                    "excel_columns": ["A (AutoFill +)", "B (Full Name)", "C (First Name - Ctrl+E)"],
                    "excel_rows": [
                        {"row_num": 1, "cells": [
                            {"text": "Roll No", "header": True}, {"text": "Student Name", "header": True},
                            {"text": "First Name", "header": True},
                        ]},
                        {"row_num": 2, "cells": [
                            {"text": "101", "pin": 1}, {"text": "Aarav Sharma"}, {"text": "Aarav (Example)", "badge": "info"},
                        ]},
                        {"row_num": 3, "cells": [
                            {"text": "102"}, {"text": "Riya Verma"}, {"text": "Riya (Auto Ctrl+E!)", "hot": True, "pin": 2},
                        ]},
                    ],
                },
                "success_check": "Bina formula likhe poore column C mein sabhi First Names aa jayein.",
            },
            {
                "step_number": 6,
                "title": "Hardcoded Numbers vs Dynamic Formulas (=SUM(D2:F2)) — Live Auto-Update!",
                "bullets": [
                    "G2 mein click karke type karo: =SUM(D2:F2) aur Enter dabao",
                    "Phir G2 select karke uske right-bottom green dot (+) par Double-Click karo — neeche ke sabhi students ke Totals ek saath fill ho jayenge",
                ],
                "detail_notes": [
                    "Sabse badi beginner galti hoti hai calculator se 84+79+83 jodkar seedha '246' type kar dena, ya '=84+79+83' likh dena. Problem tab aati hai jab baad mein teacher kehta hai 'Aarav ke Math marks 84 nahi 89 the' — agar aapne 246 haath se likha tha, to D2 badalne par bhi Total 246 hi rahega (GALAT report!).",
                    "Lekin jab aap cell addresses (=SUM(D2:F2)) use karte ho, to D2 ko 84 se 89 karte hi G2 ka Total aur Average apne aap 251 update ho jaate hain!",
                ],
                "before_after": {
                    "title": "Hardcoded Number vs =SUM(D2:F2) Formula",
                    "before_title": "Without Formula (Typed 246 Manually)",
                    "before_items": [
                        "Math D2 corrected 84 -> 89",
                        "Total G2 stays STUCK at 246 (Wrong Result!)",
                        "Have to manually recalculate every student again",
                    ],
                    "after_title": "After Formula =SUM(D2:F2)",
                    "after_items": [
                        "Math D2 corrected 84 -> 89",
                        "Total G2 INSTANTLY updates 246 -> 251 automatically!",
                        "1 Double-click fills all 10 students cleanly",
                    ],
                    "why_it_matters": "Data Analyst kabhi cell mein final answer haath se type nahi karta — hamesha formula cell reference deta hai.",
                },
                "command_or_code": "=SUM(D2:F2)",
                "video": {
                    "url": "/videos/excel/day1-sum-formula-autofill.mp4",
                    "title": "Hardcoded 246 vs Dynamic =SUM(D2:F2) — Live Auto-Update Demo",
                    "caption": "Dekho Math D2 ko 84 se 89 badalte hi Dynamic =SUM(D2:F2) kaise apne aap 246 se 251 ho jata hai aur Double-Click (+) se sabhi students calculate hote hain.",
                },
                "screen": {
                    "kind": "excel",
                    "tab_title": "Day1_Student_Marks.xlsx",
                    "ribbon_active_tab": "Formulas",
                    "ribbon_buttons": [{"label": "∑ AutoSum (Alt + =)", "hot": True, "pin": 1}],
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
                            {"text": "Aarav Sharma"}, {"text": "84 -> 89", "badge": "info"}, {"text": "79"}, {"text": "83"},
                            {"text": "251 (Auto-Updated!)", "hot": True, "pin": 1},
                        ]},
                    ],
                },
                "success_check": "D2 badalne par G2 ka Total live badalna chahiye.",
            },
            {
                "step_number": 7,
                "title": "AVERAGE, MIN, MAX aur COUNT — Class Summary Dashboard Ready Karo",
                "bullets": [
                    "Column H mein har student ka Average marks nikalo: =AVERAGE(D2:F2)",
                    "Table ke neeche Class Summary mein Highest (=MAX(G2:G11)), Lowest (=MIN(G2:G11)), aur Total Students (=COUNT(A2:A11)) lagao",
                ],
                "detail_notes": [
                    "SUM ke saath ye 4 functions har sheet mein kaam aate hain: AVERAGE() sabhi subjects ka mean nikalta hai; MAX() topper ka highest score dhoondhta hai; MIN() sabse kam marks batata hai; aur COUNT() ginta hai kitne students ke numeric records maujood hain.",
                    "Important difference: COUNT(range) SIRF numbers ginta hai (agar Roll No column mein 10 numbers hain to 10 dega, par agar aap Student Name column B par COUNT lagaoge to 0 dega!). Names ya text ginne ke liye COUNTA(B2:B11) use hota hai (jo hum Day 2 mein detail se dekhenge).",
                ],
                "command_or_code": "=AVERAGE(D2:F2)\n=MAX(G2:G11)\n=MIN(G2:G11)\n=COUNT(A2:A11)",
                "screen": {
                    "kind": "excel",
                    "tab_title": "Day1_Student_Marks.xlsx",
                    "ribbon_active_tab": "Home",
                    "active_cell": "H2",
                    "formula_bar": "=AVERAGE(D2:F2)",
                    "sheet_tabs": ["Student_Marks"],
                    "excel_columns": ["B (Name)", "G (Total)", "H (Average)", "Class Summary Card"],
                    "excel_rows": [
                        {"row_num": 1, "cells": [
                            {"text": "Name", "header": True}, {"text": "Total", "header": True},
                            {"text": "Average", "header": True}, {"text": "Class Analytics", "header": True},
                        ]},
                        {"row_num": 2, "cells": [
                            {"text": "Aarav Sharma"}, {"text": "246"}, {"text": "82.0", "hot": True},
                            {"text": "Top Score (=MAX): 270", "badge": "ok"},
                        ]},
                        {"row_num": 3, "cells": [
                            {"text": "Riya Verma"}, {"text": "270"}, {"text": "90.0"},
                            {"text": "Lowest (=MIN): 165", "badge": "warn"},
                        ]},
                        {"row_num": 4, "cells": [
                            {"text": "Karan Mehta"}, {"text": "210"}, {"text": "70.0"},
                            {"text": "Count (=COUNT): 10", "badge": "info"},
                        ]},
                    ],
                },
                "success_check": "Student_Marks System poora ready! Ab Ctrl + S dabao aur screenshot le lo.",
            },
        ],
        "code_flow": "Pure Numbers Enter (No '₹' text) → AutoFit Columns ↔ → AutoFill/Flash Fill → =SUM / =AVERAGE / =MAX / =MIN / =COUNT",
        "code_parts": [
            {
                "title": "Har Formula ka Chhota Breakup",
                "code": "=SUM(D2:F2)   |   =AVERAGE(D2:F2)   |   =MAX(G2:G11)   |   =MIN(G2:G11)   |   =COUNT(A2:A11)",
                "points": [
                    {"token": "=", "meaning": "Excel ko batata hai ki ab calculation karni hai"},
                    {"token": "D2:F2", "meaning": "Continuous range — D2, E2, F2 teeno ko pakadta hai"},
                    {"token": "AVERAGE(D2:F2)", "meaning": "(D2+E2+F2) / 3 automatically calculate karta hai; blank cell ko 0 nahi maanta"},
                    {"token": "COUNT vs MAX", "meaning": "COUNT rows ki ginti batata hai; MAX unmein se sabse bada number nikalta hai"},
                ],
                "analogy": "Socho aap teacher ho: Excel ko bas ek baar bata do 'Math se English tak jodo' (=SUM(D2:F2)), phir 10 ho ya 10,000 bacche — sabka result 1 click mein ready!",
            }
        ],
        "submit_tip": "Student_Marks sheet aur Class Summary dikhate hue screenshot lo (fx bar mein formula visible ho) aur Tab 3 par submit karo.",
    },

    # =========================================================================
    # DAY 2: ESSENTIAL EXCEL FUNCTIONS (DETAILED BEFORE vs AFTER)
    # =========================================================================
    "day-2-essential-excel-functions": {
        "intro_title": "Day 2: Cell Locking ($), IF Logic & Dept Payroll — Before vs After",
        "intro_subtitle": "Practical: Employee Salary Management System. Kyun bina '$' formula fail hota hai aur IF/SUMIFS/IFERROR company reports ko bulletproof banate hain!",
        "steps": [
            {
                "step_number": 1,
                "title": "Relative Reference Error (Without $) vs Fixed Reference ($K$1 with F4)",
                "bullets": [
                    "Global Tax Rate '10%' alag cell K1 mein likho (taki kal Tax 12% ho to sirf 1 cell badalna pade)",
                    "G2 mein =E2*K1 likhne ke baad K1 par cursor rakh kar keyboard par F4 dabao → $K$1 ban jayega!",
                ],
                "detail_notes": [
                    "Bina '$' lagaye jab aap =E2*K1 ko neeche G3 mein drag karte ho, to Excel smart ban-ne ki koshish mein DONO cell neeche khiska deta hai: E2 ban jata hai E3 (sahi!) par K1 bhi ban jata hai K2! Kyunki K2 khali hai (0), Rohit ka Tax 4500 ke bajaye 0 aa jata hai — ye corporate payroll mein bahut badi galti ban sakti hai!",
                    "F4 dabane se $K$1 freeze ho jata hai: '$' column K aur row 1 dono ko nail se thok deta hai. Drag karne par E2 -> E3 -> E4 badlega, par $K$1 har row ke liye K1 hi rahega. Mixed Reference ($A2 ya A$2) tab lagate hain jab sirf column ya sirf row freeze rakhni ho.",
                ],
                "before_after": {
                    "title": "Drag Without '$' vs Drag With F4 Lock ($K$1)",
                    "before_title": "Without '$' (=E2*K1 dragged down)",
                    "before_items": [
                        "G2: =E2*K1 -> 60000 * 10% = 6000 (Lucky)",
                        "G3: =E3*K2 -> 45000 * EMPTY = 0  (BROKEN!)",
                        "G4: =E4*K3 -> 52000 * EMPTY = 0  (BROKEN!)",
                    ],
                    "after_title": "After Pressing F4 (=ROUND(E2*$K$1, 0))",
                    "after_items": [
                        "G2: =ROUND(E2*$K$1, 0) = 6000",
                        "G3: =ROUND(E3*$K$1, 0) = 4500 (PERFECT!)",
                        "G4: =ROUND(E4*$K$1, 0) = 5200 (PERFECT!)",
                    ],
                    "why_it_matters": "Kal sarkar Tax 10% se 12% kare, to bas K1 cell badlo — 1,000 employees ka tax 1 second mein update ho jayega.",
                },
                "command_or_code": "=ROUND(E2*$K$1, 0)",
                "screen": {
                    "kind": "excel",
                    "tab_title": "Day2_Employee_Salary.xlsx",
                    "ribbon_active_tab": "Formulas",
                    "active_cell": "G3",
                    "formula_bar": "=ROUND(E3*$K$1, 0)",
                    "sheet_tabs": ["Payroll", "Dept_Summary"],
                    "excel_columns": ["A (Emp)", "E (Basic ₹)", "G (Tax Formula)", "K (K1 Fixed = 10%)"],
                    "excel_rows": [
                        {"row_num": 1, "cells": [
                            {"text": "Employee", "header": True}, {"text": "Basic", "header": True},
                            {"text": "Tax ($K$1)", "header": True}, {"text": "K1 = 10%", "hot": True, "pin": 1},
                        ]},
                        {"row_num": 2, "cells": [
                            {"text": "Neha K."}, {"text": "60000"},
                            {"text": "6000"}, {"text": "K2 is empty!"},
                        ]},
                        {"row_num": 3, "cells": [
                            {"text": "Rohit M."}, {"text": "45000"},
                            {"text": "4500 (Fixed $K$1!)", "hot": True, "pin": 2}, {"text": ""},
                        ]},
                    ],
                },
                "success_check": "Row 3 mein E3 badle par $K$1 lock rahe aur Tax 4500 dikhe.",
            },
            {
                "step_number": 2,
                "title": "IF, AND, OR, NOT — Automated Bonus Eligibility Rules",
                "bullets": [
                    "Bonus shart: Attendance >= 90% AUR Rating >= 4.0 ho tabhi 15% Bonus milega",
                    "Formula: =IF(AND(C2>=90, D2>=4), E2*0.15, 0)",
                ],
                "detail_notes": [
                    "IF ke 3 hisse hote hain: (1) Test kya check karna hai, (2) Agar PASS hua to kya dena hai, (3) Agar FAIL hua to kya dena hai.",
                    "Akele IF sirf 1 shart check karta hai. AND(...) ke andar 2+ shartein likhne par DONO sahi honi chahiye. OR(...) mein koi EK shart sahi hone par bhi Bonus mil jata hai. NOT(C2=\"Resigned\") ulta check karne ke liye hota hai.",
                ],
                "before_after": {
                    "title": "Manual Bonus Checking vs Automated IF(AND(...))",
                    "before_title": "Without Formula (Checking by Eye)",
                    "before_items": [
                        "HR manually reads Attendance & Rating for 200 staff",
                        "Rohit (Att 82%, Rating 4.2) accidentally gets bonus!",
                    ],
                    "after_title": "After =IF(AND(C2>=90, D2>=4), E2*0.15, 0)",
                    "after_items": [
                        "Neha (Att 95% AND Rating 4.5) -> TRUE -> ₹9,000",
                        "Rohit (Att 82% AND Rating 4.2) -> FALSE -> ₹0",
                    ],
                    "why_it_matters": "Zero human bias aur audit-ready HR payroll logic.",
                },
                "command_or_code": "=IF(AND(C2>=90, D2>=4), E2*0.15, 0)",
                "success_check": "Neha ko 9000 aur Rohit ko 0 bonus dikhe.",
            },
            {
                "step_number": 3,
                "title": "COUNT vs COUNTA vs COUNTBLANK aur SUMIFS / COUNTIFS + ROUND / IFERROR",
                "bullets": [
                    "Dept_Summary sheet par har department ka Payroll (=SUMIFS) aur Headcount (=COUNTIFS) nikalo",
                    "Division formula ko =IFERROR(H2/C2, 0) aur paise ko =ROUND(..., 0) mein wrap karo",
                ],
                "detail_notes": [
                    "Teeno count functions ka antar interview mein zaroor poochte hain: COUNT() sirf numbers ginta hai; COUNTA() kisi bhi bhare hue cell (text, name, number) ko ginta hai; aur COUNTBLANK() missing/khali cells pakadta hai (e.g. kitne employees ka rating missing hai!).",
                    "SUMIFS aur COUNTIFS mein sabse bada fayda hai ki aap ek saath 2-3 filters laga sakte ho — jaise Dept = 'IT' AND Basic > 50,000 — bina sheet ko baar-baar filter kiye! Aur IFERROR() tab bachata hai jab koi department khali (0) ho aur division #DIV/0! error dikhaye.",
                ],
                "before_after": {
                    "title": "Raw Division vs IFERROR + ROUND Protection",
                    "before_title": "Without IFERROR & ROUND",
                    "before_items": [
                        "Empty division gives ugly '#DIV/0!' breaking summary SUM",
                        "Net ratio shows messy '631.57894736'",
                    ],
                    "after_title": "After IFERROR(ROUND(H2/C2, 0), 0)",
                    "after_items": [
                        "Empty division safely returns clean '0' (totals still work!)",
                        "Clean rounded output '632' ready for management report",
                    ],
                },
                "command_or_code": "=COUNTBLANK(D2:D13)\n=SUMIFS(H2:H13, B2:B13, \"IT\")\n=COUNTIFS(B2:B13, \"IT\", E2:E13, \">50000\")\n=AVERAGEIFS(H2:H13, B2:B13, \"IT\")\n=IFERROR(ROUND(H2/C2, 0), 0)",
                "success_check": "Kisi bhi cell mein #DIV/0! ya lambi decimals na dikhein.",
            },
        ],
        "code_parts": [
            {
                "title": "Day 2 Formula Anatomy",
                "code": "=SUMIFS(Sum_Range, Criteria_Range1, \"IT\", Criteria_Range2, \">50000\")",
                "points": [
                    {"token": "Sum_Range FIRST", "meaning": "SUMIFS mein sabse pehle jodne wala column aata hai, baad mein conditions ke pairs"},
                    {"token": "ROUNDUP vs ROUNDDOWN", "meaning": "ROUNDUP(4.1,0)=5 (upar), ROUNDDOWN(4.9,0)=4 (neeche), ROUND nearest dekhta hai"},
                    {"token": "$A$1 vs $A1 vs A$1", "meaning": "F4 key press karke dono, sirf column, ya sirf row lock kar sakte ho"},
                ],
            }
        ],
        "submit_tip": "Payroll sheet (locked $K$1 visible) aur Dept_Summary (SUMIFS/COUNTIFS/IFERROR) ka screenshot submit karo.",
    },

    # =========================================================================
    # DAY 3: DATA CLEANING & TEXT FUNCTIONS (DETAILED BEFORE vs AFTER)
    # =========================================================================
    "day-3-data-cleaning-text-functions": {
        "intro_title": "Day 3: Ganda Data Clean Karna — Before vs After (Screen by Screen)",
        "intro_subtitle": "Practical: E-commerce Customer Database Cleaning. Real companies ka raw CSV data bahut ganda hota hai — har cleaning tool ka Before & After dekho!",
        "steps": [
            {
                "step_number": 1,
                "title": "Sort, Filter (Ctrl+Shift+L) aur Remove Duplicates (Email Check)",
                "bullets": [
                    "Data par click karke Data → Filter lagao taaki har header par filter teer (▾) aa jaye",
                    "Duplicate orders/customers hatane ke liye Data → Remove Duplicates dabao → sirf 'Email' tick karke OK karo",
                ],
                "detail_notes": [
                    "Bina Remove Duplicates chalaye agar ek customer ne 2 baar galat signup kiya hai ('aarav@shop.com' do rows mein), to aapka Total Customer Count aur Email campaign report galat niklega.",
                    "Remove Duplicates popup mein 'Unselect All' karke SIRF 'Email' tick karne ka kaaran: ek row mein naam 'Aarav S.' aur doosri mein 'Aarav Sharma' likha ho sakta hai — agar sab tick rakhoge to Excel dono ko alag maan lega aur duplicate delete nahi hoga!",
                ],
                "before_after": {
                    "title": "Before vs After Remove Duplicates (Email Only)",
                    "before_title": "Before Removing Duplicates",
                    "before_items": [
                        "Row 2: '  aArAv   sHaRmA' | aarav@shop.com",
                        "Row 3: 'Aarav S.'         | aarav@shop.com  <- DUPLICATE!",
                        "Count = 2 customers (Wrongly inflated!)",
                    ],
                    "after_title": "After Remove Duplicates (Checked: Email)",
                    "after_items": [
                        "Row 2 kept: aarav@shop.com",
                        "Row 3 deleted automatically (1 duplicate removed!)",
                        "Unique customer count accurately = 1",
                    ],
                },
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
                            {"label": "Phone", "checked": False},
                        ],
                        "action_label": "OK (Delete Duplicates)",
                    },
                },
                "success_check": "Popup bataye duplicate rows removed; ab har Email unique ho.",
            },
            {
                "step_number": 2,
                "title": "TRIM, CLEAN, PROPER, LEFT/FIND, LEN aur TEXTJOIN — Character Level Safai",
                "bullets": [
                    "Naam clean karo: =PROPER(TRIM(CLEAN(A2)))",
                    "First Name nikalo: =IFERROR(LEFT(C2, FIND(\" \", C2)-1), C2)",
                    "Phone check karo: =IF(LEN(TRIM(D2))=10, \"Valid\", \"Check Phone\") aur City+State jodo: =TEXTJOIN(\", \", TRUE, E2, F2)",
                ],
                "detail_notes": [
                    "Aankhon se 'Aarav Sharma ' (last mein ek space) bilkul clean dikhta hai, par uska LEN() 13 hota hai na ki 12! Jab aap VLOOKUP ya COUNTIF chalate ho to Excel 'Aarav Sharma' aur 'Aarav Sharma ' ko match nahi karta! Isiliye TRIM() har analyst ka pehla step hota hai.",
                    "LEFT(text, 5) shuru ke 5 letters leta hai; RIGHT(text, 4) aakhri 4; aur MID(text, start, count) beech se uthata hai. FIND(\" \", text) exact number batata hai ki pehla space kis position par hai — usme se -1 karke poora First Name cut ho jata hai (chahe naam 3 letters ka ho ya 10!).",
                ],
                "before_after": {
                    "title": "Before vs After Text Cleaning Pipeline",
                    "before_title": "Raw Dirty String (Before)",
                    "before_items": [
                        "Name: '  aArAv   sHaRmA '  (LEN = 18!)",
                        "Email: '  AARAV@Shop.COM '  (Lookup mismatch!)",
                        "Phone: '987654321'          (LEN = 9 -> Wrong digit!)",
                    ],
                    "after_title": "Cleaned Strings (After PROPER/TRIM/LOWER/LEN)",
                    "after_items": [
                        "Name: 'Aarav Sharma'        (LEN = 12, Title Case!)",
                        "Email: 'aarav@shop.com'     (Clean lowercase)",
                        "Phone Check: 'Check Phone' flagged automatically!",
                    ],
                },
                "command_or_code": "=PROPER(TRIM(CLEAN(A2)))\n=LOWER(TRIM(B2))\n=IFERROR(LEFT(C2, FIND(\" \", C2)-1), C2)\n=IF(LEN(TRIM(D2))=10, \"Valid\", \"Check Phone\")\n=TEXTJOIN(\", \", TRUE, E2, F2)",
                "success_check": "Har row mein Title Case naam aur Valid/Check Phone flag clear dikhe.",
            },
            {
                "step_number": 3,
                "title": "Text to Columns, Find & Replace, Data Validation & Conditional Formatting",
                "bullets": [
                    "Full Address ('Pune-Maharashtra') split karne ke liye Data → Text to Columns → Delimited → '-' chuno",
                    "Segment column mein Data → Data Validation → List: Active,VIP,Inactive lagao + Home → Conditional Formatting se VIP green karo",
                ],
                "detail_notes": [
                    "Bina Data Validation ke koi staff member 'VIP', koi 'vip ', aur koi 'V.I.P' likh dega — phir COUNTIF galat ho jata hai. Dropdown list lagane se galti karne ka rasta hi band ho jata hai.",
                ],
                "screen": {
                    "kind": "excel",
                    "tab_title": "Day3_Ecommerce_Cleaning.xlsx",
                    "ribbon_active_tab": "Home",
                    "ribbon_buttons": [
                        {"label": "Conditional Formatting", "hot": True, "pin": 2},
                        {"label": "Data Validation (Dropdown)", "pin": 1},
                    ],
                    "active_cell": "D2",
                    "formula_bar": "VIP",
                    "sheet_tabs": ["Cleaned_Customers"],
                    "excel_columns": ["A (Clean Name)", "B (Email)", "C (LEN=10)", "D (Validated Segment)"],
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
                "success_check": "Dropdown ▾ kaam kare aur VIP green / Check Phone amber highlight ho.",
            },
        ],
        "code_parts": [
            {
                "title": "Cleaning Formulas Step-by-Step",
                "code": "=PROPER(TRIM(CLEAN(A2)))   |   =TEXTJOIN(\", \", TRUE, E2, F2)",
                "points": [
                    {"token": "UPPER / LOWER / PROPER", "meaning": "UPPER=SAB CAPITAL, lower=sab small, PROPER=First Letter Capital"},
                    {"token": "FIND vs SEARCH", "meaning": "FIND case-sensitive hota hai ('A' != 'a'); SEARCH case ignore karta hai"},
                    {"token": "Ctrl + Alt + V -> Values", "meaning": "Cleaning ke baad formulas hata kar permanent saaf values save karne ke liye"},
                ],
            }
        ],
        "submit_tip": "Before (Raw_Data) aur After (Cleaned_Customers with Validation Dropdown + Colors) ke screenshots upload karo.",
    },

    # =========================================================================
    # DAY 4: LOOKUP & ADVANCED FUNCTIONS (DETAILED BEFORE vs AFTER)
    # =========================================================================
    "day-4-lookup-advanced-functions": {
        "intro_title": "Day 4: VLOOKUP vs XLOOKUP, INDEX+MATCH & Dynamic Arrays — Before vs After",
        "intro_subtitle": "Practical: Product Inventory Management System. Seekho kaise do sheets connect hoti hain aur #N/A / #SPILL! errors ko kaise khatam karte hain!",
        "steps": [
            {
                "step_number": 1,
                "title": "VLOOKUP ki Limit vs XLOOKUP aur INDEX+MATCH ki Power",
                "bullets": [
                    "Products sheet mein SKU, Name, Category, Unit Price rakho",
                    "Stock_Orders sheet mein SKU likh kar Price fetch karo: =XLOOKUP(A2, Products!$A$2:$A$25, Products!$D$2:$D$25, 0)",
                ],
                "detail_notes": [
                    "VLOOKUP = Vertical Lookup (upar se neeche dhoondhna) aur HLOOKUP = Horizontal Lookup (left se right header row dhoondhna). Purane VLOOKUP mein 2 badi kamiyan hain: (1) Ye sirf right side ke columns la sakta hai, left nahi; (2) Beech mein koi naya column insert kar do to hardcoded column number '4' galat ho jata hai!",
                    "INDEX + MATCH aur naya XLOOKUP dono limitations todte hain: aap left ya right kisi bhi column se value la sakte ho, column insert karne par formula nahi toot-ta, aur XLOOKUP ke 4th argument '0' ya '\"Not Found\"' se ugly #N/A error bhi khud handle ho jata hai.",
                ],
                "before_after": {
                    "title": "Before vs After XLOOKUP / INDEX+MATCH",
                    "before_title": "Without Lookup / Old Unwrapped VLOOKUP",
                    "before_items": [
                        "Typing product prices by hand -> wrong price billed!",
                        "Missing SKU shows ugly '#N/A' breaking Total SUM",
                        "Inserting a Tax column breaks VLOOKUP col_index 4!",
                    ],
                    "after_title": "After XLOOKUP / INDEX+MATCH",
                    "after_items": [
                        "Type SKU-101 -> 'USB-C Hub' & ₹1,499 auto-fill cleanly",
                        "Missing SKU returns 0 (Total stays working!)",
                        "Adding columns in Products sheet never breaks lookup",
                    ],
                },
                "command_or_code": "=XLOOKUP(A2, Products!$A$2:$A$25, Products!$D$2:$D$25, 0)\n=INDEX(Products!$D$2:$D$25, MATCH(A2, Products!$A$2:$A$25, 0))\n=IFERROR(VLOOKUP(A2, Products!$A$2:$D$25, 4, FALSE), 0)",
                "screen": {
                    "kind": "excel",
                    "tab_title": "Day4_Product_Inventory.xlsx",
                    "ribbon_active_tab": "Formulas",
                    "active_cell": "C2",
                    "formula_bar": "=XLOOKUP(A2, Products!$A$2:$A$25, Products!$D$2:$D$25, 0)",
                    "sheet_tabs": ["Stock_Orders", "Products", "Watchlist"],
                    "excel_columns": ["A (SKU)", "B (Item)", "C (Auto Price)", "D (Stock)", "E (IFS Alert)"],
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
                "success_check": "SKU badalte hi Price update ho aur Qty < 15 par 'Reorder Now' alert dikhe.",
            },
            {
                "step_number": 2,
                "title": "IFS / SWITCH + Date Math (TODAY, DATEDIF) + Live UNIQUE / SORT / FILTER Watchlist",
                "bullets": [
                    "Stock status ke liye Nested IF ki jagah clean IFS() lagao: =IFS(D2=0, \"Out of Stock\", D2<15, \"Reorder Now\", TRUE, \"OK\")",
                    "Restock ke din gino: =DATEDIF(F2, TODAY(), \"D\") (TODAY() har roz automatic date update karta hai)",
                    "Watchlist sheet par live Low-Stock list nikalo: =SORT(FILTER(B2:E25, D2:D25<15, \"All OK\"), 3, 1)",
                ],
                "detail_notes": [
                    "Nested IF mein bahut saare brackets ')))' close karne mein galti hoti hai. IFS() seedha Condition 1, Result 1, Condition 2, Result 2 padhta hai (bilkul plain English ki tarah). SWITCH() fixed codes (jaise 1='North', 2='South') map karne ke liye aur bhi chhota hota hai.",
                    "Dynamic Array formulas (UNIQUE, SORT, FILTER) ek cell mein likhe jaate hain par output multiple rows mein 'spill' hota hai. Agar neeche ke kisi cell mein koi text likha hoga to '#SPILL!' error aayega — neeche jagah khali rakho aur list khud badhti-ghat-ti rahegi!",
                ],
                "command_or_code": "=IFS(D2=0, \"Out of Stock\", D2<15, \"Reorder Now\", TRUE, \"OK\")\n=DATEDIF(F2, TODAY(), \"D\")\n=UNIQUE(C2:C25)\n=SORT(FILTER(B2:E25, D2:D25<15, \"All OK\"), 3, 1)",
                "success_check": "Kisi item ki Qty 50 se 5 karte hi Watchlist sheet mein wo product apne aap add ho jaye!",
            },
        ],
        "code_parts": [
            {
                "title": "Date Functions & Dynamic Arrays",
                "code": "TODAY() | NOW() | YEAR(F2) | MONTH(F2) | DAY(F2) | DATEDIF(F2, TODAY(), \"D\")",
                "points": [
                    {"token": "TODAY() vs NOW()", "meaning": "TODAY() sirf aaj ki date deta hai; NOW() date + current time dono deta hai"},
                    {"token": "DATEDIF(..., \"D\"/\"M\"/\"Y\")", "meaning": "Do dates ke beech exact Days, Months, ya Years nikalta hai (expiry/age analysis)"},
                ],
            }
        ],
        "submit_tip": "XLOOKUP/INDEX+MATCH formula aur Live Low-Stock FILTER table dikhta screenshot submit karo.",
    },

    # =========================================================================
    # DAY 5: DATA ANALYSIS & PIVOT TABLES (DETAILED BEFORE vs AFTER)
    # =========================================================================
    "day-5-data-analysis-pivot-tables": {
        "intro_title": "Day 5: Ctrl+T Excel Table, Pivot Tables & Goal Seek — Before vs After",
        "intro_subtitle": "Practical: Retail Sales Analysis (1,000+ records). Dekho raw sheet aur Pivot Table analysis mein zameen-aasman ka farq!",
        "steps": [
            {
                "step_number": 1,
                "title": "Raw Range (Static) vs Excel Table (Ctrl + T Dynamic)",
                "bullets": [
                    "1,000+ retail rows ke beech kahin click karo → Ctrl + T dabao → 'My table has headers' tick rakho → OK",
                    "Table Design tab mein table ka naam 'SalesData' rakho",
                ],
                "detail_notes": [
                    "Aam student seedha A1:G1001 range par Pivot Table bana deta hai. Problem tab aati hai jab agle hafte row 1002..1200 naya sales data neeche paste kiya jata hai — purana Pivot un 200 naye rows ko IGNORE kar deta hai!",
                    "Ctrl + T se 'SalesData' Table banane par Excel us table ko live stretchable bana deta hai: aap neeche 500 naye rows jodo, bas Right-click → Refresh dabao aur saara naya data Pivot + Formulas mein include ho jata hai!",
                ],
                "before_after": {
                    "title": "Normal Range vs Ctrl+T Excel Table",
                    "before_title": "Without Ctrl+T (Static A1:G1001)",
                    "before_items": [
                        "New Week-2 rows (1002..1200) pasted below -> IGNORED by Pivot!",
                        "Hard to tell which formula column references what",
                    ],
                    "after_title": "After Ctrl+T (Named 'SalesData')",
                    "after_items": [
                        "Auto-expands when new rows arrive -> 1-click Refresh catches all!",
                        "Readable formulas like =SUM(SalesData[Revenue])",
                    ],
                },
                "command_or_code": "Ctrl + T  -> Rename Table: SalesData",
                "success_check": "Table Design tab khule aur blue banded table dikhe.",
            },
            {
                "step_number": 2,
                "title": "PivotTable 4-Box Layout + Date Grouping + Subtotals",
                "bullets": [
                    "Insert → PivotTable → New Worksheet",
                    "PivotTable Fields mein drag karo: Category → Rows, Region → Columns, Revenue → Values",
                    "Order Date ko Rows mein rakh kar Date par Right-click → Group → Months & Years chuno",
                ],
                "detail_notes": [
                    "Bina Grouping ke agar 365 din ki dates Rows mein daaloge to 365 lambi rows ban jayengi jinhe koi manager nahi padh sakta. Right-click -> Group -> Months & Years karte hi 365 dates 12 clean monthly columns (Jan..Dec) mein badal jaati hain!",
                    "PivotTable Design tab se aap Subtotals aur Grand Totals On/Off kar sakte ho, aur PivotChart button se turant graph generate kar sakte ho.",
                ],
                "screen": {
                    "kind": "excel",
                    "tab_title": "Day5_Retail_Sales_Pivot.xlsx",
                    "ribbon_active_tab": "Insert",
                    "ribbon_buttons": [
                        {"label": "PivotTable", "hot": True, "pin": 1},
                        {"label": "Insert Slicer", "hot": True, "pin": 2},
                        {"label": "Goal Seek (What-If)"},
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
                "success_check": "1,000+ rows ka clear Region x Category revenue matrix ready dikhe.",
            },
            {
                "step_number": 3,
                "title": "Slicers, Timelines aur What-If Goal Seek Target Solver",
                "bullets": [
                    "PivotTable Analyze → Insert Slicer (Region, Category) & Insert Timeline (Order Date)",
                    "Goal Seek: Data → What-If Analysis → Goal Seek → Profit cell ko ₹5,00,000 set karo by changing Units Sold!",
                ],
                "detail_notes": [
                    "Manual guessing mein aap Units Sold mein kabhi 800, kabhi 950 likh kar check karte ho ki ₹5,00,000 profit kab aayega. Goal Seek 0.1 second mein exact number (e.g. '1,142 units') nikal kar de deta hai!",
                ],
                "success_check": "Goal Seek exact target profit achieve karne wale Units Sold fill kar de.",
            },
        ],
        "code_parts": [
            {
                "title": "Goal Seek 3 Inputs",
                "code": "Set Cell: Net_Profit_Cell  |  To Value: 500000  |  By Changing Cell: Units_Sold_Cell",
                "points": [
                    {"token": "Set Cell", "meaning": "Wo cell jismein FORMULA likha hai (aapka final result)"},
                    {"token": "By Changing Cell", "meaning": "Wo input cell jismein number hai jise Excel badal sakta hai"},
                ],
            }
        ],
        "submit_tip": "Pivot Table + Fields Pane + active Slicer/Timeline dikhta screenshot upload karo.",
    },

    # =========================================================================
    # DAY 6: EXCEL DASHBOARD & VISUALIZATION (DETAILED BEFORE vs AFTER)
    # =========================================================================
    "day-6-excel-dashboard-visualization": {
        "intro_title": "Day 6: Interactive Sales Dashboard — Boring Sheet vs Executive Dashboard",
        "intro_subtitle": "Practical: Interactive Sales Performance Dashboard. Manager ko table nahi insights chahiye — step by step pro formatting seekho!",
        "steps": [
            {
                "step_number": 1,
                "title": "3-Sheet Architecture, Gridlines OFF aur Right Chart Selection",
                "bullets": [
                    "Workbook mein 3 clear layers rakho: 1. SalesData → 2. Pivot_Engine → 3. Dashboard",
                    "Dashboard sheet par View → Gridlines checkbox HATA DO aur halka light-grey background lagao",
                    "Trend ke liye Line Chart, Category comparison ke liye Bar/Column, aur Revenue+Margin ke liye Combo Chart use karo",
                ],
                "detail_notes": [
                    "Gridlines ON rakhne se aapka Dashboard ek raw rough sheet jaisa lagta hai. Gridlines band karte hi saare KPI Cards aur Charts crisp clean UI cards ki tarah ubhar kar aate hain.",
                    "Pie Chart tabhi lagao jab categories 2–4 hon (zyada slices unreadable hoti hain); 5+ categories ke liye hamesha Horizontal Bar chart best hota hai.",
                ],
                "before_after": {
                    "title": "Cluttered Sheet vs Executive Dashboard",
                    "before_title": "Without Dashboard Design",
                    "before_items": [
                        "Gridlines ON + rainbow mismatched colors everywhere",
                        "Clicking Slicer updates only 1 chart; others stay frozen",
                        "Static chart title 'Total' doesn't tell which region is filtered",
                    ],
                    "after_title": "After Executive Formatting & Sync",
                    "after_items": [
                        "View -> Gridlines OFF + 2-color clean palette + KPI Cards",
                        "Report Connections syncs ALL 3 charts + KPIs in 1 click!",
                        "Dynamic Title changes live: 'Sales Performance — South'",
                    ],
                },
                "screen": {
                    "kind": "excel",
                    "tab_title": "Day6_Sales_Dashboard.xlsx",
                    "ribbon_active_tab": "View",
                    "ribbon_buttons": [
                        {"label": "☐ Gridlines (Uncheck!)", "hot": True, "pin": 1},
                        {"label": "Insert -> Sparklines"},
                        {"label": "Slicer -> Report Connections", "hot": True, "pin": 2},
                    ],
                    "active_cell": "Dynamic Title",
                    "formula_bar": "=\"Sales Performance — \" & Pivot_Engine!B1",
                    "sheet_tabs": ["Dashboard", "Pivot_Engine", "SalesData"],
                    "excel_columns": ["KPI 1: Revenue", "KPI 2: Profit", "KPI 3: Orders", "KPI 4: Margin %"],
                    "excel_rows": [
                        {"row_num": 1, "cells": [
                            {"text": "₹19,80,000", "hot": True}, {"text": "₹4,35,600", "badge": "ok"},
                            {"text": "1,240", "badge": "info"}, {"text": "22.0%", "badge": "ok"},
                        ]},
                    ],
                    "excel_chart": {
                        "title": "Executive Dashboard — Synced Charts & Sparklines",
                        "bars": [
                            {"label": "South Region", "value": "₹7.05L", "pct": 90},
                            {"label": "West Region", "value": "₹6.40L", "pct": 82},
                            {"label": "North Region", "value": "₹6.35L", "pct": 81},
                            {"label": "Combo Margin", "value": "22.0%", "pct": 65},
                        ],
                    },
                },
                "success_check": "Gridlines off hon aur har chart cleanly aligned dikhe.",
            },
            {
                "step_number": 2,
                "title": "KPI Cards Formula Link, Dynamic Chart Titles aur Report Connections",
                "bullets": [
                    "KPI Shape border select karo → upar Formula Bar mein '=Pivot_Engine!B4' likh kar Enter dabao",
                    "Helper cell mein likho: =\"Sales Performance — \" & Pivot_Engine!B1 → Chart Title click karke Formula Bar se us helper cell ko '=' se link karo",
                    "Har Slicer par Right-click → Report Connections → sabhi Pivot Tables tick karo!",
                ],
                "detail_notes": [
                    "Agar aap Shape ke andar text type karoge to wo kabhi update nahi hoga; Shape ke BORDER par click karke upar fx Formula Bar mein '=Cell' likhne se KPI card live ban jata hai!",
                ],
                "command_or_code": "=\"Sales Performance — \" & TEXT(Pivot_Engine!B4, \"₹#,##0\")",
                "success_check": "South ya North Slicer click karte hi sabhi 4 KPI Cards aur saare Charts saath badlein.",
            },
        ],
        "code_parts": [
            {
                "title": "Sparklines + Dynamic Title + Report Connections",
                "code": "Insert -> Sparklines -> Line | Chart Title -> Formula Bar -> =HelperCell",
                "points": [
                    {"token": "Sparklines", "meaning": "Ek hi cell ke andar chhota trend graph jo row-by-row growth dikhata hai"},
                    {"token": "Report Connections", "meaning": "Ek Slicer ko sabhi Pivot Charts se connect karne ka main switch"},
                ],
            }
        ],
        "submit_tip": "Gridlines OFF Interactive Dashboard (before & after Slicer filter) ka screenshot submit karo.",
    },

    # =========================================================================
    # DAY 7: MASTER POWER QUERY & CAPSTONE (DETAILED BEFORE vs AFTER)
    # =========================================================================
    "day-7-master-level-final-capstone": {
        "intro_title": "Day 7: Power Query Automation & Final Capstone — Manual vs 1-Click Refresh",
        "intro_subtitle": "Master Level: Roz ek hi messy CSV haath se clean mat karo — Power Query se ek baar pipeline banao aur 5 Business Insights deliver karo!",
        "steps": [
            {
                "step_number": 1,
                "title": "Manual Repeatable Work vs Power Query Editor ('Transform Data')",
                "bullets": [
                    "Data → Get Data → From File → From Text/CSV (ya Excel Workbook) chuno → 'Load' ki jagah 'Transform Data' dabao",
                    "Power Query ke andar Clean, Trim, Replace Errors ('N/A' -> 0), aur Remove Duplicates step-by-step chalao",
                ],
                "detail_notes": [
                    "Normal Excel mein agar aapko har mahine 1st tareekh ko ek nayi CSV clean karni ho (spaces hatana, duplicates delete, lookups lagana), to aapko har mahine wahi 30 clicks phir karne padte hain.",
                    "Power Query mein aap jo bhi step karte ho wo right side 'Applied Steps' mein recipe ki tarah save ho jata hai! Agle mahine bas folder mein nayi CSV rakh kar 'Refresh All' (Ctrl+Alt+F5) dabao — 100% safai 2 second mein apne aap ho jayegi!",
                ],
                "before_after": {
                    "title": "Manual Monthly Cleaning vs Power Query Pipeline",
                    "before_title": "Without Power Query (Manual Every Month)",
                    "before_items": [
                        "Every month copy-paste Jan/Feb files & delete blanks by hand",
                        "Changing text column with 'N/A' directly gives Error!",
                        "Slow whole-column formulas (A:A) hang workbook",
                    ],
                    "after_title": "After Power Query Applied Steps",
                    "after_items": [
                        "Append Queries stacks Jan+Feb+Mar automatically!",
                        "Replace 'N/A' -> 0 BEFORE Number Type -> 0 Errors!",
                        "1-Click Ctrl+Alt+F5 refreshes full Capstone Dashboard!",
                    ],
                },
                "screen": {
                    "kind": "excel",
                    "tab_title": "Power Query Editor — Day7_Capstone",
                    "ribbon_active_tab": "Data",
                    "ribbon_buttons": [
                        {"label": "Get Data -> Transform", "hot": True, "pin": 1},
                        {"label": "Append Queries (Rows)", "pin": 2},
                        {"label": "Merge Queries (Columns)", "pin": 3},
                    ],
                    "active_cell": "Applied Steps",
                    "formula_bar": "= Table.Distinct(#\"Trimmed Text\", {\"Order_ID\"})",
                    "sheet_tabs": ["Executive_Insights", "Dashboard", "PowerQuery_Clean"],
                    "excel_columns": ["Order_ID", "Customer (Cleaned)", "Product_ID", "Revenue ₹"],
                    "excel_rows": [
                        {"row_num": 1, "cells": [
                            {"text": "Order_ID", "header": True}, {"text": "Customer", "header": True},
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
                        "Trim & Clean Text",
                        "Replace 'N/A' -> 0",
                        "Changed Type -> Whole Num",
                        "Removed Duplicates",
                        "Merged Product Master",
                    ],
                },
                "success_check": "Applied Steps mein saare steps clean green/check status mein hon bina kisi DataFormat.Error ke.",
                "warning_tip": "Rule: Hamesha Pehle Replace Values ('N/A' -> 0), BAAD mein Data Type Number set karo!",
            },
            {
                "step_number": 2,
                "title": "Append & Merge Queries + Formula Optimization + 5 Executive Insights",
                "bullets": [
                    "Append Queries se alag mahino ke rows ek neeche ek jodo; Merge Queries se Product Master columns side mein join karo",
                    "Sheet 1 'Executive_Insights' par kam se kam 5 clear Business Insights (Finding + Impact + Action) likho",
                ],
                "detail_notes": [
                    "Data Analyst sirf Excel operator nahi hota — company aapko decision lene ke liye hire karti hai. Aakhri step mein apne Dashboard se 5 real insights likho: Jaise 'Kaunsa region top par hai?', 'Kis category mein discount se margin gir raha hai?', 'Kis month mein sales spike aayi aur kyun?'",
                ],
                "command_or_code": "Ctrl + Alt + F5  (Refresh All Power Query + Pivot Tables)",
                "screen": {
                    "kind": "excel",
                    "tab_title": "Day7_Final_Capstone.xlsx",
                    "ribbon_active_tab": "Home",
                    "active_cell": "B2",
                    "formula_bar": "Insight 1: South Electronics generates 42% revenue -> increase stock +15%",
                    "sheet_tabs": ["Executive_Insights", "Dashboard", "Pivot_Engine"],
                    "excel_columns": ["#", "Business Finding", "Exact Metric", "Recommended Action"],
                    "excel_rows": [
                        {"row_num": 1, "cells": [
                            {"text": "#", "header": True}, {"text": "Business Finding", "header": True},
                            {"text": "Metric Impact", "header": True}, {"text": "Business Action", "header": True},
                        ]},
                        {"row_num": 2, "cells": [
                            {"text": "1"}, {"text": "South Electronics leads sales", "hot": True},
                            {"text": "42% Revenue Share", "badge": "ok"}, {"text": "Add +15% inventory before Q1"},
                        ]},
                        {"row_num": 3, "cells": [
                            {"text": "2"}, {"text": "Apparel discounts hurt margin", "badge": "warn"},
                            {"text": "-11% Profit Drop", "badge": "warn"}, {"text": "Cap coupon max 15%"},
                        ]},
                    ],
                },
                "success_check": "Complete end-to-end workbook ready with Power Query + Dashboard + 5 Business Insights!",
            },
        ],
        "code_parts": [
            {
                "title": "Workbook Speed Optimization & Storytelling Formula",
                "code": "Power Query ETL -> Excel Table -> Pivot Engine -> Dashboard -> Insight = Finding + Metric + Action",
                "points": [
                    {"token": "Avoid A:A & OFFSET", "meaning": "10 lakh rows par formula mat chalao — Excel Table + Pivot use karo"},
                    {"token": "Append vs Merge", "meaning": "Append = Rows stack (Vertical); Merge = Columns join (Horizontal)"},
                ],
            }
        ],
        "submit_tip": "Final Capstone Dashboard + 5 Business Insights sheet ka screenshot upload karo aur neeche wala Final Quiz solve karo!",
    },
}
