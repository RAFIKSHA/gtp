import uuid
import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("students", "0002_studentprofile_enrolled_branch"),
    ]

    operations = [
        migrations.AddField(
            model_name="studentprofile",
            name="account_status",
            field=models.CharField(default="active", max_length=20),
        ),
        migrations.AddField(
            model_name="studentprofile",
            name="central_user_id",
            field=models.UUIDField(
                blank=True,
                db_index=True,
                help_text="Immutable central user UUID (sub) from CodexPetra Identity Provider",
                null=True,
                unique=True,
            ),
        ),
        migrations.AddField(
            model_name="studentprofile",
            name="identity_linked_at",
            field=models.DateTimeField(blank=True, null=True),
        ),
        migrations.CreateModel(
            name="GateSession",
            fields=[
                ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ("central_user_id", models.UUIDField(db_index=True)),
                ("central_sid", models.CharField(blank=True, db_index=True, default="", max_length=64)),
                ("central_refresh_token_enc", models.TextField(blank=True, default="")),
                ("gate_refresh_token_hash", models.CharField(db_index=True, max_length=64, unique=True)),
                ("expires_at", models.DateTimeField()),
                ("revoked_at", models.DateTimeField(blank=True, null=True)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("last_seen_at", models.DateTimeField(auto_now=True)),
                (
                    "student",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="sessions",
                        to="students.studentprofile",
                    ),
                ),
            ],
            options={
                "ordering": ["-created_at"],
            },
        ),
        migrations.CreateModel(
            name="AccountLinkChallenge",
            fields=[
                ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ("central_user_id", models.UUIDField(db_index=True)),
                ("central_email", models.EmailField(max_length=254)),
                ("central_name", models.CharField(blank=True, default="", max_length=150)),
                ("central_email_verified", models.BooleanField(default=False)),
                ("central_role", models.CharField(default="student", max_length=20)),
                ("central_sid", models.CharField(blank=True, default="", max_length=64)),
                ("central_refresh_token_enc", models.TextField(blank=True, default="")),
                ("otp_hash", models.CharField(blank=True, default="", max_length=128)),
                ("attempts", models.PositiveIntegerField(default=0)),
                ("expires_at", models.DateTimeField()),
                ("verified_at", models.DateTimeField(blank=True, null=True)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                (
                    "target_profile",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="link_challenges",
                        to="students.studentprofile",
                    ),
                ),
            ],
        ),
    ]
