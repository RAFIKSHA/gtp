from rest_framework import serializers

from apps.internship.models import (
    InternProject,
    ProjectAssignment,
    ProjectDailyTask,
    ProjectFolder,
    ProjectSubmissionAttachment,
    ProjectTaskChecklist,
    ProjectTaskProgress,
    ProjectTaskSubmission,
)


class ProjectFolderSerializer(serializers.ModelSerializer):
    projects_count = serializers.SerializerMethodField()

    class Meta:
        model = ProjectFolder
        fields = [
            "id",
            "name",
            "slug",
            "description",
            "color",
            "order_index",
            "is_active",
            "projects_count",
            "created_at",
            "updated_at",
        ]

    def get_projects_count(self, obj):
        if hasattr(obj, "_projects_count"):
            return obj._projects_count
        return obj.projects.count()


class ProjectTaskChecklistSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProjectTaskChecklist
        fields = ["id", "title", "order_index", "is_required"]


class ProjectDailyTaskAdminSerializer(serializers.ModelSerializer):
    checklist_items = ProjectTaskChecklistSerializer(many=True, read_only=True)

    class Meta:
        model = ProjectDailyTask
        fields = [
            "id",
            "project",
            "day_number",
            "title",
            "instructions",
            "expected_deliverables",
            "reference_links",
            "points_reward",
            "checklist_items",
            "created_at",
            "updated_at",
        ]


class ProjectSubmissionAttachmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProjectSubmissionAttachment
        fields = ["id", "file_url", "filename", "content_type", "size_bytes", "created_at"]


class ProjectTaskSubmissionSerializer(serializers.ModelSerializer):
    intern_name = serializers.CharField(source="intern.full_name", read_only=True)
    intern_username = serializers.CharField(source="intern.user.username", read_only=True)
    project_id = serializers.UUIDField(source="assignment.project_id", read_only=True)
    project_name = serializers.CharField(source="assignment.project.name", read_only=True)
    day_number = serializers.IntegerField(source="task.day_number", read_only=True)
    task_title = serializers.CharField(source="task.title", read_only=True)
    task_points_reward = serializers.IntegerField(source="task.points_reward", read_only=True)
    reviewed_by_name = serializers.CharField(source="reviewed_by.full_name", read_only=True, default=None)
    attachments = ProjectSubmissionAttachmentSerializer(many=True, read_only=True)

    class Meta:
        model = ProjectTaskSubmission
        fields = [
            "id",
            "assignment",
            "task",
            "intern",
            "intern_name",
            "intern_username",
            "project_id",
            "project_name",
            "day_number",
            "task_title",
            "task_points_reward",
            "work_summary",
            "reference_urls",
            "completed_checklist_ids",
            "status",
            "admin_feedback",
            "points_awarded",
            "reviewed_by_name",
            "submitted_at",
            "reviewed_at",
            "attachments",
        ]


class InternProjectSerializer(serializers.ModelSerializer):
    daily_tasks = ProjectDailyTaskAdminSerializer(many=True, read_only=True)
    folder_name = serializers.CharField(source="folder.name", read_only=True, default=None)
    stack_name = serializers.CharField(source="stack.name", read_only=True, default=None)

    class Meta:
        model = InternProject
        fields = [
            "id",
            "folder",
            "folder_name",
            "stack",
            "stack_name",
            "name",
            "slug",
            "difficulty_level",
            "description",
            "objectives",
            "required_technologies",
            "functional_requirements",
            "features_to_implement",
            "expected_output",
            "reference_materials",
            "github_instructions",
            "submission_requirements",
            "evaluation_criteria",
            "is_template",
            "start_date",
            "duration_days",
            "status",
            "created_at",
            "updated_at",
            "daily_tasks",
        ]


class ProjectAssignmentSummarySerializer(serializers.ModelSerializer):
    intern_name = serializers.CharField(source="intern.full_name", read_only=True)
    intern_username = serializers.CharField(source="intern.user.username", read_only=True)
    intern_email = serializers.CharField(source="intern.email", read_only=True)
    project_name = serializers.CharField(source="project.name", read_only=True)

    class Meta:
        model = ProjectAssignment
        fields = [
            "id",
            "project",
            "project_name",
            "intern",
            "intern_name",
            "intern_username",
            "intern_email",
            "assigned_date",
            "start_date",
            "due_date",
            "status",
            "github_repo_url",
            "live_url",
            "submission_notes",
            "submitted_final_at",
            "created_at",
            "updated_at",
        ]


class ProjectTaskProgressSerializer(serializers.ModelSerializer):
    day_number = serializers.IntegerField(source="task.day_number", read_only=True)
    task_title = serializers.CharField(source="task.title", read_only=True)
    unlocked_by_name = serializers.CharField(source="unlocked_by.full_name", read_only=True, default=None)

    class Meta:
        model = ProjectTaskProgress
        fields = [
            "id",
            "assignment",
            "task",
            "day_number",
            "task_title",
            "is_unlocked",
            "status",
            "completed_checklist_ids",
            "unlocked_at",
            "unlocked_by_name",
            "updated_at",
        ]
