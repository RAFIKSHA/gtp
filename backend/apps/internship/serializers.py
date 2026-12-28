from rest_framework import serializers

from apps.internship.models import (
    InternChapter,
    InternDailyTask,
    InternModule,
    InternPointsTransaction,
    InternProfile,
    InternStep,
    InternStepSubmission,
    InternTaskSubmission,
)


class InternUserSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source="user.username", read_only=True)

    class Meta:
        model = InternProfile
        fields = [
            "id",
            "username",
            "role",
            "full_name",
            "email",
            "track",
            "batch",
            "phone",
            "total_points",
            "is_active",
            "last_login_at",
            "created_at",
        ]


class InternStepAdminSerializer(serializers.ModelSerializer):
    class Meta:
        model = InternStep
        fields = [
            "id",
            "chapter",
            "title",
            "order_index",
            "points_reward",
            "learning_objective",
            "practical_instructions",
            "step_by_step_guide",
            "code_snippets",
            "ide_instructions",
            "expected_output",
            "common_errors",
            "lesson_data",
            "is_published",
            "created_at",
            "updated_at",
        ]


class InternChapterAdminSerializer(serializers.ModelSerializer):
    steps = InternStepAdminSerializer(many=True, read_only=True)

    class Meta:
        model = InternChapter
        fields = [
            "id",
            "module",
            "title",
            "slug",
            "summary",
            "order_index",
            "is_published",
            "unlock_steps",
            "assessment_data",
            "steps",
            "created_at",
            "updated_at",
        ]


class InternModuleAdminSerializer(serializers.ModelSerializer):
    chapters = InternChapterAdminSerializer(many=True, read_only=True)

    class Meta:
        model = InternModule
        fields = [
            "id",
            "title",
            "slug",
            "description",
            "track",
            "order_index",
            "estimated_hours",
            "is_published",
            "chapters",
            "created_at",
            "updated_at",
        ]


class InternStepSubmissionSerializer(serializers.ModelSerializer):
    intern_name = serializers.CharField(source="intern.full_name", read_only=True)
    intern_username = serializers.CharField(source="intern.user.username", read_only=True)
    intern_email = serializers.CharField(source="intern.email", read_only=True)
    step_title = serializers.CharField(source="step.title", read_only=True)
    step_order = serializers.IntegerField(source="step.order_index", read_only=True)
    step_points_reward = serializers.IntegerField(source="step.points_reward", read_only=True)
    chapter_title = serializers.CharField(source="step.chapter.title", read_only=True)
    module_title = serializers.CharField(source="step.chapter.module.title", read_only=True)
    reviewed_by_name = serializers.CharField(source="reviewed_by.full_name", read_only=True, default=None)

    class Meta:
        model = InternStepSubmission
        fields = [
            "id",
            "intern",
            "intern_name",
            "intern_username",
            "intern_email",
            "step",
            "step_title",
            "step_order",
            "step_points_reward",
            "chapter_title",
            "module_title",
            "screenshot_url",
            "description",
            "status",
            "admin_feedback",
            "points_awarded",
            "reviewed_by_name",
            "submitted_at",
            "reviewed_at",
        ]


class InternDailyTaskSerializer(serializers.ModelSerializer):
    assigned_intern_ids = serializers.PrimaryKeyRelatedField(
        source="assigned_interns",
        many=True,
        queryset=InternProfile.objects.filter(role="student"),
        required=False,
    )
    assigned_count = serializers.SerializerMethodField()
    submission_count = serializers.SerializerMethodField()

    class Meta:
        model = InternDailyTask
        fields = [
            "id",
            "title",
            "instructions",
            "due_date",
            "points_reward",
            "assign_to_all",
            "assigned_intern_ids",
            "assigned_count",
            "submission_count",
            "is_active",
            "created_at",
            "updated_at",
        ]

    def get_assigned_count(self, obj):
        if obj.assign_to_all:
            return InternProfile.objects.filter(role="student", is_active=True).count()
        return obj.assigned_interns.count()

    def get_submission_count(self, obj):
        return obj.submissions.count()


class InternTaskSubmissionSerializer(serializers.ModelSerializer):
    intern_name = serializers.CharField(source="intern.full_name", read_only=True)
    intern_username = serializers.CharField(source="intern.user.username", read_only=True)
    intern_email = serializers.CharField(source="intern.email", read_only=True)
    task_title = serializers.CharField(source="task.title", read_only=True)
    task_points_reward = serializers.IntegerField(source="task.points_reward", read_only=True)
    reviewed_by_name = serializers.CharField(source="reviewed_by.full_name", read_only=True, default=None)

    class Meta:
        model = InternTaskSubmission
        fields = [
            "id",
            "task",
            "task_title",
            "task_points_reward",
            "intern",
            "intern_name",
            "intern_username",
            "intern_email",
            "screenshot_url",
            "notes",
            "status",
            "admin_feedback",
            "points_awarded",
            "reviewed_by_name",
            "submitted_at",
            "reviewed_at",
        ]


class InternPointsTransactionSerializer(serializers.ModelSerializer):
    intern_name = serializers.CharField(source="intern.full_name", read_only=True)
    intern_username = serializers.CharField(source="intern.user.username", read_only=True)
    awarded_by_name = serializers.CharField(source="awarded_by.full_name", read_only=True, default="System")

    class Meta:
        model = InternPointsTransaction
        fields = [
            "id",
            "intern",
            "intern_name",
            "intern_username",
            "amount",
            "reason",
            "source_type",
            "reference_id",
            "awarded_by_name",
            "created_at",
        ]
