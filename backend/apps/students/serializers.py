from rest_framework import serializers
from apps.students.models import StudentProfile
from apps.academics.models import GatePaper, Branch
from apps.academics.serializers import GatePaperSerializer


class StudentProfileSerializer(serializers.ModelSerializer):
    central_user_id = serializers.UUIDField(read_only=True)
    role = serializers.SerializerMethodField()
    primary_paper_details = GatePaperSerializer(source="primary_paper", read_only=True)
    secondary_paper_details = GatePaperSerializer(source="secondary_paper", read_only=True)
    enrolled_branch_name = serializers.CharField(source="enrolled_branch.name", read_only=True, default=None)
    enrolled_branch_code = serializers.CharField(source="enrolled_branch.code", read_only=True, default=None)

    primary_paper = serializers.PrimaryKeyRelatedField(
        queryset=GatePaper.objects.filter(is_active=True),
        required=False,
        allow_null=True
    )
    secondary_paper = serializers.PrimaryKeyRelatedField(
        queryset=GatePaper.objects.filter(is_active=True),
        required=False,
        allow_null=True
    )
    enrolled_branch = serializers.PrimaryKeyRelatedField(
        queryset=Branch.objects.filter(is_active=True),
        required=False,
        allow_null=True
    )

    class Meta:
        model = StudentProfile
        fields = [
            "id",
            "central_user_id",
            "role",
            "full_name",
            "email",
            "account_status",
            "identity_linked_at",
            "qualification",
            "academic_year",
            "college_name",
            "graduation_year",
            "target_gate_year",
            "enrolled_branch",
            "enrolled_branch_name",
            "enrolled_branch_code",
            "primary_paper",
            "secondary_paper",
            "primary_paper_details",
            "secondary_paper_details",
            "previous_attempt_score",
            "prep_level",
            "daily_prep_hours",
            "preferred_learning_method",
            "is_onboarded",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "central_user_id",
            "role",
            "email",
            "account_status",
            "identity_linked_at",
            "created_at",
            "updated_at",
        ]

    def get_role(self, obj):
        return "admin" if (obj.user.is_staff or obj.user.is_superuser) else "student"

    def validate(self, attrs):
        primary = attrs.get("primary_paper", getattr(self.instance, "primary_paper", None))
        secondary = attrs.get("secondary_paper", getattr(self.instance, "secondary_paper", None))

        if primary and secondary:
            if primary.code == secondary.code:
                raise serializers.ValidationError({
                    "secondary_paper": "Primary and secondary GATE papers cannot be identical."
                })
            if not primary.allowed_secondary_papers.filter(code=secondary.code).exists():
                raise serializers.ValidationError({
                    "secondary_paper": f"Paper {secondary.code} is not an officially permitted secondary paper for {primary.code}."
                })

        return attrs

