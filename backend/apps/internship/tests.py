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
