import uuid
from datetime import timedelta
from unittest.mock import patch

import jwt
from cryptography.hazmat.primitives.asymmetric import rsa
from django.contrib.auth import get_user_model
from django.core import mail
from django.test import TestCase, override_settings
from django.utils import timezone
from rest_framework.test import APIClient

from apps.academics.models import GatePaper, Subject, Topic, TopicProgress
from apps.mock_tests.models import MockTest, MockTestAttempt
from apps.questions.models import Bookmark, Question, StudentAttempt
from apps.students.models import AccountLinkChallenge, GateSession, StudentProfile

User = get_user_model()


def _generate_rsa_pair():
    priv = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    return priv, priv.public_key()


@override_settings(
    EMAIL_BACKEND="django.core.mail.backends.locmem.EmailBackend",
    DEBUG=True,
    CODEXPETRA_OIDC_ISSUER="http://localhost:8000",
    CODEXPETRA_OIDC_CLIENT_ID="gate-portal",
    CODEXPETRA_OIDC_CLIENT_SECRET="test-gate-secret",
    GATE_JWT_SIGNING_KEY="test-gate-signing-key-independent",
)
class GateSSOSecurityAndLinkingTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.priv_key, self.pub_key = _generate_rsa_pair()
        self.paper = GatePaper.objects.create(code="CS", name="Computer Science & IT", is_active=True)
        self.subject = Subject.objects.create(paper=self.paper, name="Algorithms", code="ALG", slug="algorithms", order_index=1)
        self.topic = Topic.objects.create(subject=self.subject, name="Graph Theory", slug="graph-theory", order_index=1)
        self.question = Question.objects.create(
            topic=self.topic,
            question_type="MCQ",
            statement="BFS uses which data structure?",
            options=["Stack", "Queue", "Heap", "Tree"],
            correct_answer=1,
            detailed_explanation="Queue is FIFO.",
            marks=1,
            negative_mark=0.33,
        )
        self.mock_test = MockTest.objects.create(
            title="GATE CS Mock 1",
            slug="gate-cs-mock-1",
            paper=self.paper,
            duration_minutes=60,
            total_marks=100,
            total_questions=1,
        )

    def _mint_id_token(self, sub, email, email_verified=True, nonce="nonce-123456", role="student", account_status="active"):
        now = timezone.now()
        payload = {
            "iss": "http://localhost:8000",
            "sub": str(sub),
            "aud": "gate-portal",
            "iat": int(now.timestamp()),
            "exp": int((now + timedelta(minutes=15)).timestamp()),
            "nonce": nonce,
            "sid": str(uuid.uuid4()),
            "email": email,
            "email_verified": email_verified,
            "name": "Alice Student",
            "role": role,
            "account_status": account_status,
        }
        return jwt.encode(payload, self.priv_key, algorithm="RS256", headers={"kid": "k1"})

    def test_public_student_access_and_spoofed_admin_blocked(self):
        # Student preparation endpoints are open-access (no mandatory login wall)
        self.assertEqual(self.client.get("/api/v1/students/profile/").status_code, 200)
        self.assertEqual(self.client.get("/api/v1/analytics/dashboard/?branch=CS").status_code, 200)
        self.assertEqual(self.client.get("/api/v1/mock-tests/?branch=CS").status_code, 200)
        self.assertEqual(self.client.get("/api/v1/questions/practice/?branch=CS").status_code, 200)
        self.assertEqual(self.client.get("/api/v1/academics/overview/?branch=CS").status_code, 200)
        self.assertEqual(self.client.get("/api/v1/questions/filters/?branch=CS").status_code, 200)
        self.assertEqual(self.client.get(f"/api/v1/mock-tests/by-id/{self.mock_test.id}/").status_code, 200)

        # Spoofed admin headers/params must never grant admin access
        res = self.client.get(
            "/api/v1/admin/overview/?role=admin",
            HTTP_X_ADMIN_ROLE="true",
            HTTP_X_CODEXPETRA_ROLE="admin",
        )
        self.assertIn(res.status_code, (401, 403))

    def test_branch_isolation_across_subjects_questions_and_mock_tests(self):
        da_paper = GatePaper.objects.create(code="DA", name="Data Science & AI", is_active=True)
        da_subj = Subject.objects.create(paper=da_paper, name="Machine Learning", code="ML", slug="ml-da", order_index=1)
        da_topic = Topic.objects.create(subject=da_subj, name="Regression", slug="regression-da", order_index=1)
        Question.objects.create(
            topic=da_topic,
            question_type="MCQ",
            statement="Linear regression minimizes?",
            options=["MSE", "Cross-Entropy", "Hinge", "KL"],
            correct_answer=0,
            detailed_explanation="Ordinary least squares minimizes MSE.",
            marks=1,
            negative_mark=0.33,
            is_pyq=True,
            pyq_year=2024,
        )
        MockTest.objects.create(
            title="GATE DA Mock 1",
            slug="gate-da-mock-1",
            paper=da_paper,
            duration_minutes=60,
            total_marks=100,
            total_questions=1,
        )

        # DA queries must return DA content and never mix CS subjects/questions/tests
        da_overview = self.client.get("/api/v1/academics/overview/?branch=DA").json()
        da_sub_slugs = [s["slug"] for s in da_overview["popular_subjects"]]
        self.assertEqual(da_sub_slugs, ["ml-da"])

        da_questions = self.client.get("/api/v1/questions/practice/?branch=DA").json()
        self.assertEqual(len(da_questions), 1)
        self.assertEqual(da_questions[0]["subject_slug"], "ml-da")

        da_tests = self.client.get("/api/v1/mock-tests/?branch=DA").json()
        self.assertEqual([t["slug"] for t in da_tests], ["gate-da-mock-1"])

        da_filters = self.client.get("/api/v1/questions/filters/?branch=DA&is_pyq=true").json()
        self.assertEqual(da_filters["years"], [2024])

    def test_new_student_oidc_onboarding_and_no_duplicate_on_email_change(self):
        central_id = uuid.uuid4()
        id_token = self._mint_id_token(central_id, "newstudent@codexpetra.com", nonce="nonce-abc")

        with patch("apps.students.views.exchange_authorization_code", return_value={"id_token": id_token, "refresh_token": "r1"}), \
             patch("apps.students.sso._get_public_key_for_token", return_value=self.pub_key):
            res = self.client.post(
                "/api/v1/auth/oidc/exchange/",
                {
                    "code": "auth-code-1",
                    "code_verifier": "v" * 48,
                    "nonce": "nonce-abc",
                    "redirect_uri": "http://localhost:3000/api/auth/callback",
                },
                format="json",
            )

        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["status"], "authenticated")
        self.assertEqual(res.data["next_step"], "checkin")
        access = res.data["access_token"]

        profile = StudentProfile.objects.get(central_user_id=central_id)
        self.assertFalse(profile.user.has_usable_password())
        self.assertFalse(profile.is_onboarded)

        # Complete onboarding
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")
        onboard = self.client.post(
            "/api/v1/students/onboarding/",
            {"target_gate_year": 2027, "primary_paper": "CS"},
            format="json",
        )
        self.assertEqual(onboard.status_code, 200)
        profile.refresh_from_db()
        self.assertTrue(profile.is_onboarded)

        # Re-login after email change on CodexPetra -> matches immutable central_user_id, zero duplicates
        id_token_2 = self._mint_id_token(central_id, "renamed@codexpetra.com", nonce="nonce-def")
        self.client.credentials()
        with patch("apps.students.views.exchange_authorization_code", return_value={"id_token": id_token_2, "refresh_token": "r2"}), \
             patch("apps.students.sso._get_public_key_for_token", return_value=self.pub_key):
            res2 = self.client.post(
                "/api/v1/auth/oidc/exchange/",
                {
                    "code": "auth-code-2",
                    "code_verifier": "v" * 48,
                    "nonce": "nonce-def",
                    "redirect_uri": "http://localhost:3000/api/auth/callback",
                },
                format="json",
            )
        self.assertEqual(res2.status_code, 200)
        self.assertEqual(res2.data["next_step"], "dashboard")
        self.assertEqual(StudentProfile.objects.count(), 1)
        profile.refresh_from_db()
        self.assertEqual(profile.email, "renamed@codexpetra.com")

    def test_legacy_account_linking_blocks_unverified_and_preserves_progress_on_verified_otp(self):
        legacy_user = User.objects.create_user(username="legacy_alice", email="alice@codexpetra.com", password="old_password")
        legacy_profile = StudentProfile.objects.create(
            user=legacy_user,
            full_name="Legacy Alice",
            email="alice@codexpetra.com",
            primary_paper=self.paper,
            is_onboarded=True,
        )
        TopicProgress.objects.create(student=legacy_profile, topic=self.topic, is_completed=True)
        StudentAttempt.objects.create(student=legacy_profile, question=self.question, selected_answer=1, is_correct=True, marks_awarded=1.0)
        Bookmark.objects.create(student=legacy_profile, question=self.question)
        MockTestAttempt.objects.create(student=legacy_profile, mock_test=self.mock_test, status="submitted", score_obtained=80.0)

        central_id = uuid.uuid4()

        # 1. Unverified central email must NEVER merge
        unverified_tok = self._mint_id_token(central_id, "alice@codexpetra.com", email_verified=False, nonce="n1")
        with patch("apps.students.views.exchange_authorization_code", return_value={"id_token": unverified_tok, "refresh_token": "r1"}), \
             patch("apps.students.sso._get_public_key_for_token", return_value=self.pub_key):
            blocked = self.client.post(
                "/api/v1/auth/oidc/exchange/",
                {"code": "c1", "code_verifier": "v" * 48, "nonce": "n1", "redirect_uri": "http://localhost:3000/api/auth/callback"},
                format="json",
            )
        self.assertEqual(blocked.status_code, 403)
        legacy_profile.refresh_from_db()
        self.assertIsNone(legacy_profile.central_user_id)

        # 2. Verified central email triggers ownership OTP challenge
        verified_tok = self._mint_id_token(central_id, "alice@codexpetra.com", email_verified=True, nonce="n2")
        with patch("apps.students.views.exchange_authorization_code", return_value={"id_token": verified_tok, "refresh_token": "r2"}), \
             patch("apps.students.sso._get_public_key_for_token", return_value=self.pub_key):
            chal_res = self.client.post(
                "/api/v1/auth/oidc/exchange/",
                {"code": "c2", "code_verifier": "v" * 48, "nonce": "n2", "redirect_uri": "http://localhost:3000/api/auth/callback"},
                format="json",
            )
        self.assertEqual(chal_res.status_code, 200)
        self.assertEqual(chal_res.data["status"], "link_required")
        self.assertEqual(chal_res.data["progress"]["attempts_count"], 1)
        self.assertEqual(chal_res.data["progress"]["mock_tests_count"], 1)
        self.assertEqual(chal_res.data["progress"]["bookmarks_count"], 1)
        self.assertEqual(chal_res.data["progress"]["topics_completed_count"], 1)
        challenge_id = chal_res.data["challenge_id"]

        # Send OTP and verify ownership
        send_res = self.client.post("/api/v1/auth/link/send-otp/", {"challenge_id": challenge_id}, format="json")
        self.assertEqual(send_res.status_code, 200)
        otp = mail.outbox[-1].body.split("CodexPetra account is: ")[1][:6]

        # Wrong OTP rejected
        bad_otp = self.client.post("/api/v1/auth/link/confirm/", {"challenge_id": challenge_id, "otp": "000000"}, format="json")
        self.assertEqual(bad_otp.status_code, 400)

        # Valid OTP links account and preserves all progress without duplicating profile
        ok_res = self.client.post("/api/v1/auth/link/confirm/", {"challenge_id": challenge_id, "otp": otp}, format="json")
        self.assertEqual(ok_res.status_code, 200)
        self.assertEqual(ok_res.data["next_step"], "dashboard")

        legacy_profile.refresh_from_db()
        self.assertEqual(legacy_profile.central_user_id, central_id)
        self.assertFalse(legacy_profile.user.has_usable_password())
        self.assertEqual(StudentProfile.objects.count(), 1)
        self.assertEqual(legacy_profile.attempts.count(), 1)
        self.assertEqual(legacy_profile.bookmarks.count(), 1)
        self.assertEqual(legacy_profile.mock_test_attempts.count(), 1)
        self.assertEqual(legacy_profile.topic_progress.filter(is_completed=True).count(), 1)

    def test_backchannel_logout_revokes_gate_session(self):
        central_id = uuid.uuid4()
        id_token = self._mint_id_token(central_id, "logouttest@codexpetra.com", nonce="n-logout")
        with patch("apps.students.views.exchange_authorization_code", return_value={"id_token": id_token, "refresh_token": "r-out"}), \
             patch("apps.students.sso._get_public_key_for_token", return_value=self.pub_key):
            res = self.client.post(
                "/api/v1/auth/oidc/exchange/",
                {"code": "c-out", "code_verifier": "v" * 48, "nonce": "n-logout", "redirect_uri": "http://localhost:3000/api/auth/callback"},
                format="json",
            )
        access = res.data["access_token"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")
        self.assertEqual(self.client.get("/api/v1/auth/me/").status_code, 200)

        # Back-channel logout from CodexPetra
        now = timezone.now()
        logout_token = jwt.encode(
            {
                "iss": "http://localhost:8000",
                "sub": str(central_id),
                "aud": "gate-portal",
                "iat": int(now.timestamp()),
                "exp": int((now + timedelta(minutes=5)).timestamp()),
                "jti": str(uuid.uuid4()),
                "events": {"http://schemas.openid.net/event/backchannel-logout": {}},
            },
            self.priv_key,
            algorithm="RS256",
            headers={"kid": "k1"},
        )
        self.client.credentials()
        with patch("apps.students.sso._get_public_key_for_token", return_value=self.pub_key):
            bc_res = self.client.post("/api/v1/auth/oidc/backchannel-logout/", {"logout_token": logout_token}, format="json")
        self.assertEqual(bc_res.status_code, 200)
        self.assertEqual(bc_res.data["sessions_revoked"], 1)

        # Existing GATE access token is now rejected
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")
        self.assertEqual(self.client.get("/api/v1/auth/me/").status_code, 401)

    def test_gate_2025_ds_pyq_importer_and_evaluation(self):
        from apps.questions.importers.gate_2025_ds import import_gate_2025_cse_ds_pyqs

        self.client.credentials()
        first = import_gate_2025_cse_ds_pyqs(only_if_subject_exists=False)
        self.assertEqual(first["created"], 15)
        self.assertEqual(first["updated"], 0)

        # Re-running importer must not create duplicates
        second = import_gate_2025_cse_ds_pyqs(only_if_subject_exists=False)
        self.assertEqual(second["created"], 0)
        self.assertEqual(second["updated"], 15)
        self.assertEqual(
            Question.objects.filter(
                is_pyq=True,
                pyq_year=2025,
                topic__subject__slug="programming-and-data-structures",
            ).count(),
            15,
        )

        # List API hides answers & explanations while exposing attempt_status & metadata
        pyq_res = self.client.get(
            "/api/v1/questions/practice/?branch=CS&is_pyq=true&year=2025&subject=programming-and-data-structures",
            HTTP_X_GATE_GUEST_ID="pyq-test-guest",
        )
        self.assertEqual(pyq_res.status_code, 200)
        self.assertEqual(len(pyq_res.data), 15)
        for item in pyq_res.data:
            self.assertNotIn("correct_answer", item)
            self.assertNotIn("detailed_explanation", item)
            self.assertEqual(item["attempt_status"], "unattempted")

        # Verify NAT, MSQ, and MCQ evaluation & attempt_status persistence
        nat_q = Question.objects.get(external_key="gate-2025-cs1-q65")
        nat_sub = self.client.post(
            f"/api/v1/questions/{nat_q.id}/submit/",
            {"selected_answer": 10, "time_taken_seconds": 12},
            format="json",
            HTTP_X_GATE_GUEST_ID="pyq-test-guest",
        )
        self.assertEqual(nat_sub.status_code, 200)
        self.assertTrue(nat_sub.data["is_correct"])
        self.assertEqual(nat_sub.data["marks_awarded"], 2.0)

        msq_q = Question.objects.get(external_key="gate-2025-cs1-q26")
        msq_sub = self.client.post(
            f"/api/v1/questions/{msq_q.id}/submit/",
            {"selected_answer": [0, 1], "time_taken_seconds": 8},
            format="json",
            HTTP_X_GATE_GUEST_ID="pyq-test-guest",
        )
        self.assertTrue(msq_sub.data["is_correct"])
        self.assertEqual(msq_sub.data["marks_awarded"], 1.0)

        mcq_q = Question.objects.get(external_key="gate-2025-cs2-q19")
        mcq_wrong = self.client.post(
            f"/api/v1/questions/{mcq_q.id}/submit/",
            {"selected_answer": 0, "time_taken_seconds": 6},
            format="json",
            HTTP_X_GATE_GUEST_ID="pyq-test-guest",
        )
        self.assertFalse(mcq_wrong.data["is_correct"])
        self.assertEqual(mcq_wrong.data["marks_awarded"], -0.33)

        after_res = self.client.get(
            "/api/v1/questions/practice/?branch=CS&is_pyq=true&year=2025&subject=programming-and-data-structures",
            HTTP_X_GATE_GUEST_ID="pyq-test-guest",
        )
        statuses = {item["id"]: item["attempt_status"] for item in after_res.data}
        self.assertEqual(statuses[str(nat_q.id)], "correct")
        self.assertEqual(statuses[str(msq_q.id)], "correct")
        self.assertEqual(statuses[str(mcq_q.id)], "incorrect")

    def test_gate_2024_ds_pyq_importer_and_evaluation(self):
        from apps.questions.importers.gate_2024_ds import import_gate_2024_cse_ds_pyqs

        self.client.credentials()
        first = import_gate_2024_cse_ds_pyqs(only_if_subject_exists=False)
        self.assertEqual(first["created"], 13)
        self.assertEqual(first["updated"], 0)

        # Re-running importer must not create duplicates
        second = import_gate_2024_cse_ds_pyqs(only_if_subject_exists=False)
        self.assertEqual(second["created"], 0)
        self.assertEqual(second["updated"], 13)

        pyq_res = self.client.get(
            "/api/v1/questions/practice/?branch=CS&is_pyq=true&year=2024&subject=programming-and-data-structures",
            HTTP_X_GATE_GUEST_ID="pyq-2024-guest",
        )
        self.assertEqual(pyq_res.status_code, 200)
        self.assertEqual(len(pyq_res.data), 13)
        for item in pyq_res.data:
            self.assertNotIn("correct_answer", item)
            self.assertNotIn("detailed_explanation", item)

        # Test CS-1 Q.41 (MCQ Build-Max-Heap), CS-2 Q.48 (MSQ Dual Stacks), and CS-2 Q.35 (NAT Array Distance)
        heap_q = Question.objects.get(external_key="gate-2024-cs1-q41")
        heap_sub = self.client.post(
            f"/api/v1/questions/{heap_q.id}/submit/",
            {"selected_answer": 3, "time_taken_seconds": 10},
            format="json",
            HTTP_X_GATE_GUEST_ID="pyq-2024-guest",
        )
        self.assertTrue(heap_sub.data["is_correct"])
        self.assertEqual(heap_sub.data["marks_awarded"], 2.0)

        stack_q = Question.objects.get(external_key="gate-2024-cs2-q48")
        stack_sub = self.client.post(
            f"/api/v1/questions/{stack_q.id}/submit/",
            {"selected_answer": [1, 2, 3], "time_taken_seconds": 14},
            format="json",
            HTTP_X_GATE_GUEST_ID="pyq-2024-guest",
        )
        self.assertTrue(stack_sub.data["is_correct"])
        self.assertEqual(stack_sub.data["marks_awarded"], 2.0)

        dist_q = Question.objects.get(external_key="gate-2024-cs2-q35")
        dist_sub = self.client.post(
            f"/api/v1/questions/{dist_q.id}/submit/",
            {"selected_answer": 3, "time_taken_seconds": 7},
            format="json",
            HTTP_X_GATE_GUEST_ID="pyq-2024-guest",
        )
        self.assertTrue(dist_sub.data["is_correct"])
        self.assertEqual(dist_sub.data["marks_awarded"], 1.0)

    def test_gate_2023_ds_pyq_importer_and_evaluation(self):
        from apps.questions.importers.gate_2023_ds import import_gate_2023_cse_ds_pyqs

        self.client.credentials()
        first = import_gate_2023_cse_ds_pyqs(only_if_subject_exists=False)
        self.assertEqual(first["created"], 10)
        self.assertEqual(first["updated"], 0)

        # Re-running importer must not create duplicates
        second = import_gate_2023_cse_ds_pyqs(only_if_subject_exists=False)
        self.assertEqual(second["created"], 0)
        self.assertEqual(second["updated"], 10)

        pyq_res = self.client.get(
            "/api/v1/questions/practice/?branch=CS&is_pyq=true&year=2023&subject=programming-and-data-structures",
            HTTP_X_GATE_GUEST_ID="pyq-2023-guest",
        )
        self.assertEqual(pyq_res.status_code, 200)
        self.assertEqual(len(pyq_res.data), 10)
        for item in pyq_res.data:
            self.assertNotIn("correct_answer", item)
            self.assertNotIn("detailed_explanation", item)

        # Test Q.47 (MCQ Binary Tree foo), Q.54 (MSQ Pseudocode complexity), and Q.59 (NAT Stack & Queue)
        tree_q = Question.objects.get(external_key="gate-2023-cs-q47")
        tree_sub = self.client.post(
            f"/api/v1/questions/{tree_q.id}/submit/",
            {"selected_answer": 2, "time_taken_seconds": 15},
            format="json",
            HTTP_X_GATE_GUEST_ID="pyq-2023-guest",
        )
        self.assertTrue(tree_sub.data["is_correct"])
        self.assertEqual(tree_sub.data["marks_awarded"], 2.0)

        msq_q = Question.objects.get(external_key="gate-2023-cs-q54")
        msq_sub = self.client.post(
            f"/api/v1/questions/{msq_q.id}/submit/",
            {"selected_answer": [0, 3], "time_taken_seconds": 18},
            format="json",
            HTTP_X_GATE_GUEST_ID="pyq-2023-guest",
        )
        self.assertTrue(msq_sub.data["is_correct"])
        self.assertEqual(msq_sub.data["marks_awarded"], 2.0)

        nat_q = Question.objects.get(external_key="gate-2023-cs-q59")
        nat_sub = self.client.post(
            f"/api/v1/questions/{nat_q.id}/submit/",
            {"selected_answer": 8, "time_taken_seconds": 22},
            format="json",
            HTTP_X_GATE_GUEST_ID="pyq-2023-guest",
        )
        self.assertTrue(nat_sub.data["is_correct"])
        self.assertEqual(nat_sub.data["marks_awarded"], 2.0)

    def test_gate_2021_ds_pyq_importer_and_evaluation(self):
        from apps.questions.importers.gate_2021_ds import import_gate_2021_cse_ds_pyqs

        self.client.credentials()
        first = import_gate_2021_cse_ds_pyqs(only_if_subject_exists=False)
        self.assertEqual(first["created"], 13)
        self.assertEqual(first["updated"], 0)

        # Re-running importer must not create duplicates
        second = import_gate_2021_cse_ds_pyqs(only_if_subject_exists=False)
        self.assertEqual(second["created"], 0)
        self.assertEqual(second["updated"], 13)

        pyq_res = self.client.get(
            "/api/v1/questions/practice/?branch=CS&is_pyq=true&year=2021&subject=programming-and-data-structures",
            HTTP_X_GATE_GUEST_ID="pyq-2021-guest",
        )
        self.assertEqual(pyq_res.status_code, 200)
        self.assertEqual(len(pyq_res.data), 13)
        for item in pyq_res.data:
            self.assertNotIn("correct_answer", item)
            self.assertNotIn("detailed_explanation", item)

        # Test CS-1 Q.47 (MCQ Dynamic Hashing), CS-1 Q.14 (MSQ Activation Tree), and CS-2 Q.49 (NAT Recursive foo)
        hash_q = Question.objects.get(external_key="gate-2021-cs1-q47")
        hash_sub = self.client.post(
            f"/api/v1/questions/{hash_q.id}/submit/",
            {"selected_answer": 2, "time_taken_seconds": 16},
            format="json",
            HTTP_X_GATE_GUEST_ID="pyq-2021-guest",
        )
        self.assertTrue(hash_sub.data["is_correct"])
        self.assertEqual(hash_sub.data["marks_awarded"], 2.0)

        tree_msq = Question.objects.get(external_key="gate-2021-cs1-q14")
        tree_sub = self.client.post(
            f"/api/v1/questions/{tree_msq.id}/submit/",
            {"selected_answer": [0, 2], "time_taken_seconds": 12},
            format="json",
            HTTP_X_GATE_GUEST_ID="pyq-2021-guest",
        )
        self.assertTrue(tree_sub.data["is_correct"])
        self.assertEqual(tree_sub.data["marks_awarded"], 1.0)

        foo_q = Question.objects.get(external_key="gate-2021-cs2-q49")
        foo_sub = self.client.post(
            f"/api/v1/questions/{foo_q.id}/submit/",
            {"selected_answer": 60, "time_taken_seconds": 20},
            format="json",
            HTTP_X_GATE_GUEST_ID="pyq-2021-guest",
        )
        self.assertTrue(foo_sub.data["is_correct"])
        self.assertEqual(foo_sub.data["marks_awarded"], 2.0)

    def test_gate_2022_ds_pyq_importer_and_evaluation(self):
        from apps.questions.importers.gate_2022_ds import import_gate_2022_cse_ds_pyqs

        self.client.credentials()
        first = import_gate_2022_cse_ds_pyqs(only_if_subject_exists=False)
        self.assertEqual(first["created"], 9)
        self.assertEqual(first["updated"], 0)

        # Re-running importer must not create duplicates
        second = import_gate_2022_cse_ds_pyqs(only_if_subject_exists=False)
        self.assertEqual(second["created"], 0)
        self.assertEqual(second["updated"], 9)

        pyq_res = self.client.get(
            "/api/v1/questions/practice/?branch=CS&is_pyq=true&year=2022&subject=programming-and-data-structures",
            HTTP_X_GATE_GUEST_ID="pyq-2022-guest",
        )
        self.assertEqual(pyq_res.status_code, 200)
        self.assertEqual(len(pyq_res.data), 9)
        for item in pyq_res.data:
            self.assertNotIn("correct_answer", item)
            self.assertNotIn("detailed_explanation", item)

        # Test Q.44 (MCQ Bitwise), Q.51 (MSQ Recurrence), and Q.62 (NAT Two-Queue Enqueue Count = 0)
        bit_q = Question.objects.get(external_key="gate-2022-cs-q44")
        bit_sub = self.client.post(
            f"/api/v1/questions/{bit_q.id}/submit/",
            {"selected_answer": 0, "time_taken_seconds": 14},
            format="json",
            HTTP_X_GATE_GUEST_ID="pyq-2022-guest",
        )
        self.assertTrue(bit_sub.data["is_correct"])
        self.assertEqual(bit_sub.data["marks_awarded"], 2.0)

        msq_q = Question.objects.get(external_key="gate-2022-cs-q51")
        msq_sub = self.client.post(
            f"/api/v1/questions/{msq_q.id}/submit/",
            {"selected_answer": [0, 1, 2], "time_taken_seconds": 25},
            format="json",
            HTTP_X_GATE_GUEST_ID="pyq-2022-guest",
        )
        self.assertTrue(msq_sub.data["is_correct"])
        self.assertEqual(msq_sub.data["marks_awarded"], 2.0)

        queue_q = Question.objects.get(external_key="gate-2022-cs-q62")
        queue_sub = self.client.post(
            f"/api/v1/questions/{queue_q.id}/submit/",
            {"selected_answer": 0, "time_taken_seconds": 18},
            format="json",
            HTTP_X_GATE_GUEST_ID="pyq-2022-guest",
        )
        self.assertTrue(queue_sub.data["is_correct"])
        self.assertEqual(queue_sub.data["marks_awarded"], 2.0)

