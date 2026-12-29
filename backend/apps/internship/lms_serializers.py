from rest_framework import serializers

from apps.internship.models import (
    CodingProblem,
    DailyProblemSet,
    DailyScheduleDay,
    DailyWorkSubmission,
    LearningModule,
    LearningModuleProgress,
    LinkedInActivitySubmission,
    StackCategory,
    StudentLearningAssignment,
    StudentProblemProgress,
    StudentStackAssignment,
    TechnologyStack,
)


class StackCategorySerializer(serializers.ModelSerializer):
    parent_name = serializers.CharField(source="parent.name", read_only=True, default=None)

    class Meta:
        model = StackCategory
        fields = [
            "id",
            "stack",
            "parent",
            "parent_name",
            "name",
            "slug",
            "description",
            "order_index",
            "is_active",
            "created_at",
            "updated_at",
        ]


class TechnologyStackSerializer(serializers.ModelSerializer):
    categories = StackCategorySerializer(many=True, read_only=True)
    modules_count = serializers.SerializerMethodField()
    projects_count = serializers.SerializerMethodField()
    problems_count = serializers.SerializerMethodField()

    class Meta:
        model = TechnologyStack
        fields = [
            "id",
            "name",
            "slug",
            "description",
            "icon",
            "order_index",
            "is_active",
            "categories",
            "modules_count",
            "projects_count",
            "problems_count",
            "created_at",
            "updated_at",
        ]

    def get_modules_count(self, obj):
        return obj.learning_modules.count()

    def get_projects_count(self, obj):
        return obj.projects.count()

    def get_problems_count(self, obj):
        return obj.coding_problems.count()


class LearningModuleSerializer(serializers.ModelSerializer):
    stack_name = serializers.CharField(source="stack.name", read_only=True)
    category_name = serializers.CharField(source="category.name", read_only=True, default=None)
    linked_practice_module_title = serializers.CharField(
        source="linked_practice_module.title", read_only=True, default=None
    )
    linked_practice_chapter_title = serializers.CharField(
        source="linked_practice_chapter.title", read_only=True, default=None
    )

    class Meta:
        model = LearningModule
        fields = [
            "id",
            "stack",
            "stack_name",
            "category",
            "category_name",
            "title",
            "slug",
            "description",
            "learning_objectives",
            "video_url",
            "text_explanation",
            "code_examples",
            "notes",
            "downloadable_resources",
            "practice_questions",
            "coding_exercises",
            "estimated_minutes",
            "difficulty_level",
            "linked_practice_module",
            "linked_practice_module_title",
            "linked_practice_chapter",
            "linked_practice_chapter_title",
            "order_index",
            "is_active",
            "created_at",
            "updated_at",
        ]


class CodingProblemSerializer(serializers.ModelSerializer):
    stack_name = serializers.CharField(source="stack.name", read_only=True, default=None)

    class Meta:
        model = CodingProblem
        fields = [
            "id",
            "stack",
            "stack_name",
            "language",
            "topic",
            "title",
            "slug",
            "problem_statement",
            "input_description",
            "output_description",
            "constraints",
            "sample_input",
            "sample_output",
            "explanation",
            "expected_solution_requirements",
            "difficulty_level",
            "skill_level",
            "points_reward",
            "is_active",
            "created_at",
            "updated_at",
        ]


class DailyProblemSetSerializer(serializers.ModelSerializer):
    stack_name = serializers.CharField(source="stack.name", read_only=True, default=None)
    problems = CodingProblemSerializer(many=True, read_only=True)

    class Meta:
        model = DailyProblemSet
        fields = [
            "id",
            "title",
            "stack",
            "stack_name",
            "skill_level",
            "description",
            "problems",
            "created_at",
            "updated_at",
        ]


class StudentStackAssignmentSerializer(serializers.ModelSerializer):
    stack_name = serializers.CharField(source="stack.name", read_only=True, default=None)

    class Meta:
        model = StudentStackAssignment
        fields = [
            "id",
            "intern",
            "stack",
            "stack_name",
            "skill_level",
            "start_date",
            "duration_days",
            "status",
            "created_at",
            "updated_at",
        ]


class StudentLearningAssignmentSerializer(serializers.ModelSerializer):
    module = LearningModuleSerializer(source="learning_module", read_only=True)

    class Meta:
        model = StudentLearningAssignment
        fields = [
            "id",
            "intern",
            "learning_module",
            "module",
            "due_date",
            "day_number",
            "created_at",
            "updated_at",
        ]


class LearningModuleProgressSerializer(serializers.ModelSerializer):
    class Meta:
        model = LearningModuleProgress
        fields = [
            "id",
            "intern",
            "learning_module",
            "is_opened",
            "opened_at",
            "learning_completed",
            "practice_completed",
            "quiz_score",
            "completed_at",
            "updated_at",
        ]


class StudentProblemProgressSerializer(serializers.ModelSerializer):
    problem_detail = CodingProblemSerializer(source="problem", read_only=True)
    intern_name = serializers.CharField(source="intern.full_name", read_only=True)
    intern_username = serializers.CharField(source="intern.user.username", read_only=True)
    verified_by_name = serializers.CharField(source="verified_by.full_name", read_only=True, default=None)

    class Meta:
        model = StudentProblemProgress
        fields = [
            "id",
            "intern",
            "intern_name",
            "intern_username",
            "problem",
            "problem_detail",
            "day_number",
            "due_date",
            "is_self_solved",
            "self_solved_at",
            "solution_notes",
            "solution_url",
            "is_admin_verified",
            "verified_by_name",
            "verified_at",
            "admin_feedback",
            "points_awarded",
            "created_at",
            "updated_at",
        ]


class LinkedInActivitySubmissionSerializer(serializers.ModelSerializer):
    intern_name = serializers.CharField(source="intern.full_name", read_only=True)
    intern_username = serializers.CharField(source="intern.user.username", read_only=True)
    reviewed_by_name = serializers.CharField(source="reviewed_by.full_name", read_only=True, default=None)

    class Meta:
        model = LinkedInActivitySubmission
        fields = [
            "id",
            "intern",
            "intern_name",
            "intern_username",
            "schedule_day",
            "day_number",
            "learning_summary",
            "post_url",
            "additional_notes",
            "status",
            "admin_feedback",
            "points_awarded",
            "reviewed_by_name",
            "submitted_at",
            "reviewed_at",
        ]


class DailyWorkSubmissionSerializer(serializers.ModelSerializer):
    intern_name = serializers.CharField(source="intern.full_name", read_only=True)
    intern_username = serializers.CharField(source="intern.user.username", read_only=True)
    reviewed_by_name = serializers.CharField(source="reviewed_by.full_name", read_only=True, default=None)

    class Meta:
        model = DailyWorkSubmission
        fields = [
            "id",
            "intern",
            "intern_name",
            "intern_username",
            "schedule_day",
            "day_number",
            "learning_summary",
            "problems_solved_count",
            "problems_assigned_count",
            "project_work_summary",
            "linkedin_url",
            "screenshot_url",
            "additional_remarks",
            "status",
            "admin_feedback",
            "points_awarded",
            "reviewed_by_name",
            "submitted_at",
            "reviewed_at",
        ]
