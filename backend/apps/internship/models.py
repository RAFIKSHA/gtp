import uuid
from django.conf import settings
from django.db import models
from django.utils import timezone


class InternProfile(models.Model):
    """
    Isolated account profile for the CodexPetra Internship Portal.
    Uses Django's User model for PBKDF2 password hashing without affecting GATE StudentProfile.
    """

    ROLE_CHOICES = [
        ("student", "Intern Student"),
        ("admin", "Internship Admin"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="intern_profile",
    )
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default="student", db_index=True)
    full_name = models.CharField(max_length=150)
    email = models.EmailField(unique=True)
    track = models.CharField(max_length=120, default="Full-Stack Engineering")
    batch = models.CharField(max_length=80, blank=True, default="Batch 2026")
    phone = models.CharField(max_length=30, blank=True, default="")
    total_points = models.IntegerField(default=0, db_index=True)
    is_active = models.BooleanField(default=True, db_index=True)
    last_login_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Intern Profile"
        verbose_name_plural = "Intern Profiles"

    def __str__(self):
        return f"{self.full_name} ({self.role})"


class InternSession(models.Model):
    """Revocable session token record for Internship Portal users."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    intern = models.ForeignKey(
        InternProfile,
        on_delete=models.CASCADE,
        related_name="sessions",
    )
    refresh_token_hash = models.CharField(max_length=64, unique=True, db_index=True)
    expires_at = models.DateTimeField()
    revoked_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    last_seen_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def is_active(self) -> bool:
        return self.revoked_at is None and timezone.now() < self.expires_at


class InternModule(models.Model):
    """Top-level internship curriculum module."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True)
    description = models.TextField(blank=True, default="")
    track = models.CharField(max_length=120, default="Full-Stack Engineering")
    order_index = models.PositiveIntegerField(default=1, db_index=True)
    estimated_hours = models.PositiveIntegerField(default=4)
    is_published = models.BooleanField(default=True, db_index=True)
    created_by = models.ForeignKey(
        InternProfile,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="created_intern_modules",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["order_index", "title"]

    def __str__(self):
        return self.title


class InternChapter(models.Model):
    """Chapter within an Internship Module."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    module = models.ForeignKey(
        InternModule,
        on_delete=models.CASCADE,
        related_name="chapters",
    )
    title = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220)
    summary = models.TextField(blank=True, default="")
    order_index = models.PositiveIntegerField(default=1, db_index=True)
    is_published = models.BooleanField(default=True, db_index=True)
    unlock_steps = models.BooleanField(default=False)
    assessment_data = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["order_index", "title"]
        unique_together = [("module", "slug")]

    def __str__(self):
        return f"{self.module.title} / {self.title}"


class InternStep(models.Model):
    """Hands-on practical step inside a chapter. Unlocks sequentially after admin approval."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    chapter = models.ForeignKey(
        InternChapter,
        on_delete=models.CASCADE,
        related_name="steps",
    )
    title = models.CharField(max_length=220)
    order_index = models.PositiveIntegerField(default=1, db_index=True)
    points_reward = models.PositiveIntegerField(default=10)
    learning_objective = models.TextField()
    practical_instructions = models.TextField()
    step_by_step_guide = models.JSONField(default=list, blank=True)
    code_snippets = models.JSONField(default=list, blank=True)
    ide_instructions = models.TextField(blank=True, default="")
    expected_output = models.TextField(blank=True, default="")
    common_errors = models.JSONField(default=list, blank=True)
    lesson_data = models.JSONField(default=dict, blank=True)
    is_published = models.BooleanField(default=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["order_index", "title"]

    def __str__(self):
        return f"{self.chapter.title} - Step {self.order_index}: {self.title}"


class InternMediaAsset(models.Model):
    """
    Stores uploaded screenshot evidence reliably in Supabase Storage (when configured)
    and/or database binary storage + local media fallback so Render restarts never lose images.
    """

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    uploaded_by = models.ForeignKey(
        InternProfile,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="uploaded_media_assets",
    )
    filename = models.CharField(max_length=255)
    content_type = models.CharField(max_length=100, default="image/png")
    size_bytes = models.PositiveIntegerField(default=0)
    file_data = models.BinaryField(null=True, blank=True)
    external_url = models.URLField(blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]


class InternStepSubmission(models.Model):
    """Screenshot proof & review record submitted by an intern for a practical step."""

    STATUS_CHOICES = [
        ("pending", "Pending Review"),
        ("approved", "Approved"),
        ("rejected", "Rejected"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    intern = models.ForeignKey(
        InternProfile,
        on_delete=models.CASCADE,
        related_name="step_submissions",
    )
    step = models.ForeignKey(
        InternStep,
        on_delete=models.CASCADE,
        related_name="submissions",
    )
    screenshot_asset = models.ForeignKey(
        InternMediaAsset,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="step_submissions",
    )
    screenshot_url = models.CharField(max_length=500)
    description = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="pending", db_index=True)
    admin_feedback = models.TextField(blank=True, default="")
    points_awarded = models.IntegerField(default=0)
    reviewed_by = models.ForeignKey(
        InternProfile,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="reviewed_step_submissions",
    )
    submitted_at = models.DateTimeField(auto_now_add=True, db_index=True)
    reviewed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-submitted_at"]


class InternDailyTask(models.Model):
    """Daily assignment created by admin for all interns or selected interns."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=255)
    instructions = models.TextField()
    due_date = models.DateField(null=True, blank=True)
    points_reward = models.PositiveIntegerField(default=20)
    assign_to_all = models.BooleanField(default=True)
    assigned_interns = models.ManyToManyField(
        InternProfile,
        blank=True,
        related_name="assigned_daily_tasks",
    )
    created_by = models.ForeignKey(
        InternProfile,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="created_daily_tasks",
    )
    is_active = models.BooleanField(default=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return self.title


class InternTaskSubmission(models.Model):
    """Intern submission with screenshot evidence for a daily task."""

    STATUS_CHOICES = [
        ("pending", "Pending Review"),
        ("approved", "Approved"),
        ("rejected", "Rejected"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    task = models.ForeignKey(
        InternDailyTask,
        on_delete=models.CASCADE,
        related_name="submissions",
    )
    intern = models.ForeignKey(
        InternProfile,
        on_delete=models.CASCADE,
        related_name="task_submissions",
    )
    screenshot_asset = models.ForeignKey(
        InternMediaAsset,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="task_submissions",
    )
    screenshot_url = models.CharField(max_length=500)
    notes = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="pending", db_index=True)
    admin_feedback = models.TextField(blank=True, default="")
    points_awarded = models.IntegerField(default=0)
    reviewed_by = models.ForeignKey(
        InternProfile,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="reviewed_task_submissions",
    )
    submitted_at = models.DateTimeField(auto_now_add=True, db_index=True)
    reviewed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-submitted_at"]


class InternPointsTransaction(models.Model):
    """Immutable ledger of all point awards and deductions controlled by admin."""

    SOURCE_CHOICES = [
        ("step_approval", "Step Approval"),
        ("task_approval", "Daily Task Approval"),
        ("project_task_approval", "Project Daily Task Approval"),
        ("daily_work_approval", "Daily Work Submission Approval"),
        ("linkedin_approval", "LinkedIn Activity Approval"),
        ("coding_problem_verified", "Coding Problem Verified"),
        ("learning_module_completed", "Learning Module Completed"),
        ("manual_adjustment", "Admin Adjustment"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    intern = models.ForeignKey(
        InternProfile,
        on_delete=models.CASCADE,
        related_name="points_transactions",
    )
    amount = models.IntegerField()
    reason = models.CharField(max_length=255)
    source_type = models.CharField(max_length=32, choices=SOURCE_CHOICES, default="manual_adjustment")
    reference_id = models.CharField(max_length=64, blank=True, default="")
    awarded_by = models.ForeignKey(
        InternProfile,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="issued_points_transactions",
    )
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ["-created_at"]


class InternChapterAssessmentAttempt(models.Model):
    """Persists a student's module-completion quiz score and passed coding challenges."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    intern = models.ForeignKey(
        InternProfile,
        on_delete=models.CASCADE,
        related_name="chapter_assessments",
    )
    chapter = models.ForeignKey(
        InternChapter,
        on_delete=models.CASCADE,
        related_name="assessment_attempts",
    )
    quiz_score = models.PositiveIntegerField(default=0)
    quiz_total = models.PositiveIntegerField(default=0)
    quiz_answers = models.JSONField(default=dict, blank=True)
    passed_challenges = models.JSONField(default=list, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = [("intern", "chapter")]
        ordering = ["-updated_at"]


# -----------------------------------------------------------------------------
# PROJECT-BASED DAILY INTERNSHIP TASK MANAGEMENT
# -----------------------------------------------------------------------------
class ProjectFolder(models.Model):
    """Folder container to organize reusable InternProjects by domain/cohort (e.g., Python, Data Science, Web Dev)."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=160)
    slug = models.SlugField(max_length=180, unique=True)
    description = models.TextField(blank=True, default="")
    color = models.CharField(max_length=32, blank=True, default="violet")
    order_index = models.PositiveIntegerField(default=1, db_index=True)
    is_active = models.BooleanField(default=True, db_index=True)
    created_by = models.ForeignKey(
        InternProfile,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="created_project_folders",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["order_index", "name"]

    def __str__(self):
        return self.name


class InternProject(models.Model):
    """Reusable project container with its own ordered day-wise task sequence."""

    STATUS_CHOICES = [
        ("active", "Active"),
        ("paused", "Paused"),
        ("archived", "Archived"),
    ]
    DIFFICULTY_CHOICES = [
        ("beginner", "Beginner"),
        ("intermediate", "Intermediate"),
        ("advanced", "Advanced"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    folder = models.ForeignKey(
        ProjectFolder,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="projects",
    )
    stack = models.ForeignKey(
        "TechnologyStack",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="projects",
    )
    name = models.CharField(max_length=220)
    slug = models.SlugField(max_length=240, unique=True)
    difficulty_level = models.CharField(
        max_length=20, choices=DIFFICULTY_CHOICES, default="beginner", db_index=True
    )
    description = models.TextField(blank=True, default="")
    objectives = models.TextField(blank=True, default="")
    required_technologies = models.JSONField(default=list, blank=True)
    functional_requirements = models.TextField(blank=True, default="")
    features_to_implement = models.JSONField(default=list, blank=True)
    expected_output = models.TextField(blank=True, default="")
    reference_materials = models.JSONField(default=list, blank=True)
    github_instructions = models.TextField(blank=True, default="")
    submission_requirements = models.TextField(blank=True, default="")
    evaluation_criteria = models.TextField(blank=True, default="")
    is_template = models.BooleanField(default=True, db_index=True)
    start_date = models.DateField(null=True, blank=True)
    duration_days = models.PositiveIntegerField(default=15)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="active", db_index=True)
    created_by = models.ForeignKey(
        InternProfile,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="created_intern_projects",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return self.name


class ProjectDailyTask(models.Model):
    """A single day's task inside a project (Day 01, Day 02, ...)."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    project = models.ForeignKey(
        InternProject,
        on_delete=models.CASCADE,
        related_name="daily_tasks",
    )
    day_number = models.PositiveIntegerField(db_index=True)
    title = models.CharField(max_length=255)
    instructions = models.TextField()
    expected_deliverables = models.TextField(blank=True, default="")
    reference_links = models.JSONField(default=list, blank=True)
    points_reward = models.PositiveIntegerField(default=25)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["day_number", "created_at"]

    def __str__(self):
        return f"{self.project.name} - Day {self.day_number:02d}: {self.title}"


class ProjectTaskChecklist(models.Model):
    """Checklist sub-items belonging to a ProjectDailyTask."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    task = models.ForeignKey(
        ProjectDailyTask,
        on_delete=models.CASCADE,
        related_name="checklist_items",
    )
    title = models.CharField(max_length=255)
    order_index = models.PositiveIntegerField(default=1)
    is_required = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["order_index", "created_at"]


class ProjectAssignment(models.Model):
    """Independent assignment of an InternProject to a specific intern."""

    STATUS_CHOICES = [
        ("active", "Active"),
        ("paused", "Paused"),
        ("completed", "Completed"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    project = models.ForeignKey(
        InternProject,
        on_delete=models.CASCADE,
        related_name="assignments",
    )
    intern = models.ForeignKey(
        InternProfile,
        on_delete=models.CASCADE,
        related_name="project_assignments",
    )
    assigned_date = models.DateField(default=timezone.localdate)
    start_date = models.DateField(null=True, blank=True)
    due_date = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="active", db_index=True)
    github_repo_url = models.URLField(blank=True, default="")
    live_url = models.URLField(blank=True, default="")
    submission_notes = models.TextField(blank=True, default="")
    submitted_final_at = models.DateTimeField(null=True, blank=True)
    assigned_by = models.ForeignKey(
        InternProfile,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="issued_project_assignments",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = [("project", "intern")]
        ordering = ["-created_at"]


class ProjectTaskProgress(models.Model):
    """Per-assignment, per-day unlock and workflow status record."""

    STATUS_CHOICES = [
        ("locked", "Locked"),
        ("unlocked", "Unlocked"),
        ("in_progress", "In Progress"),
        ("submitted", "Submitted"),
        ("under_review", "Under Review"),
        ("changes_requested", "Changes Requested"),
        ("rejected", "Rejected"),
        ("approved", "Approved"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    assignment = models.ForeignKey(
        ProjectAssignment,
        on_delete=models.CASCADE,
        related_name="task_progress",
    )
    task = models.ForeignKey(
        ProjectDailyTask,
        on_delete=models.CASCADE,
        related_name="intern_progress",
    )
    is_unlocked = models.BooleanField(default=False, db_index=True)
    status = models.CharField(max_length=24, choices=STATUS_CHOICES, default="locked", db_index=True)
    completed_checklist_ids = models.JSONField(default=list, blank=True)
    unlocked_at = models.DateTimeField(null=True, blank=True)
    unlocked_by = models.ForeignKey(
        InternProfile,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="unlocked_project_tasks",
    )
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = [("assignment", "task")]
        ordering = ["task__day_number"]


class ProjectTaskSubmission(models.Model):
    """Intern work submission for an unlocked ProjectDailyTask."""

    STATUS_CHOICES = [
        ("submitted", "Submitted"),
        ("under_review", "Under Review"),
        ("changes_requested", "Changes Requested"),
        ("rejected", "Rejected"),
        ("approved", "Approved"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    assignment = models.ForeignKey(
        ProjectAssignment,
        on_delete=models.CASCADE,
        related_name="submissions",
    )
    task = models.ForeignKey(
        ProjectDailyTask,
        on_delete=models.CASCADE,
        related_name="submissions",
    )
    intern = models.ForeignKey(
        InternProfile,
        on_delete=models.CASCADE,
        related_name="project_task_submissions",
    )
    work_summary = models.TextField()
    reference_urls = models.JSONField(default=list, blank=True)
    completed_checklist_ids = models.JSONField(default=list, blank=True)
    status = models.CharField(max_length=24, choices=STATUS_CHOICES, default="submitted", db_index=True)
    admin_feedback = models.TextField(blank=True, default="")
    points_awarded = models.IntegerField(default=0)
    reviewed_by = models.ForeignKey(
        InternProfile,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="reviewed_project_submissions",
    )
    submitted_at = models.DateTimeField(auto_now_add=True, db_index=True)
    reviewed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-submitted_at"]


class ProjectSubmissionAttachment(models.Model):
    """Multiple screenshot evidence attachments for a ProjectTaskSubmission."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    submission = models.ForeignKey(
        ProjectTaskSubmission,
        on_delete=models.CASCADE,
        related_name="attachments",
    )
    media_asset = models.ForeignKey(
        InternMediaAsset,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="project_attachments",
    )
    file_url = models.CharField(max_length=500)
    filename = models.CharField(max_length=255, blank=True, default="")
    content_type = models.CharField(max_length=100, blank=True, default="image/png")
    size_bytes = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at"]


# -----------------------------------------------------------------------------
# LMS & PERFORMANCE MANAGEMENT: STACKS, LEARNING LIBRARY, CODING BANK,
# DAY-WISE PLANNER, LINKEDIN ACTIVITIES & DAILY SCREENSHOT SUBMISSIONS
# -----------------------------------------------------------------------------
class TechnologyStack(models.Model):
    """Reusable technology stack (e.g., Python Development, Data Science, Web Development)."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=160)
    slug = models.SlugField(max_length=180, unique=True)
    description = models.TextField(blank=True, default="")
    icon = models.CharField(max_length=60, blank=True, default="layers")
    order_index = models.PositiveIntegerField(default=1, db_index=True)
    is_active = models.BooleanField(default=True, db_index=True)
    created_by = models.ForeignKey(
        InternProfile,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="created_tech_stacks",
    )
    updated_by = models.ForeignKey(
        InternProfile,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="updated_tech_stacks",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["order_index", "name"]

    def __str__(self):
        return self.name


class StackCategory(models.Model):
    """Hierarchical category / subcategory inside a TechnologyStack."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    stack = models.ForeignKey(
        TechnologyStack,
        on_delete=models.CASCADE,
        related_name="categories",
    )
    parent = models.ForeignKey(
        "self",
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="subcategories",
    )
    name = models.CharField(max_length=180)
    slug = models.SlugField(max_length=200)
    description = models.TextField(blank=True, default="")
    order_index = models.PositiveIntegerField(default=1, db_index=True)
    is_active = models.BooleanField(default=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["order_index", "name"]
        unique_together = [("stack", "slug")]

    def __str__(self):
        return f"{self.stack.name} / {self.name}"


class LearningModule(models.Model):
    """Centralized reusable learning module linked to a stack/category and optional existing practice module."""

    DIFFICULTY_CHOICES = [
        ("beginner", "Beginner"),
        ("intermediate", "Intermediate"),
        ("advanced", "Advanced"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    stack = models.ForeignKey(
        TechnologyStack,
        on_delete=models.CASCADE,
        related_name="learning_modules",
    )
    category = models.ForeignKey(
        StackCategory,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="learning_modules",
    )
    title = models.CharField(max_length=220)
    slug = models.SlugField(max_length=240, unique=True)
    description = models.TextField(blank=True, default="")
    learning_objectives = models.JSONField(default=list, blank=True)
    video_url = models.URLField(blank=True, default="")
    text_explanation = models.TextField(blank=True, default="")
    code_examples = models.JSONField(default=list, blank=True)
    notes = models.TextField(blank=True, default="")
    downloadable_resources = models.JSONField(default=list, blank=True)
    practice_questions = models.JSONField(default=list, blank=True)
    coding_exercises = models.JSONField(default=list, blank=True)
    estimated_minutes = models.PositiveIntegerField(default=45)
    difficulty_level = models.CharField(
        max_length=20, choices=DIFFICULTY_CHOICES, default="beginner", db_index=True
    )
    linked_practice_module = models.ForeignKey(
        InternModule,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="linked_learning_modules",
    )
    linked_practice_chapter = models.ForeignKey(
        InternChapter,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="linked_learning_modules",
    )
    order_index = models.PositiveIntegerField(default=1, db_index=True)
    is_active = models.BooleanField(default=True, db_index=True)
    created_by = models.ForeignKey(
        InternProfile,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="created_learning_modules",
    )
    updated_by = models.ForeignKey(
        InternProfile,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="updated_learning_modules",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["order_index", "title"]

    def __str__(self):
        return self.title


class CodingProblem(models.Model):
    """Reusable coding problem in the Daily Coding Problem Bank."""

    DIFFICULTY_CHOICES = [
        ("easy", "Easy"),
        ("medium", "Medium"),
        ("hard", "Hard"),
    ]
    SKILL_LEVEL_CHOICES = [
        ("beginner", "Beginner"),
        ("intermediate", "Intermediate"),
        ("advanced", "Advanced"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    stack = models.ForeignKey(
        TechnologyStack,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="coding_problems",
    )
    language = models.CharField(max_length=60, default="Python", db_index=True)
    topic = models.CharField(max_length=120, default="Fundamentals", db_index=True)
    title = models.CharField(max_length=220)
    slug = models.SlugField(max_length=240, unique=True)
    problem_statement = models.TextField()
    input_description = models.TextField(blank=True, default="")
    output_description = models.TextField(blank=True, default="")
    constraints = models.TextField(blank=True, default="")
    sample_input = models.TextField(blank=True, default="")
    sample_output = models.TextField(blank=True, default="")
    explanation = models.TextField(blank=True, default="")
    expected_solution_requirements = models.TextField(blank=True, default="")
    difficulty_level = models.CharField(
        max_length=20, choices=DIFFICULTY_CHOICES, default="easy", db_index=True
    )
    skill_level = models.CharField(
        max_length=20, choices=SKILL_LEVEL_CHOICES, default="beginner", db_index=True
    )
    points_reward = models.PositiveIntegerField(default=10)
    is_active = models.BooleanField(default=True, db_index=True)
    created_by = models.ForeignKey(
        InternProfile,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="created_coding_problems",
    )
    updated_by = models.ForeignKey(
        InternProfile,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="updated_coding_problems",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"[{self.language} · {self.difficulty_level}] {self.title}"


class DailyProblemSet(models.Model):
    """Named reusable bundle of coding problems (e.g., Day 03 – Python Coding Problems)."""

    SKILL_LEVEL_CHOICES = [
        ("beginner", "Beginner"),
        ("intermediate", "Intermediate"),
        ("advanced", "Advanced"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=200)
    stack = models.ForeignKey(
        TechnologyStack,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="problem_sets",
    )
    skill_level = models.CharField(max_length=20, choices=SKILL_LEVEL_CHOICES, default="beginner")
    description = models.TextField(blank=True, default="")
    problems = models.ManyToManyField(CodingProblem, blank=True, related_name="problem_sets")
    created_by = models.ForeignKey(
        InternProfile,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="created_problem_sets",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]


class StudentStackAssignment(models.Model):
    """Individual student's technology stack enrollment, skill level, start date and duration."""

    SKILL_LEVEL_CHOICES = [
        ("beginner", "Beginner"),
        ("intermediate", "Intermediate"),
        ("advanced", "Advanced"),
    ]
    STATUS_CHOICES = [
        ("active", "Active"),
        ("paused", "Paused"),
        ("completed", "Completed"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    intern = models.OneToOneField(
        InternProfile,
        on_delete=models.CASCADE,
        related_name="stack_assignment",
    )
    stack = models.ForeignKey(
        TechnologyStack,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="student_assignments",
    )
    skill_level = models.CharField(max_length=20, choices=SKILL_LEVEL_CHOICES, default="beginner")
    start_date = models.DateField(default=timezone.localdate)
    duration_days = models.PositiveIntegerField(default=30)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="active")
    assigned_by = models.ForeignKey(
        InternProfile,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="issued_stack_assignments",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)


class StudentLearningAssignment(models.Model):
    """Assigns a LearningModule to an individual student with optional deadline/day."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    intern = models.ForeignKey(
        InternProfile,
        on_delete=models.CASCADE,
        related_name="learning_assignments",
    )
    learning_module = models.ForeignKey(
        LearningModule,
        on_delete=models.CASCADE,
        related_name="student_assignments",
    )
    due_date = models.DateField(null=True, blank=True)
    day_number = models.PositiveIntegerField(null=True, blank=True)
    assigned_by = models.ForeignKey(
        InternProfile,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="issued_learning_assignments",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = [("intern", "learning_module")]
        ordering = ["day_number", "created_at"]


class LearningModuleProgress(models.Model):
    """Independent per-student completion tracking for a LearningModule."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    intern = models.ForeignKey(
        InternProfile,
        on_delete=models.CASCADE,
        related_name="learning_progress",
    )
    learning_module = models.ForeignKey(
        LearningModule,
        on_delete=models.CASCADE,
        related_name="student_progress",
    )
    is_opened = models.BooleanField(default=False)
    opened_at = models.DateTimeField(null=True, blank=True)
    learning_completed = models.BooleanField(default=False)
    practice_completed = models.BooleanField(default=False)
    quiz_score = models.IntegerField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = [("intern", "learning_module")]


class DailyScheduleDay(models.Model):
    """Day-wise personalized internship schedule record for an individual student."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    intern = models.ForeignKey(
        InternProfile,
        on_delete=models.CASCADE,
        related_name="daily_schedule_days",
    )
    day_number = models.PositiveIntegerField(db_index=True)
    scheduled_date = models.DateField(null=True, blank=True, db_index=True)
    title = models.CharField(max_length=220, blank=True, default="")
    learning_duration_minutes = models.PositiveIntegerField(default=120)
    start_time = models.CharField(max_length=16, blank=True, default="")
    end_time = models.CharField(max_length=16, blank=True, default="")
    timing_note = models.CharField(max_length=160, blank=True, default="")
    syllabus_subject = models.ForeignKey(
        InternModule,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="scheduled_days",
    )
    syllabus_chapters = models.ManyToManyField(
        InternChapter,
        blank=True,
        related_name="scheduled_day_chapters",
    )
    learning_modules = models.ManyToManyField(
        LearningModule,
        blank=True,
        related_name="scheduled_days",
    )
    linked_practice_chapter = models.ForeignKey(
        InternChapter,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="scheduled_days",
    )
    coding_problems = models.ManyToManyField(
        CodingProblem,
        blank=True,
        related_name="scheduled_days",
    )
    project_assignment = models.ForeignKey(
        ProjectAssignment,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="scheduled_days",
    )
    project_task = models.ForeignKey(
        ProjectDailyTask,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="scheduled_days",
    )
    custom_task_title = models.CharField(max_length=220, blank=True, default="")
    custom_task_instructions = models.TextField(blank=True, default="")
    linkedin_required = models.BooleanField(default=False)
    linkedin_prompt = models.TextField(
        blank=True,
        default="Share today's key technical takeaway on LinkedIn and attach the post URL.",
    )
    screenshot_required = models.BooleanField(default=True)
    requires_approval = models.BooleanField(default=True)
    is_active = models.BooleanField(default=True)
    deadline_at = models.DateTimeField(null=True, blank=True)
    created_by = models.ForeignKey(
        InternProfile,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="created_schedule_days",
    )
    updated_by = models.ForeignKey(
        InternProfile,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="updated_schedule_days",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = [("intern", "day_number")]
        ordering = ["day_number"]


class StudentProblemProgress(models.Model):
    """Per-student coding problem assignment with separate self-declared and admin-verified flags."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    intern = models.ForeignKey(
        InternProfile,
        on_delete=models.CASCADE,
        related_name="coding_problem_progress",
    )
    problem = models.ForeignKey(
        CodingProblem,
        on_delete=models.CASCADE,
        related_name="student_progress",
    )
    day_number = models.PositiveIntegerField(null=True, blank=True, db_index=True)
    due_date = models.DateField(null=True, blank=True)
    is_self_solved = models.BooleanField(default=False, db_index=True)
    self_solved_at = models.DateTimeField(null=True, blank=True)
    solution_notes = models.TextField(blank=True, default="")
    solution_url = models.URLField(blank=True, default="")
    is_admin_verified = models.BooleanField(default=False, db_index=True)
    verified_by = models.ForeignKey(
        InternProfile,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="verified_coding_problems",
    )
    verified_at = models.DateTimeField(null=True, blank=True)
    admin_feedback = models.TextField(blank=True, default="")
    points_awarded = models.IntegerField(default=0)
    assigned_by = models.ForeignKey(
        InternProfile,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="assigned_coding_problems",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = [("intern", "problem")]
        ordering = ["day_number", "-created_at"]


class LinkedInActivitySubmission(models.Model):
    """Day-wise LinkedIn learning share records with admin verification workflow."""

    STATUS_CHOICES = [
        ("pending_review", "Pending Review"),
        ("under_review", "Under Review"),
        ("approved", "Approved"),
        ("rejected", "Rejected"),
        ("resubmission_required", "Resubmission Required"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    intern = models.ForeignKey(
        InternProfile,
        on_delete=models.CASCADE,
        related_name="linkedin_submissions",
    )
    schedule_day = models.ForeignKey(
        DailyScheduleDay,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="linkedin_submissions",
    )
    day_number = models.PositiveIntegerField(default=1, db_index=True)
    learning_summary = models.TextField()
    post_url = models.URLField(max_length=500)
    additional_notes = models.TextField(blank=True, default="")
    status = models.CharField(
        max_length=30, choices=STATUS_CHOICES, default="pending_review", db_index=True
    )
    admin_feedback = models.TextField(blank=True, default="")
    points_awarded = models.IntegerField(default=0)
    reviewed_by = models.ForeignKey(
        InternProfile,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="reviewed_linkedin_submissions",
    )
    submitted_at = models.DateTimeField(auto_now_add=True, db_index=True)
    reviewed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-submitted_at"]


class DailyWorkSubmission(models.Model):
    """End-of-day evidence screenshot submission tied to student + internship day (never overwrites history)."""

    STATUS_CHOICES = [
        ("pending_review", "Pending Review"),
        ("under_review", "Under Review"),
        ("approved", "Approved"),
        ("rejected", "Rejected"),
        ("resubmission_required", "Resubmission Required"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    intern = models.ForeignKey(
        InternProfile,
        on_delete=models.CASCADE,
        related_name="daily_work_submissions",
    )
    schedule_day = models.ForeignKey(
        DailyScheduleDay,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="work_submissions",
    )
    day_number = models.PositiveIntegerField(default=1, db_index=True)
    learning_summary = models.TextField()
    problems_solved_count = models.PositiveIntegerField(default=0)
    problems_assigned_count = models.PositiveIntegerField(default=0)
    project_work_summary = models.TextField(blank=True, default="")
    linkedin_url = models.URLField(max_length=500, blank=True, default="")
    screenshot_asset = models.ForeignKey(
        InternMediaAsset,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="daily_work_submissions",
    )
    screenshot_url = models.CharField(max_length=500)
    additional_remarks = models.TextField(blank=True, default="")
    status = models.CharField(
        max_length=30, choices=STATUS_CHOICES, default="pending_review", db_index=True
    )
    admin_feedback = models.TextField(blank=True, default="")
    points_awarded = models.IntegerField(default=0)
    reviewed_by = models.ForeignKey(
        InternProfile,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="reviewed_daily_work_submissions",
    )
    submitted_at = models.DateTimeField(auto_now_add=True, db_index=True)
    reviewed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-submitted_at"]
