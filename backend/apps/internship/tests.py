import base64
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase
from rest_framework.test import APIClient

from apps.internship.models import InternModule, InternProfile

# Valid 1x1 transparent PNG bytes
PNG_1X1 = base64.b64decode(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="
)


class InternshipPortalWorkflowTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.admin_profile = InternProfile.objects.get(role="admin")

    def _login(self, identifier: str, password: str) -> dict:
        res = self.client.post(
            "/api/v1/intern/auth/login/",
            {"identifier": identifier, "password": password},
            format="json",
        )
        self.assertEqual(res.status_code, 200, res.content)
        return res.json()

    def test_admin_creates_student_and_full_approval_unlock_flow(self):
        # 1. Admin logs in
        admin_auth = self._login("intern_admin", "CodexPetra@2026")
        self.assertEqual(admin_auth["redirect_to"], "/intern/admin/dashboard")
        admin_headers = {"HTTP_AUTHORIZATION": f"Bearer {admin_auth['access_token']}"}

        # 2. Admin provisions a student account
        create_res = self.client.post(
            "/api/v1/intern/admin/students/",
            {
                "username": "test_intern_1",
                "email": "intern1@codexpetra.com",
                "full_name": "Aarav Sharma",
                "password": "Password123!",
                "track": "Full-Stack Engineering",
                "batch": "Batch 2026",
            },
            format="json",
            **admin_headers,
        )
        self.assertEqual(create_res.status_code, 201, create_res.content)

        # 3. Student logs in using email
        st_auth = self._login("intern1@codexpetra.com", "Password123!")
        self.assertEqual(st_auth["redirect_to"], "/intern/dashboard")
        st_headers = {"HTTP_AUTHORIZATION": f"Bearer {st_auth['access_token']}"}

        # 4. Student cannot access admin routes
        forbidden_res = self.client.get("/api/v1/intern/admin/overview/", **st_headers)
        self.assertEqual(forbidden_res.status_code, 403)

        # 5. Curriculum: Step 1 unlocked, Step 2 locked
        curr_res = self.client.get("/api/v1/intern/student/curriculum/", **st_headers)
        self.assertEqual(curr_res.status_code, 200)
        mod = curr_res.json()["modules"][0]
        step1 = mod["chapters"][0]["steps"][0]
        step2 = mod["chapters"][0]["steps"][1]
        self.assertTrue(step1["is_unlocked"])
        self.assertFalse(step2["is_unlocked"])

        # Cannot submit locked Step 2 yet
        locked_submit = self.client.post(
            f"/api/v1/intern/student/steps/{step2['id']}/submit/",
            {
                "screenshot": SimpleUploadedFile("s2.png", PNG_1X1, content_type="image/png"),
                "description": "Trying early",
            },
            **st_headers,
        )
        self.assertEqual(locked_submit.status_code, 403)

        # 6. Student submits Step 1 screenshot
        sub_res = self.client.post(
            f"/api/v1/intern/student/steps/{step1['id']}/submit/",
            {
                "screenshot": SimpleUploadedFile("step1.png", PNG_1X1, content_type="image/png"),
                "description": "Configured .venv and verified Django version.",
            },
            **st_headers,
        )
        self.assertEqual(sub_res.status_code, 201, sub_res.content)
        sub_id = sub_res.json()["id"]

        # Verify media serves back securely
        media_url = sub_res.json()["screenshot_url"].replace("/api/intern/proxy/", "/api/v1/intern/") + "/"
        media_res = self.client.get(media_url, **st_headers)
        self.assertEqual(media_res.status_code, 200)
        self.assertEqual(media_res.content, PNG_1X1)

        # 7. Admin rejects with feedback
        rej_res = self.client.post(
            f"/api/v1/intern/admin/submissions/step/{sub_id}/review/",
            {"action": "reject", "admin_feedback": "Please show pip freeze output clearly."},
            format="json",
            **admin_headers,
        )
        self.assertEqual(rej_res.status_code, 200)

        # Student resubmits Step 1
        resub = self.client.post(
            f"/api/v1/intern/student/steps/{step1['id']}/submit/",
            {
                "screenshot": SimpleUploadedFile("step1_v2.png", PNG_1X1, content_type="image/png"),
                "description": "Updated screenshot with pip freeze visible.",
            },
            **st_headers,
        )
        self.assertEqual(resub.status_code, 201)
        resub_id = resub.json()["id"]

        # 8. Admin approves resubmission -> Step 2 unlocks and points awarded
        app_res = self.client.post(
            f"/api/v1/intern/admin/submissions/step/{resub_id}/review/",
            {"action": "approve", "admin_feedback": "Great work!", "points_awarded": 25},
            format="json",
            **admin_headers,
        )
        self.assertEqual(app_res.status_code, 200)

        curr_after = self.client.get("/api/v1/intern/student/curriculum/", **st_headers).json()
        self.assertTrue(curr_after["modules"][0]["chapters"][0]["steps"][0]["is_completed"])
        self.assertTrue(curr_after["modules"][0]["chapters"][0]["steps"][1]["is_unlocked"])

        # 9. Leaderboard & points check
        lb = self.client.get("/api/v1/intern/leaderboard/?period=weekly", **st_headers).json()
        self.assertEqual(lb["leaderboard"][0]["points"], 25)
        self.assertEqual(lb["leaderboard"][0]["rank"], 1)

        # 10. Manual points deduction by admin
        deduct = self.client.post(
            "/api/v1/intern/admin/points/",
            {
                "intern_id": create_res.json()["id"],
                "amount": -5,
                "reason": "Late submission adjustment",
            },
            format="json",
            **admin_headers,
        )
        self.assertEqual(deduct.status_code, 201)
        self.assertEqual(deduct.json()["new_total_points"], 20)

    def test_admin_subject_visibility_and_sequence_control(self):
        admin_auth = self._login("intern_admin", "CodexPetra@2026")
        admin_headers = {"HTTP_AUTHORIZATION": f"Bearer {admin_auth['access_token']}"}

        self.client.post(
            "/api/v1/intern/admin/students/",
            {
                "username": "ds_intern_1",
                "email": "ds1@codexpetra.com",
                "full_name": "Riya Verma",
                "password": "Password123!",
            },
            format="json",
            **admin_headers,
        )
        st_auth = self._login("ds_intern_1", "Password123!")
        st_headers = {"HTTP_AUTHORIZATION": f"Bearer {st_auth['access_token']}"}

        mods_res = self.client.get("/api/v1/intern/admin/modules/", **admin_headers)
        self.assertEqual(mods_res.status_code, 200)
        modules = mods_res.json()["modules"]
        self.assertGreaterEqual(len(modules), 16)

        # Hide first subject and swap order of 2nd and 3rd
        first_id = modules[0]["id"]
        second_id = modules[1]["id"]
        third_id = modules[2]["id"]

        hide_res = self.client.patch(
            f"/api/v1/intern/admin/modules/{first_id}/",
            {"is_published": False},
            format="json",
            **admin_headers,
        )
        self.assertEqual(hide_res.status_code, 200)

        reordered_ids = [third_id, second_id] + [
            m["id"] for m in modules if m["id"] not in (first_id, second_id, third_id)
        ] + [first_id]
        reorder_res = self.client.post(
            "/api/v1/intern/admin/modules/reorder/",
            {"ordered_ids": reordered_ids},
            format="json",
            **admin_headers,
        )
        self.assertEqual(reorder_res.status_code, 200)

        student_curr = self.client.get("/api/v1/intern/student/curriculum/", **st_headers).json()["modules"]
        visible_ids = [m["id"] for m in student_curr]
        self.assertNotIn(first_id, visible_ids)
        self.assertEqual(visible_ids[0], third_id)
        self.assertEqual(visible_ids[1], second_id)

    def test_numpy_module_01_content_assessment_and_media_upload(self):
        admin_auth = self._login("intern_admin", "CodexPetra@2026")
        admin_headers = {"HTTP_AUTHORIZATION": f"Bearer {admin_auth['access_token']}"}

        # Admin uploads a lesson screenshot
        up_res = self.client.post(
            "/api/v1/intern/admin/media/upload/",
            {"file": SimpleUploadedFile("colab.png", PNG_1X1, content_type="image/png")},
            **admin_headers,
        )
        self.assertEqual(up_res.status_code, 201, up_res.content)
        self.assertIn("/api/intern/proxy/media/", up_res.json()["url"])

        # Create student & verify NumPy Module 01 has 6 steps + 10 MCQs + 5 coding challenges
        self.client.post(
            "/api/v1/intern/admin/students/",
            {
                "username": "np_intern_1",
                "email": "np1@codexpetra.com",
                "full_name": "Karan Mehta",
                "password": "Password123!",
            },
            format="json",
            **admin_headers,
        )
        st_auth = self._login("np_intern_1", "Password123!")
        st_headers = {"HTTP_AUTHORIZATION": f"Bearer {st_auth['access_token']}"}

        curr = self.client.get("/api/v1/intern/student/curriculum/", **st_headers).json()["modules"]
        numpy_mod = next(m for m in curr if m["slug"] == "subject-03-numpy")
        mod01 = next(c for c in numpy_mod["chapters"] if c["slug"] == "module-01-introduction-to-numpy")
        self.assertEqual(len(mod01["steps"]), 6)
        self.assertTrue(all(st["is_unlocked"] for st in mod01["steps"]))
        self.assertEqual(len(mod01["assessment_data"]["mcqs"]), 10)
        self.assertEqual(len(mod01["assessment_data"]["coding_challenges"]), 5)
        self.assertIn("visual_diagram", mod01["steps"][0]["lesson_data"])

        # Save assessment score & coding challenge pass
        save_res = self.client.post(
            f"/api/v1/intern/student/chapters/{mod01['id']}/assessment/",
            {
                "quiz_answers": {"0": 1, "1": 1, "2": 1},
                "passed_challenges": ["np-m1-c1", "np-m1-c2"],
            },
            format="json",
            **st_headers,
        )
        self.assertEqual(save_res.status_code, 200)
        self.assertEqual(save_res.json()["quiz_score"], 3)
        self.assertEqual(save_res.json()["quiz_total"], 10)
        self.assertEqual(len(save_res.json()["passed_challenges"]), 2)

    def test_existing_gate_health_endpoint_intact(self):
        res = self.client.get("/api/v1/health/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()["status"], "healthy")


class ProjectDailyTaskWorkflowTests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def _login(self, identifier: str, password: str) -> dict:
        res = self.client.post(
            "/api/v1/intern/auth/login/",
            {"identifier": identifier, "password": password},
            format="json",
        )
        self.assertEqual(res.status_code, 200, res.content)
        return res.json()

    def test_15_day_project_strict_locking_multi_intern_and_multi_project(self):
        admin_auth = self._login("intern_admin", "CodexPetra@2026")
        admin_headers = {"HTTP_AUTHORIZATION": f"Bearer {admin_auth['access_token']}"}

        # Create Intern A and Intern B
        s1_res = self.client.post(
            "/api/v1/intern/admin/students/",
            {
                "username": "proj_intern_a",
                "email": "proja@codexpetra.com",
                "full_name": "Intern Alpha",
                "password": "Password123!",
            },
            format="json",
            **admin_headers,
        )
        self.assertEqual(s1_res.status_code, 201)
        intern_a_id = s1_res.json()["id"]

        s2_res = self.client.post(
            "/api/v1/intern/admin/students/",
            {
                "username": "proj_intern_b",
                "email": "projb@codexpetra.com",
                "full_name": "Intern Beta",
                "password": "Password123!",
            },
            format="json",
            **admin_headers,
        )
        self.assertEqual(s2_res.status_code, 201)
        intern_b_id = s2_res.json()["id"]

        # 1. Admin creates a 15-day project with initial Day 01..15 tasks
        daily_tasks_payload = [
            {
                "day_number": i,
                "title": f"Day {i:02d} Deliverable Task",
                "instructions": f"Secret detailed instructions for Day {i:02d}.",
                "expected_deliverables": f"Report and screenshots for Day {i:02d}.",
                "reference_links": [{"label": "Docs", "url": f"https://example.com/day-{i}"}],
                "points_reward": 30,
                "checklist_items": [
                    {"title": f"Complete step A for Day {i:02d}", "is_required": True},
                    {"title": f"Verify output for Day {i:02d}", "is_required": False},
                ],
            }
            for i in range(1, 16)
        ]

        proj_res = self.client.post(
            "/api/v1/intern/admin/projects/",
            {
                "name": "GATE Portal Content Development",
                "description": "15-day structured technical content project.",
                "objectives": "Audit, structure, and verify portal modules.",
                "start_date": "2026-06-01",
                "duration_days": 15,
                "daily_tasks": daily_tasks_payload,
                "assigned_intern_ids": [intern_a_id, intern_b_id],
            },
            format="json",
            **admin_headers,
        )
        self.assertEqual(proj_res.status_code, 201, proj_res.content)
        project_id = proj_res.json()["project"]["id"]
        tasks = proj_res.json()["project"]["daily_tasks"]
        self.assertEqual(len(tasks), 15)
        day1_id = tasks[0]["id"]
        day2_id = tasks[1]["id"]
        day15_id = tasks[14]["id"]

        # Intern A logs in
        a_auth = self._login("proj_intern_a", "Password123!")
        a_headers = {"HTTP_AUTHORIZATION": f"Bearer {a_auth['access_token']}"}

        # 2 & 3. Intern A sees ONLY Day 01 unlocked, Days 02-15 locked
        a_projects = self.client.get("/api/v1/intern/student/projects/", **a_headers).json()["projects"]
        self.assertEqual(len(a_projects), 1)
        a_asn_id = a_projects[0]["assignment_id"]
        self.assertEqual(a_projects[0]["total_days"], 15)
        self.assertEqual(a_projects[0]["locked_days"], 14)
        self.assertEqual(a_projects[0]["current_day"]["day_number"], 1)

        detail = self.client.get(f"/api/v1/intern/student/projects/{a_asn_id}/", **a_headers).json()
        self.assertEqual(len(detail["timeline"]), 15)
        self.assertTrue(detail["timeline"][0]["is_unlocked"])
        self.assertTrue(all(not row["is_unlocked"] for row in detail["timeline"][1:]))
        # Locked timeline rows must NOT contain secret instructions
        self.assertNotIn("instructions", detail["timeline"][1])
        self.assertEqual(detail["active_task"]["task_id"], day1_id)

        # 4 & 9. Locked tasks are blocked across all endpoints (403)
        self.assertEqual(
            self.client.get(
                f"/api/v1/intern/student/projects/{a_asn_id}/?task_id={day2_id}", **a_headers
            ).status_code,
            403,
        )
        self.assertEqual(
            self.client.get(
                f"/api/v1/intern/student/projects/{a_asn_id}/tasks/{day15_id}/", **a_headers
            ).status_code,
            403,
        )
        self.assertEqual(
            self.client.post(
                f"/api/v1/intern/student/projects/{a_asn_id}/tasks/{day2_id}/submit/",
                {
                    "work_summary": "Trying to bypass lock",
                    "screenshots": [SimpleUploadedFile("d2.png", PNG_1X1, content_type="image/png")],
                },
                **a_headers,
            ).status_code,
            403,
        )

        # Checklist toggle on Day 01 works
        req_checklist_id = detail["active_task"]["checklist_items"][0]["id"]
        chk_res = self.client.patch(
            f"/api/v1/intern/student/projects/{a_asn_id}/tasks/{day1_id}/checklist/",
            {"completed_checklist_ids": [req_checklist_id]},
            format="json",
            **a_headers,
        )
        self.assertEqual(chk_res.status_code, 200)
        self.assertEqual(chk_res.json()["status"], "in_progress")

        # 5. Intern A uploads multiple screenshots and submits Day 01
        sub_res = self.client.post(
            f"/api/v1/intern/student/projects/{a_asn_id}/tasks/{day1_id}/submit/",
            {
                "work_summary": "Completed full content audit and documented findings.",
                "reference_urls": '["https://github.com/codexpetra/audit-pr"]',
                "completed_checklist_ids": f'["{req_checklist_id}"]',
                "screenshots": [
                    SimpleUploadedFile("proof1.png", PNG_1X1, content_type="image/png"),
                    SimpleUploadedFile("proof2.png", PNG_1X1, content_type="image/png"),
                ],
            },
            **a_headers,
        )
        self.assertEqual(sub_res.status_code, 201, sub_res.content)
        sub_data = sub_res.json()["submission"]
        self.assertEqual(len(sub_data["attachments"]), 2)
        sub_id = sub_data["id"]

        # Duplicate submission while submitted is blocked
        dup_res = self.client.post(
            f"/api/v1/intern/student/projects/{a_asn_id}/tasks/{day1_id}/submit/",
            {
                "work_summary": "Duplicate",
                "screenshots": [SimpleUploadedFile("dup.png", PNG_1X1, content_type="image/png")],
            },
            **a_headers,
        )
        self.assertEqual(dup_res.status_code, 400)

        # Cannot unlock Day 02 before approving Day 01 (unless force=True)
        premature_unlock = self.client.post(
            f"/api/v1/intern/admin/projects/assignments/{a_asn_id}/unlock-next/",
            {},
            format="json",
            **admin_headers,
        )
        self.assertEqual(premature_unlock.status_code, 400)

        # 6. Admin reviews and approves Day 01
        app_res = self.client.post(
            f"/api/v1/intern/admin/projects/submissions/{sub_id}/review/",
            {"action": "approve", "admin_feedback": "Well structured audit.", "points_awarded": 40},
            format="json",
            **admin_headers,
        )
        self.assertEqual(app_res.status_code, 200)
        self.assertEqual(app_res.json()["submission"]["status"], "approved")
        self.assertFalse(app_res.json()["submission"]["next_day"]["is_unlocked"])

        # 7. Verify Day 02 STILL LOCKED immediately after approval
        self.assertEqual(
            self.client.get(
                f"/api/v1/intern/student/projects/{a_asn_id}/tasks/{day2_id}/", **a_headers
            ).status_code,
            403,
        )

        # Verify points were credited
        me_a = self.client.get("/api/v1/intern/auth/me/", **a_headers).json()
        self.assertEqual(me_a["total_points"], 40)

        # 8. Admin explicitly unlocks Day 02
        unlock_res = self.client.post(
            f"/api/v1/intern/admin/projects/assignments/{a_asn_id}/unlock-next/",
            {},
            format="json",
            **admin_headers,
        )
        self.assertEqual(unlock_res.status_code, 200)
        self.assertEqual(unlock_res.json()["unlocked_task"]["day_number"], 2)

        day2_get = self.client.get(
            f"/api/v1/intern/student/projects/{a_asn_id}/tasks/{day2_id}/", **a_headers
        )
        self.assertEqual(day2_get.status_code, 200)
        self.assertEqual(day2_get.json()["task"]["day_number"], 2)

        # 10. Multi-intern independence: Intern B still only has Day 01 unlocked
        b_auth = self._login("proj_intern_b", "Password123!")
        b_headers = {"HTTP_AUTHORIZATION": f"Bearer {b_auth['access_token']}"}
        b_projects = self.client.get("/api/v1/intern/student/projects/", **b_headers).json()["projects"]
        b_asn_id = b_projects[0]["assignment_id"]
        b_detail = self.client.get(f"/api/v1/intern/student/projects/{b_asn_id}/", **b_headers).json()
        self.assertEqual(b_detail["project"]["locked_days"], 14)
        self.assertEqual(
            self.client.get(
                f"/api/v1/intern/student/projects/{b_asn_id}/tasks/{day2_id}/", **b_headers
            ).status_code,
            403,
        )

        # 11. Multi-project independence: second project assigned to Intern A works independently
        proj2_res = self.client.post(
            "/api/v1/intern/admin/projects/",
            {
                "name": "ML Feature Pipeline",
                "description": "Second concurrent project",
                "duration_days": 5,
                "daily_tasks": [
                    {"day_number": 1, "title": "Ingest raw CSV", "instructions": "Load dataset"},
                    {"day_number": 2, "title": "Clean missing values", "instructions": "Impute nulls"},
                ],
                "assigned_intern_ids": [intern_a_id],
            },
            format="json",
            **admin_headers,
        )
        self.assertEqual(proj2_res.status_code, 201)
        a_all_projects = self.client.get("/api/v1/intern/student/projects/", **a_headers).json()["projects"]
        self.assertEqual(len(a_all_projects), 2)
        ml_proj = next(p for p in a_all_projects if p["project_name"] == "ML Feature Pipeline")
        self.assertEqual(ml_proj["total_days"], 2)
        self.assertEqual(ml_proj["completed_days"], 0)
        self.assertEqual(ml_proj["current_day"]["day_number"], 1)

        # Request changes + resubmit flow on Day 02 of Project 1
        d2_sub = self.client.post(
            f"/api/v1/intern/student/projects/{a_asn_id}/tasks/{day2_id}/submit/",
            {
                "work_summary": "Initial Day 02 draft",
                "completed_checklist_ids": f'["{tasks[1]["checklist_items"][0]["id"]}"]',
                "screenshots": [SimpleUploadedFile("d2a.png", PNG_1X1, content_type="image/png")],
            },
            **a_headers,
        )
        self.assertEqual(d2_sub.status_code, 201)
        d2_sub_id = d2_sub.json()["submission"]["id"]

        rc_res = self.client.post(
            f"/api/v1/intern/admin/projects/submissions/{d2_sub_id}/review/",
            {"action": "request_changes", "admin_feedback": "Include full syllabus mapping table."},
            format="json",
            **admin_headers,
        )
        self.assertEqual(rc_res.status_code, 200)
        self.assertEqual(rc_res.json()["submission"]["status"], "changes_requested")

        # Intern A can resubmit after changes requested
        d2_resub = self.client.post(
            f"/api/v1/intern/student/projects/{a_asn_id}/tasks/{day2_id}/submit/",
            {
                "work_summary": "Updated Day 02 with full syllabus mapping table.",
                "completed_checklist_ids": f'["{tasks[1]["checklist_items"][0]["id"]}"]',
                "screenshots": [SimpleUploadedFile("d2b.png", PNG_1X1, content_type="image/png")],
            },
            **a_headers,
        )
        self.assertEqual(d2_resub.status_code, 201)

        # Check project_id still accessible cleanly for admin reorder/task edits
        reorder_res = self.client.post(
            f"/api/v1/intern/admin/projects/{project_id}/tasks/reorder/",
            {"ordered_task_ids": [t["id"] for t in tasks]},
            format="json",
            **admin_headers,
        )
        self.assertEqual(reorder_res.status_code, 200)

    def test_bulk_schedule_paste_upcoming_days_and_session_lock(self):
        admin_auth = self._login("intern_admin", "CodexPetra@2026")
        admin_headers = {"HTTP_AUTHORIZATION": f"Bearer {admin_auth['access_token']}"}

        st_res = self.client.post(
            "/api/v1/intern/admin/students/",
            {
                "username": "bulk_intern_1",
                "email": "bulk1@codexpetra.com",
                "full_name": "Bulk Track Intern",
                "password": "Password123!",
            },
            format="json",
            **admin_headers,
        )
        self.assertEqual(st_res.status_code, 201)
        intern_id = st_res.json()["id"]

        raw_schedule = "\n".join(
            [
                "Day\tAssigned task\tExpected output",
                "01\tPortal audit + content structure\tExisting content audit",
                "02\tCSE syllabus\tAll subjects, topics, subtopics",
                "03\tEngineering Mathematics\tTopic-wise learning content",
                "04\tDiscrete Mathematics\tComplete topic-wise content",
                "05\tFinal QA + missing content\tComplete audit and corrections",
            ]
        )

        create_res = self.client.post(
            "/api/v1/intern/admin/projects/",
            {
                "name": "Content QA Track",
                "raw_schedule": raw_schedule,
                "assigned_intern_ids": [intern_id],
            },
            format="json",
            **admin_headers,
        )
        self.assertEqual(create_res.status_code, 201, create_res.content)
        proj = create_res.json()["project"]
        self.assertEqual(len(proj["daily_tasks"]), 5)
        self.assertEqual(proj["duration_days"], 5)
        self.assertEqual(proj["daily_tasks"][1]["expected_deliverables"], "All subjects, topics, subtopics")

        # Bulk replace with 15 days via /tasks/bulk/
        lines_15 = ["Day\tAssigned task\tExpected output"] + [
            f"{i:02d}\tTask Day {i:02d}\tDeliverable {i:02d}" for i in range(1, 16)
        ]
        bulk_res = self.client.post(
            f"/api/v1/intern/admin/projects/{proj['id']}/tasks/bulk/",
            {
                "raw_schedule": "\n".join(lines_15),
                "replace_existing": True,
                "update_duration": True,
            },
            format="json",
            **admin_headers,
        )
        self.assertEqual(bulk_res.status_code, 201, bulk_res.content)
        self.assertEqual(bulk_res.json()["duration_days"], 15)
        tasks_15 = bulk_res.json()["daily_tasks"]
        self.assertEqual(len(tasks_15), 15)

        # Student sees today's task (Day 01) + upcoming locked days on dashboard list
        st_auth = self._login("bulk_intern_1", "Password123!")
        st_headers = {"HTTP_AUTHORIZATION": f"Bearer {st_auth['access_token']}"}
        list_res = self.client.get("/api/v1/intern/student/projects/", **st_headers).json()["projects"]
        self.assertEqual(len(list_res), 1)
        asn_id = list_res[0]["assignment_id"]
        self.assertEqual(list_res[0]["current_day"]["day_number"], 1)
        self.assertEqual(len(list_res[0]["upcoming_days"]), 14)
        self.assertEqual(list_res[0]["upcoming_days"][0]["title"], "Task Day 02")
        self.assertNotIn("instructions", list_res[0]["upcoming_days"][0])

        # Admin unlocks Day 02 and Day 03, then explicitly session-locks Day 03 & coming days
        day2_id = tasks_15[1]["id"]
        day3_id = tasks_15[2]["id"]
        self.assertEqual(
            self.client.post(
                f"/api/v1/intern/admin/projects/assignments/{asn_id}/tasks/{day2_id}/unlock/",
                **admin_headers,
            ).status_code,
            200,
        )
        self.assertEqual(
            self.client.post(
                f"/api/v1/intern/admin/projects/assignments/{asn_id}/tasks/{day3_id}/unlock/",
                **admin_headers,
            ).status_code,
            200,
        )
        self.assertEqual(
            self.client.get(
                f"/api/v1/intern/student/projects/{asn_id}/tasks/{day3_id}/", **st_headers
            ).status_code,
            200,
        )

        # Session-lock Day 03 individually
        lock_res = self.client.post(
            f"/api/v1/intern/admin/projects/assignments/{asn_id}/tasks/{day3_id}/lock/",
            **admin_headers,
        )
        self.assertEqual(lock_res.status_code, 200)
        self.assertFalse(lock_res.json()["is_unlocked"])
        self.assertEqual(
            self.client.get(
                f"/api/v1/intern/student/projects/{asn_id}/tasks/{day3_id}/", **st_headers
            ).status_code,
            403,
        )

        # Lock all coming days after Day 01
        lock_future_res = self.client.post(
            f"/api/v1/intern/admin/projects/assignments/{asn_id}/lock-future/",
            {"keep_until_day": 1},
            format="json",
            **admin_headers,
        )
        self.assertEqual(lock_future_res.status_code, 200)
        self.assertEqual(
            self.client.get(
                f"/api/v1/intern/student/projects/{asn_id}/tasks/{day2_id}/", **st_headers
            ).status_code,
            403,
        )


class LmsEcosystemEndToEndTests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def _login(self, identifier: str, password: str) -> dict:
        res = self.client.post(
            "/api/v1/intern/auth/login/",
            {"identifier": identifier, "password": password},
            format="json",
        )
        self.assertEqual(res.status_code, 200, res.content)
        return res.json()

    def test_complete_lms_stack_learning_problems_planner_and_reviews(self):
        admin_auth = self._login("intern_admin", "CodexPetra@2026")
        admin_headers = {"HTTP_AUTHORIZATION": f"Bearer {admin_auth['access_token']}"}

        # Create 2 students
        s1 = self.client.post(
            "/api/v1/intern/admin/students/",
            {
                "username": "lms_rahul",
                "email": "rahul@codexpetra.com",
                "full_name": "Rahul Verma",
                "password": "Password123!",
                "batch": "Batch Alpha",
            },
            format="json",
            **admin_headers,
        ).json()
        s2 = self.client.post(
            "/api/v1/intern/admin/students/",
            {
                "username": "lms_priya",
                "email": "priya@codexpetra.com",
                "full_name": "Priya Nair",
                "password": "Password123!",
                "batch": "Batch Alpha",
            },
            format="json",
            **admin_headers,
        ).json()

        # 1. Create Technology Stack + Categories
        st_res = self.client.post(
            "/api/v1/intern/admin/stacks/",
            {
                "name": "Python Development",
                "description": "Backend engineering with Python, Flask, and SQL.",
                "categories": ["Python Fundamentals", "Flask Development"],
            },
            format="json",
            **admin_headers,
        )
        self.assertEqual(st_res.status_code, 201, st_res.content)
        stack_id = st_res.json()["stack"]["id"]
        cat_id = st_res.json()["stack"]["categories"][1]["id"]

        # 2. Link an existing InternModule Practice Module into Learning Library
        practice_mod = InternModule.objects.first()
        lm_res = self.client.post(
            "/api/v1/intern/admin/learning-modules/",
            {
                "stack": stack_id,
                "category": cat_id,
                "title": "Flask Routing & Blueprints",
                "description": "URL mapping and dynamic route parameters.",
                "difficulty_level": "intermediate",
                "estimated_minutes": 60,
                "linked_practice_module": str(practice_mod.id) if practice_mod else None,
            },
            format="json",
            **admin_headers,
        )
        self.assertEqual(lm_res.status_code, 201, lm_res.content)
        lm_id = lm_res.json()["module"]["id"]

        # 3. Create Coding Problem + Problem Set
        prob_res = self.client.post(
            "/api/v1/intern/admin/coding-problems/",
            {
                "stack": stack_id,
                "language": "Python",
                "topic": "Strings",
                "title": "Reverse a String",
                "problem_statement": "Given string s, output s reversed.",
                "difficulty_level": "easy",
                "skill_level": "beginner",
                "points_reward": 15,
            },
            format="json",
            **admin_headers,
        )
        self.assertEqual(prob_res.status_code, 201, prob_res.content)
        prob_id = prob_res.json()["problem"]["id"]

        # 4. Create Project Template & Duplicate it
        proj_res = self.client.post(
            "/api/v1/intern/admin/projects/",
            {
                "stack": stack_id,
                "name": "Flask Student Management System",
                "difficulty_level": "intermediate",
                "description": "Manage student records with CRUD & Auth.",
                "duration_days": 10,
                "daily_tasks": [
                    {"day_number": 1, "title": "Environment & App Setup", "instructions": "Init Flask app"},
                    {"day_number": 2, "title": "Routing & Templates", "instructions": "Add routes"},
                ],
                "assigned_intern_ids": [s1["id"]],
            },
            format="json",
            **admin_headers,
        )
        self.assertEqual(proj_res.status_code, 201, proj_res.content)
        proj_id = proj_res.json()["project"]["id"]
        dup_res = self.client.post(
            f"/api/v1/intern/admin/projects/{proj_id}/duplicate/",
            {},
            format="json",
            **admin_headers,
        )
        self.assertEqual(dup_res.status_code, 201)

        # 5. Admin sets Stack, Skill, 20-Day Calendar & Day 01 schedule for Rahul
        from django.utils import timezone

        today_iso = timezone.localdate().isoformat()
        stack_set_res = self.client.patch(
            f"/api/v1/intern/admin/students/{s1['id']}/stack/",
            {
                "stack": stack_id,
                "skill_level": "intermediate",
                "start_date": today_iso,
                "duration_days": 20,
                "scaffold_days": True,
            },
            format="json",
            **admin_headers,
        )
        self.assertEqual(stack_set_res.status_code, 200)

        ws_res = self.client.get(
            f"/api/v1/intern/admin/students/{s1['id']}/workspace/", **admin_headers
        ).json()
        asn_id = ws_res["project_assignments"][0]["assignment_id"]
        task1_id = proj_res.json()["project"]["daily_tasks"][0]["id"]

        day_set_res = self.client.put(
            f"/api/v1/intern/admin/students/{s1['id']}/schedule/1/",
            {
                "title": "Flask Routing & Environment",
                "learning_module_ids": [lm_id],
                "coding_problem_ids": [prob_id],
                "project_assignment_id": asn_id,
                "project_task_id": task1_id,
                "linkedin_required": True,
                "screenshot_required": True,
            },
            format="json",
            **admin_headers,
        )
        self.assertEqual(day_set_res.status_code, 200, day_set_res.content)

        # Copy schedule to Priya independently
        copy_res = self.client.post(
            f"/api/v1/intern/admin/students/{s1['id']}/schedule/copy/",
            {"target_intern_ids": [s2["id"]]},
            format="json",
            **admin_headers,
        )
        self.assertEqual(copy_res.status_code, 200)

        # 6. Student Rahul logs in and accesses Today's Tasks
        r_auth = self._login("lms_rahul", "Password123!")
        r_headers = {"HTTP_AUTHORIZATION": f"Bearer {r_auth['access_token']}"}

        today_res = self.client.get("/api/v1/intern/student/today/", **r_headers)
        self.assertEqual(today_res.status_code, 200)
        self.assertEqual(today_res.json()["viewing_day"], 1)
        self.assertEqual(len(today_res.json()["schedule"]["learning_modules"]), 1)
        self.assertEqual(len(today_res.json()["schedule"]["coding_problems"]), 1)
        prob_prog_id = today_res.json()["schedule"]["coding_problems"][0]["progress_id"]

        # Future day blocked via ?day=2 while student is on Day 01
        self.assertEqual(
            self.client.get("/api/v1/intern/student/today/?day=2", **r_headers).status_code,
            403,
        )
        upcoming_res = self.client.get("/api/v1/intern/student/upcoming/", **r_headers)
        self.assertEqual(upcoming_res.status_code, 200)
        self.assertEqual(len(upcoming_res.json()["upcoming_days"]), 19)

        # Opening a Learning Module does NOT auto-complete it
        self.assertEqual(
            self.client.post(
                f"/api/v1/intern/student/my-learning/{lm_id}/open/", **r_headers
            ).json()["progress"]["learning_completed"],
            False,
        )

        # Mark Coding Problem as Solved (student CANNOT set is_admin_verified)
        toggle_res = self.client.post(
            f"/api/v1/intern/student/coding-problems/{prob_prog_id}/toggle-solved/",
            {"is_self_solved": True, "is_admin_verified": True, "solution_notes": "Used slicing."},
            format="json",
            **r_headers,
        )
        self.assertEqual(toggle_res.status_code, 200)
        self.assertTrue(toggle_res.json()["problem_progress"]["is_self_solved"])
        self.assertFalse(toggle_res.json()["problem_progress"]["is_admin_verified"])

        # Submit LinkedIn Activity
        li_res = self.client.post(
            "/api/v1/intern/student/linkedin/",
            {
                "day_number": 1,
                "learning_summary": "Learned Flask routing and blueprints.",
                "post_url": "https://www.linkedin.com/posts/rahul-flask-day1",
            },
            format="json",
            **r_headers,
        )
        self.assertEqual(li_res.status_code, 201)
        li_id = li_res.json()["submission"]["id"]

        # Upload Daily Work Screenshot Submission
        daily_res = self.client.post(
            "/api/v1/intern/student/daily-submissions/",
            {
                "day_number": 1,
                "learning_summary": "Completed Flask Routing + Reverse a String.",
                "problems_solved_count": 1,
                "problems_assigned_count": 1,
                "project_work_summary": "Initialized project app.",
                "linkedin_url": "https://www.linkedin.com/posts/rahul-flask-day1",
                "screenshot": SimpleUploadedFile("day1.png", PNG_1X1, content_type="image/png"),
            },
            **r_headers,
        )
        self.assertEqual(daily_res.status_code, 201, daily_res.content)
        daily_sub_id = daily_res.json()["submission"]["id"]

        # Duplicate Day 01 submission blocked while pending
        dup_daily = self.client.post(
            "/api/v1/intern/student/daily-submissions/",
            {
                "day_number": 1,
                "learning_summary": "Duplicate",
                "screenshot": SimpleUploadedFile("dup.png", PNG_1X1, content_type="image/png"),
            },
            **r_headers,
        )
        self.assertEqual(dup_daily.status_code, 400)

        # 7. Admin verifies coding problem, approves LinkedIn & approves Daily Screenshot
        self.assertEqual(
            self.client.post(
                f"/api/v1/intern/admin/coding-problems/progress/{prob_prog_id}/verify/",
                {"is_admin_verified": True, "points_awarded": 15},
                format="json",
                **admin_headers,
            ).status_code,
            200,
        )
        self.assertEqual(
            self.client.post(
                f"/api/v1/intern/admin/linkedin-submissions/{li_id}/review/",
                {"action": "approve", "points_awarded": 15, "admin_feedback": "Great post!"},
                format="json",
                **admin_headers,
            ).status_code,
            200,
        )
        self.assertEqual(
            self.client.post(
                f"/api/v1/intern/admin/daily-submissions/{daily_sub_id}/review/",
                {"action": "approve", "points_awarded": 20, "admin_feedback": "Clean daily evidence."},
                format="json",
                **admin_headers,
            ).status_code,
            200,
        )

        # Total points = 15 + 15 + 20 = 50
        self.assertEqual(
            self.client.get("/api/v1/intern/auth/me/", **r_headers).json()["total_points"],
            50,
        )

        # Admin LMS Overview & Reports work cleanly
        ov = self.client.get("/api/v1/intern/admin/lms/overview/", **admin_headers)
        self.assertEqual(ov.status_code, 200)
        self.assertEqual(ov.json()["metrics"]["total_stacks"], 1)
        rep = self.client.get("/api/v1/intern/admin/performance-reports/", **admin_headers)
        self.assertEqual(rep.status_code, 200)
        self.assertGreaterEqual(len(rep.json()["reports"]), 2)

        # Admin sandbox intern preview & student impersonation guard
        self.assertEqual(
            self.client.post("/api/v1/intern/admin/impersonate-intern/", {}, format="json", **r_headers).status_code,
            403,
        )
        imp_res = self.client.post(
            "/api/v1/intern/admin/impersonate-intern/",
            {},
            format="json",
            **admin_headers,
        )
        self.assertEqual(imp_res.status_code, 200, imp_res.content)
        self.assertEqual(imp_res.json()["user"]["role"], "student")
        sandbox_headers = {"HTTP_AUTHORIZATION": f"Bearer {imp_res.json()['access_token']}"}
        self.assertEqual(
            self.client.get("/api/v1/intern/student/lms/dashboard/", **sandbox_headers).status_code,
            200,
        )

        # Admin can edit and unassign previously assigned coding problems, learning modules, and projects
        patch_prob = self.client.patch(
            f"/api/v1/intern/admin/coding-problems/progress/{prob_prog_id}/",
            {"day_number": 4},
            format="json",
            **admin_headers,
        )
        self.assertEqual(patch_prob.status_code, 200, patch_prob.content)
        self.assertEqual(patch_prob.json()["problem_progress"]["day_number"], 4)

        del_prob = self.client.delete(
            f"/api/v1/intern/admin/coding-problems/progress/{prob_prog_id}/",
            **admin_headers,
        )
        self.assertEqual(del_prob.status_code, 200)

        replace_learn = self.client.post(
            f"/api/v1/intern/admin/students/{s1['id']}/assign-learning/",
            {"learning_module_ids": [], "replace_all": True},
            format="json",
            **admin_headers,
        )
        self.assertEqual(replace_learn.status_code, 200, replace_learn.content)
        ws_after_learn = self.client.get(
            f"/api/v1/intern/admin/students/{s1['id']}/workspace/", **admin_headers
        ).json()
        self.assertEqual(len(ws_after_learn["learning_assignments"]), 0)

        patch_proj = self.client.patch(
            f"/api/v1/intern/admin/projects/assignments/{asn_id}/progress/",
            {"status": "paused", "due_date": today_iso},
            format="json",
            **admin_headers,
        )
        self.assertEqual(patch_proj.status_code, 200, patch_proj.content)
        self.assertEqual(patch_proj.json()["assignment"]["status"], "paused")

        del_proj = self.client.delete(
            f"/api/v1/intern/admin/projects/assignments/{asn_id}/progress/",
            **admin_headers,
        )
        self.assertEqual(del_proj.status_code, 200)
        ws_after_proj = self.client.get(
            f"/api/v1/intern/admin/students/{s1['id']}/workspace/", **admin_headers
        ).json()
        self.assertEqual(len(ws_after_proj["project_assignments"]), 0)

    def test_syllabus_connected_to_daily_learning_with_daywise_timing(self):
        from django.utils import timezone

        admin_auth = self._login("intern_admin", "CodexPetra@2026")
        admin_headers = {"HTTP_AUTHORIZATION": f"Bearer {admin_auth['access_token']}"}

        st_res = self.client.post(
            "/api/v1/intern/admin/students/",
            {
                "username": "syl_timing_intern",
                "email": "syltiming@codexpetra.com",
                "full_name": "Meera Nair",
                "password": "Password123!",
            },
            format="json",
            **admin_headers,
        )
        self.assertEqual(st_res.status_code, 201, st_res.content)
        sid = st_res.json()["id"]

        prac_idx = self.client.get(
            "/api/v1/intern/admin/practice-modules-index/", **admin_headers
        ).json()["practice_modules"]
        # Legacy Django demo module was unpublished by migration 0010
        self.assertFalse(any(m["slug"] == "modern-backend-api-engineering" for m in prac_idx))
        subj01 = next(m for m in prac_idx if m["slug"].startswith("subject-01"))
        subj03 = next(m for m in prac_idx if m["slug"].startswith("subject-03"))

        today_iso = timezone.localdate().isoformat()
        assign_res = self.client.post(
            "/api/v1/intern/admin/schedule/assign-syllabus/",
            {
                "intern_ids": [sid],
                "start_date": today_iso,
                "default_start_time": "10:00",
                "default_end_time": "12:00",
                "default_duration_minutes": 120,
                "default_timing_note": "Morning Batch",
                "unlock_chapters": True,
                "replace_existing": True,
                "days": [
                    {
                        "day_number": 1,
                        "syllabus_subject_id": subj01["id"],
                        "syllabus_chapter_ids": [subj01["chapters"][0]["id"]],
                    },
                    {
                        "day_number": 2,
                        "syllabus_subject_id": subj03["id"],
                        "syllabus_chapter_ids": [subj03["chapters"][0]["id"]],
                        "start_time": "14:00",
                        "end_time": "16:30",
                        "learning_duration_minutes": 150,
                    },
                ],
            },
            format="json",
            **admin_headers,
        )
        self.assertEqual(assign_res.status_code, 200, assign_res.content)

        st_auth = self._login("syl_timing_intern", "Password123!")
        st_headers = {"HTTP_AUTHORIZATION": f"Bearer {st_auth['access_token']}"}

        today = self.client.get("/api/v1/intern/student/today/", **st_headers)
        self.assertEqual(today.status_code, 200)
        sched = today.json()["schedule"]
        self.assertEqual(sched["start_time"], "10:00")
        self.assertEqual(sched["end_time"], "12:00")
        self.assertEqual(sched["learning_duration_minutes"], 120)
        self.assertEqual(sched["syllabus_subject"]["id"], subj01["id"])
        self.assertEqual(sched["syllabus_chapters"][0]["id"], subj01["chapters"][0]["id"])

        upcoming = self.client.get("/api/v1/intern/student/upcoming/", **st_headers)
        self.assertEqual(upcoming.status_code, 200)
        day2 = upcoming.json()["upcoming_days"][0]
        self.assertEqual(day2["start_time"], "14:00")
        self.assertEqual(day2["learning_duration_minutes"], 150)

        curr = self.client.get("/api/v1/intern/student/curriculum/", **st_headers).json()["modules"]
        self.assertFalse(any(m["slug"] == "modern-backend-api-engineering" for m in curr))
        curr_s1 = next(m for m in curr if m["id"] == subj01["id"])
        self.assertEqual(curr_s1["scheduled_days"][0]["day_number"], 1)
        self.assertEqual(curr_s1["scheduled_days"][0]["start_time"], "10:00")

    def test_flask_python_backend_subject_structure_and_submission(self):
        admin_auth = self._login("intern_admin", "CodexPetra@2026")
        admin_headers = {"HTTP_AUTHORIZATION": f"Bearer {admin_auth['access_token']}"}

        # Create student and verify exactly ONE new Flask subject with 7 sequential sections
        self.client.post(
            "/api/v1/intern/admin/students/",
            {
                "username": "flask_intern_1",
                "email": "flask1@codexpetra.com",
                "full_name": "Arjun Nair",
                "password": "Password123!",
            },
            format="json",
            **admin_headers,
        )
        st_auth = self._login("flask_intern_1", "Password123!")
        st_headers = {"HTTP_AUTHORIZATION": f"Bearer {st_auth['access_token']}"}

        admin_mods = self.client.get("/api/v1/intern/admin/modules/", **admin_headers).json()["modules"]
        flask_matches = [m for m in admin_mods if m["title"] == "Flask – Python Backend Development"]
        self.assertEqual(len(flask_matches), 1)
        flask_mod = flask_matches[0]
        self.assertEqual(flask_mod["track"], "Python Backend Development")
        self.assertEqual(flask_mod["estimated_hours"], 14)
        self.assertEqual(len(flask_mod["chapters"]), 7)
        self.assertTrue(all(ch["title"].startswith("Section ") for ch in flask_mod["chapters"]))

        # Accessible in student Learning curriculum with code, terminal commands, interview Q&As & 12-MCQ quiz
        curr = self.client.get("/api/v1/intern/student/curriculum/", **st_headers).json()["modules"]
        st_flask = next(m for m in curr if m["slug"] == "flask-python-backend-development")
        self.assertEqual(len(st_flask["chapters"]), 7)
        sec1_step = st_flask["chapters"][0]["steps"][0]
        self.assertTrue(sec1_step["is_unlocked"])
        self.assertGreaterEqual(len(sec1_step["code_snippets"]), 1)
        self.assertGreaterEqual(len(sec1_step["lesson_data"]["terminal_commands"]), 1)
        self.assertGreaterEqual(len(sec1_step["lesson_data"]["interview_questions"]), 1)
        self.assertIn("Student Management System", sec1_step["lesson_data"]["project_milestone"])
        self.assertEqual(len(sec1_step["lesson_data"]["screen_walkthrough"]["steps"]), 14)
        self.assertTrue(
            all(
                len(ch["steps"][0]["lesson_data"]["screen_walkthrough"]["steps"]) >= 2
                and len(ch["steps"][0]["lesson_data"]["screen_walkthrough"]["code_parts"]) >= 1
                for ch in st_flask["chapters"]
            )
        )

        sec7 = st_flask["chapters"][6]
        self.assertEqual(len(sec7["assessment_data"]["mcqs"]), 12)

        # Student submits screenshot + GitHub URL on Section 1
        sub_res = self.client.post(
            f"/api/v1/intern/student/steps/{sec1_step['id']}/submit/",
            {
                "screenshot": SimpleUploadedFile("flask_s1.png", PNG_1X1, content_type="image/png"),
                "github_url": "https://github.com/student/student-management-system",
                "description": "Running Flask app.py on localhost:5000.",
            },
            **st_headers,
        )
        self.assertEqual(sub_res.status_code, 201, sub_res.content)
        self.assertIn("https://github.com/student/student-management-system", sub_res.json()["description"])
