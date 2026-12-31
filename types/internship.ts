export type InternRole = "student" | "admin";

export interface InternUser {
  id: string;
  username: string;
  role: InternRole;
  full_name: string;
  email: string;
  track: string;
  batch: string;
  phone: string;
  total_points: number;
  is_active: boolean;
  last_login_at: string | null;
  created_at: string;
}

export interface InternCodeSnippet {
  title: string;
  language: string;
  filename?: string;
  folder_path?: string;
  code: string;
  expected_output?: string;
  explanation?: string;
  runnable?: boolean;
}

export interface InternTerminalCommand {
  title: string;
  command: string;
  folder?: string;
  explanation?: string;
  expected_output?: string;
}

export interface InternInterviewQA {
  question: string;
  answer: string;
}

export interface InternLearningResource {
  title: string;
  url: string;
  description?: string;
}

export interface InternVisualScreenScene {
  kind: "desktop_folder" | "vscode" | "browser" | "excel";
  folder_name?: string;
  ribbon_active_tab?: string;
  ribbon_buttons?: Array<{ label: string; hot?: boolean; pin?: number }>;
  active_cell?: string;
  formula_bar?: string;
  sheet_tabs?: string[];
  excel_columns?: string[];
  excel_rows?: Array<{
    row_num: number;
    cells: Array<{
      text: string;
      hot?: boolean;
      pin?: number;
      header?: boolean;
      badge?: "ok" | "warn" | "info";
    }>;
  }>;
  excel_dialog?: {
    title: string;
    items: Array<{ label: string; value?: string; checked?: boolean; hot?: boolean; pin?: number }>;
    action_label?: string;
  };
  pivot_pane?: {
    filters?: string[];
    columns?: string[];
    rows?: string[];
    values?: string[];
  };
  pq_steps?: string[];
  excel_chart?: {
    title: string;
    bars: Array<{ label: string; value: string; pct: number }>;
  };
  menu_highlight?: string;
  dropdown_items?: Array<{ label: string; shortcut?: string; hot?: boolean }>;
  dropdown_pos?: "file" | "terminal";
  trust_modal_folder?: string;
  command_palette?: {
    query: string;
    options: Array<{ label: string; hot?: boolean }>;
  };
  explorer_root?: string;
  explorer_empty?: boolean;
  explorer_files?: Array<{
    name: string;
    indent?: number;
    hot?: boolean;
    folder?: boolean;
  }>;
  open_tab?: string;
  code_lines?: string[];
  terminal_lines?: Array<{
    text: string;
    tone?: "cmd" | "ok" | "err" | "normal";
  }>;
  status_python?: string;
  url?: string;
  tab_title?: string;
  body_preview?: {
    heading?: string;
    subtitle?: string;
    flash?: { text: string; kind: "success" | "error" };
    badges?: string[];
    bullets?: string[];
    form_fields?: Array<{ label: string; placeholder?: string; value?: string }>;
    submit_label?: string;
    table_headers?: string[];
    table_rows?: string[][];
    raw_lines?: string[];
  };
}

export interface InternWalkthroughStep {
  step_number: number;
  title: string;
  bullets: string[];
  detail_notes?: string[];
  before_after?: {
    title?: string;
    before_title: string;
    before_items: string[];
    after_title: string;
    after_items: string[];
    why_it_matters?: string;
  };
  command_or_code?: string;
  video?: {
    url: string;
    title?: string;
    caption?: string;
  };
  screen?: InternVisualScreenScene;
  success_check?: string;
  warning_tip?: string;
}

export interface InternCodeBreakdownPart {
  title?: string;
  code: string;
  points: Array<{ token: string; meaning: string }>;
  analogy?: string;
}

export interface InternScreenWalkthrough {
  intro_title: string;
  intro_subtitle: string;
  prereq_note?: string;
  disclaimer?: string;
  steps: InternWalkthroughStep[];
  code_flow?: string;
  code_parts?: InternCodeBreakdownPart[];
  try_yourself?: string[];
  submit_tip?: string;
}

export interface InternScreenshotItem {
  url: string;
  title: string;
  caption: string;
  annotation?: string;
}

export interface InternPracticeActivity {
  id: string;
  type: "reflection" | "code" | "predict";
  title: string;
  prompt: string;
  starter_code?: string;
  expected_output?: string;
  solution_hint?: string;
}

export interface InternLessonData {
  project_milestone?: string;
  topics_covered?: string[];
  simple_explanation?: string[];
  real_world_example?: {
    title: string;
    scenario: string;
    code?: string;
    output?: string;
  };
  terminal_commands?: InternTerminalCommand[];
  interview_questions?: InternInterviewQA[];
  learning_resources?: InternLearningResource[];
  visual_diagram?: {
    type: string;
    title: string;
    caption?: string;
    elements?: Array<string | number>;
    label?: string;
    input_values?: number[];
    operator?: string;
    output_values?: number[];
    verified_terminal?: string;
  };
  comparison_table?: {
    headers: string[];
    rows: string[][];
  };
  important_notes?: string[];
  screenshots?: InternScreenshotItem[];
  practice_activities?: InternPracticeActivity[];
  screen_walkthrough?: InternScreenWalkthrough;
}

export interface InternChapterMcq {
  question: string;
  options: string[];
  correct_index: number;
  explanation: string;
}

export interface InternCodingChallenge {
  id: string;
  title: string;
  prompt: string;
  starter_code: string;
  test_code: string;
  hint: string;
}

export interface InternAssessmentData {
  title?: string;
  next_module_slug?: string;
  next_module_title?: string;
  mcqs?: InternChapterMcq[];
  coding_challenges?: InternCodingChallenge[];
}

export interface InternAssessmentAttempt {
  quiz_score: number;
  quiz_total: number;
  quiz_answers: Record<string, number>;
  passed_challenges: string[];
  completed_at: string | null;
}

export interface InternCommonError {
  error: string;
  cause: string;
  fix: string;
}

export interface InternStepSubmissionItem {
  id: string;
  intern?: string;
  intern_name?: string;
  intern_username?: string;
  intern_email?: string;
  step?: string;
  step_title?: string;
  step_order?: number;
  step_points_reward?: number;
  chapter_title?: string;
  module_title?: string;
  screenshot_url: string;
  description: string;
  status: "pending" | "approved" | "rejected";
  admin_feedback: string;
  points_awarded: number;
  reviewed_by_name: string | null;
  submitted_at: string;
  reviewed_at: string | null;
}

export interface InternStepItem {
  id: string;
  chapter_id: string;
  title: string;
  order_index: number;
  points_reward: number;
  learning_objective: string;
  practical_instructions: string;
  step_by_step_guide: string[];
  code_snippets: InternCodeSnippet[];
  ide_instructions: string;
  expected_output: string;
  common_errors: InternCommonError[];
  lesson_data?: InternLessonData;
  is_unlocked: boolean;
  is_completed: boolean;
  status: "locked" | "unlocked" | "pending" | "approved" | "rejected";
  latest_submission: InternStepSubmissionItem | null;
  submission_history: InternStepSubmissionItem[];
}

export interface InternChapterItem {
  id: string;
  title: string;
  slug: string;
  summary: string;
  order_index: number;
  unlock_steps?: boolean;
  total_steps: number;
  completed_steps: number;
  scheduled_days?: Array<{
    day_number: number;
    scheduled_date: string | null;
    start_time: string;
    end_time: string;
    learning_duration_minutes: number;
    timing_note: string;
  }>;
  assessment_data?: InternAssessmentData;
  assessment_attempt?: InternAssessmentAttempt | null;
  steps: InternStepItem[];
}

export interface InternModuleCurriculum {
  id: string;
  title: string;
  slug: string;
  description: string;
  track: string;
  order_index: number;
  estimated_hours: number;
  total_steps: number;
  completed_steps: number;
  progress_percentage: number;
  scheduled_days?: Array<{
    day_number: number;
    scheduled_date: string | null;
    start_time: string;
    end_time: string;
    learning_duration_minutes: number;
    timing_note: string;
  }>;
  chapters: InternChapterItem[];
}

export interface InternTaskSubmissionItem {
  id: string;
  task: string;
  task_title: string;
  task_points_reward?: number;
  intern: string;
  intern_name: string;
  intern_username?: string;
  intern_email?: string;
  screenshot_url: string;
  notes: string;
  status: "pending" | "approved" | "rejected";
  admin_feedback: string;
  points_awarded: number;
  reviewed_by_name: string | null;
  submitted_at: string;
  reviewed_at: string | null;
}

export interface InternDailyTaskItem {
  id: string;
  title: string;
  instructions: string;
  due_date: string | null;
  points_reward: number;
  status: "not_submitted" | "pending" | "approved" | "rejected";
  latest_submission: InternTaskSubmissionItem | null;
  submission_history?: InternTaskSubmissionItem[];
}

export interface InternActivityItem {
  id: string;
  type: "step_submission" | "task_submission" | "points";
  title: string;
  status: string;
  feedback: string;
  points: number;
  timestamp: string;
}

export interface InternStudentDashboardResponse {
  intern: InternUser;
  metrics: {
    total_points: number;
    current_rank: number | null;
    total_interns: number;
    completed_steps: number;
    total_steps: number;
    overall_progress: number;
    completed_tasks: number;
    total_tasks: number;
    pending_submissions: number;
  };
  modules: Array<{
    id: string;
    title: string;
    slug: string;
    description: string;
    track: string;
    estimated_hours: number;
    total_steps: number;
    completed_steps: number;
    progress_percentage: number;
    chapters_count: number;
  }>;
  daily_tasks: InternDailyTaskItem[];
  recent_activity: InternActivityItem[];
}

export interface LeaderboardEntry {
  rank: number;
  intern_id: string;
  username: string;
  full_name: string;
  track: string;
  batch: string;
  points: number;
  overall_points: number;
  approved_steps: number;
}

export interface PointsTransactionItem {
  id: string;
  intern: string;
  intern_name: string;
  intern_username: string;
  amount: number;
  reason: string;
  source_type: string;
  reference_id: string;
  awarded_by_name: string;
  created_at: string;
}

// -----------------------------------------------------------------------------
// PROJECT-BASED DAILY TASK MANAGEMENT TYPES
// -----------------------------------------------------------------------------
export type ProjectTaskStatus =
  | "locked"
  | "unlocked"
  | "in_progress"
  | "submitted"
  | "under_review"
  | "changes_requested"
  | "rejected"
  | "approved";

export interface ProjectReferenceLink {
  label: string;
  url: string;
}

export interface ProjectTaskChecklistItem {
  id: string;
  title: string;
  order_index: number;
  is_required: boolean;
}

export interface ProjectDailyTaskAdmin {
  id: string;
  project: string;
  day_number: number;
  title: string;
  instructions: string;
  expected_deliverables: string;
  reference_links: ProjectReferenceLink[];
  points_reward: number;
  checklist_items: ProjectTaskChecklistItem[];
  created_at: string;
  updated_at: string;
}

export interface ProjectSubmissionAttachmentItem {
  id: string;
  file_url: string;
  filename: string;
  content_type: string;
  size_bytes: number;
  created_at: string;
}

export interface ProjectNextDayContext {
  task_id: string;
  day_number: number;
  title: string;
  is_unlocked: boolean;
  status: ProjectTaskStatus;
}

export interface ProjectTaskSubmissionItem {
  id: string;
  assignment: string;
  task: string;
  intern: string;
  intern_name: string;
  intern_username: string;
  project_id: string;
  project_name: string;
  day_number: number;
  task_title: string;
  task_points_reward: number;
  work_summary: string;
  reference_urls: string[];
  completed_checklist_ids: string[];
  status: "submitted" | "under_review" | "changes_requested" | "rejected" | "approved";
  admin_feedback: string;
  points_awarded: number;
  reviewed_by_name: string | null;
  submitted_at: string;
  reviewed_at: string | null;
  attachments: ProjectSubmissionAttachmentItem[];
  next_day?: ProjectNextDayContext | null;
}

export interface ProjectAssignmentSummary {
  id: string;
  project: string;
  project_name: string;
  intern: string;
  intern_name: string;
  intern_username: string;
  intern_email: string;
  assigned_date: string;
  start_date: string | null;
  status: "active" | "paused" | "completed";
  created_at: string;
  updated_at: string;
  total_days: number;
  completed_days: number;
  pending_days: number;
  locked_days: number;
  submitted_tasks: number;
  rejected_tasks: number;
  progress_percentage: number;
  current_day: {
    task_id: string;
    day_number: number;
    title: string;
    status: ProjectTaskStatus;
    is_unlocked: boolean;
  } | null;
}

export interface ProjectFolderItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  color: string;
  order_index: number;
  is_active: boolean;
  projects_count: number;
  created_at: string;
  updated_at: string;
}

export interface InternProjectAdmin {
  id: string;
  folder?: string | null;
  folder_name?: string | null;
  stack?: string | null;
  stack_name?: string | null;
  name: string;
  slug: string;
  difficulty_level?: "beginner" | "intermediate" | "advanced";
  description: string;
  objectives: string;
  required_technologies?: string[];
  functional_requirements?: string;
  features_to_implement?: string[];
  expected_output?: string;
  reference_materials?: Array<{ label: string; url: string }>;
  github_instructions?: string;
  submission_requirements?: string;
  evaluation_criteria?: string;
  is_template?: boolean;
  start_date: string | null;
  duration_days: number;
  status: "active" | "paused" | "archived";
  created_at: string;
  updated_at: string;
  daily_tasks: ProjectDailyTaskAdmin[];
  assignments: ProjectAssignmentSummary[];
  task_count?: number;
  assigned_count?: number;
  pending_reviews?: number;
}

export interface AdminAssignmentTimelineRow {
  progress_id: string;
  task_id: string;
  day_number: number;
  title: string;
  points_reward: number;
  is_unlocked: boolean;
  status: ProjectTaskStatus;
  unlocked_at: string | null;
  unlocked_by_name: string | null;
  completed_checklist_ids: string[];
  checklist_total: number;
  latest_submission: ProjectTaskSubmissionItem | null;
  submissions_count: number;
}

export interface StudentProjectSummary {
  assignment_id: string;
  project_id: string;
  project_name: string;
  project_description: string;
  project_objectives: string;
  project_status: "active" | "paused" | "archived";
  assignment_status: "active" | "paused" | "completed";
  assigned_date: string | null;
  start_date: string | null;
  duration_days: number;
  total_days: number;
  completed_days: number;
  pending_days: number;
  locked_days: number;
  submitted_tasks: number;
  rejected_tasks: number;
  progress_percentage: number;
  current_day: {
    task_id: string;
    day_number: number;
    title: string;
    status: ProjectTaskStatus;
    is_unlocked: boolean;
  } | null;
  upcoming_days?: StudentProjectTimelineItem[];
}

export interface StudentProjectTimelineItem {
  task_id: string;
  day_number: number;
  title: string;
  points_reward: number;
  is_unlocked: boolean;
  status: ProjectTaskStatus;
  unlocked_at: string | null;
}

export interface StudentProjectActiveTask {
  task_id: string;
  day_number: number;
  title: string;
  instructions: string;
  expected_deliverables: string;
  reference_links: ProjectReferenceLink[];
  points_reward: number;
  is_unlocked: boolean;
  status: ProjectTaskStatus;
  unlocked_at: string | null;
  checklist_items: ProjectTaskChecklistItem[];
  completed_checklist_ids: string[];
  can_edit: boolean;
  submissions: ProjectTaskSubmissionItem[];
}

export interface StudentProjectDetailResponse {
  project: {
    assignment_id: string;
    project_id: string;
    name: string;
    difficulty_level?: "beginner" | "intermediate" | "advanced";
    description: string;
    objectives: string;
    required_technologies?: string[];
    functional_requirements?: string;
    features_to_implement?: string[];
    expected_output?: string;
    reference_materials?: Array<{ label: string; url: string }>;
    github_instructions?: string;
    submission_requirements?: string;
    evaluation_criteria?: string;
    github_repo_url?: string;
    live_url?: string;
    submission_notes?: string;
    submitted_final_at?: string | null;
    project_status: "active" | "paused" | "archived";
    assignment_status: "active" | "paused" | "completed";
    assigned_date: string | null;
    start_date: string | null;
    duration_days: number;
    total_days: number;
    completed_days: number;
    pending_days: number;
    locked_days: number;
    submitted_tasks: number;
    rejected_tasks: number;
    progress_percentage: number;
    current_day: {
      task_id: string;
      day_number: number;
      title: string;
      status: ProjectTaskStatus;
      is_unlocked: boolean;
    } | null;
  };
  timeline: StudentProjectTimelineItem[];
  active_task: StudentProjectActiveTask | null;
}

// -----------------------------------------------------------------------------
// LMS ECOSYSTEM: STACKS, LEARNING LIBRARY, CODING BANK, PLANNER & REVIEWS
// -----------------------------------------------------------------------------
export interface StackCategoryItem {
  id: string;
  stack: string;
  parent: string | null;
  parent_name: string | null;
  name: string;
  slug: string;
  description: string;
  order_index: number;
  is_active: boolean;
}

export interface TechnologyStackItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  order_index: number;
  is_active: boolean;
  categories: StackCategoryItem[];
  modules_count: number;
  projects_count: number;
  problems_count: number;
}

export interface LearningModuleProgressItem {
  id?: string;
  is_opened: boolean;
  opened_at?: string | null;
  learning_completed: boolean;
  practice_completed: boolean;
  quiz_score: number | null;
  completed_at?: string | null;
}

export interface LearningModuleItem {
  id: string;
  stack: string;
  stack_name: string;
  category: string | null;
  category_name: string | null;
  title: string;
  slug: string;
  description: string;
  learning_objectives: string[];
  video_url: string;
  text_explanation: string;
  code_examples: Array<{ title: string; language?: string; code: string }>;
  notes: string;
  downloadable_resources: Array<{ title: string; url: string; type?: string }>;
  practice_questions: Array<{ question: string; answer?: string }>;
  coding_exercises: Array<{ title: string; prompt: string }>;
  estimated_minutes: number;
  difficulty_level: "beginner" | "intermediate" | "advanced";
  linked_practice_module: string | null;
  linked_practice_module_title: string | null;
  linked_practice_chapter: string | null;
  linked_practice_chapter_title: string | null;
  order_index: number;
  is_active: boolean;
  day_number?: number | null;
  due_date?: string | null;
  progress?: LearningModuleProgressItem | null;
}

export interface CodingProblemItem {
  id: string;
  stack: string | null;
  stack_name: string | null;
  language: string;
  topic: string;
  title: string;
  slug: string;
  problem_statement: string;
  input_description: string;
  output_description: string;
  constraints: string;
  sample_input: string;
  sample_output: string;
  explanation: string;
  expected_solution_requirements: string;
  difficulty_level: "easy" | "medium" | "hard";
  skill_level: "beginner" | "intermediate" | "advanced";
  points_reward: number;
  is_active: boolean;
}

export interface DailyProblemSetItem {
  id: string;
  title: string;
  stack: string | null;
  stack_name: string | null;
  skill_level: "beginner" | "intermediate" | "advanced";
  description: string;
  problems: CodingProblemItem[];
}

export interface StudentProblemProgressItem {
  id: string;
  intern: string;
  intern_name: string;
  intern_username: string;
  problem: string;
  problem_detail: CodingProblemItem;
  day_number: number | null;
  due_date: string | null;
  is_self_solved: boolean;
  self_solved_at: string | null;
  solution_notes: string;
  solution_url: string;
  is_admin_verified: boolean;
  verified_by_name: string | null;
  verified_at: string | null;
  admin_feedback: string;
  points_awarded: number;
}

export interface StudentStackAssignmentItem {
  id: string;
  intern: string;
  stack: string | null;
  stack_name: string | null;
  skill_level: "beginner" | "intermediate" | "advanced";
  start_date: string;
  duration_days: number;
  status: "active" | "paused" | "completed";
}

export interface DailyScheduleDayItem {
  id: string;
  day_number: number;
  scheduled_date: string | null;
  title: string;
  learning_duration_minutes: number;
  start_time: string;
  end_time: string;
  timing_note: string;
  syllabus_subject: {
    id: string;
    title: string;
    slug: string;
    order_index: number;
    estimated_hours: number;
  } | null;
  syllabus_chapters: Array<{
    id: string;
    module_id: string;
    module_title: string;
    title: string;
    summary: string;
    order_index: number;
    total_steps: number;
    completed_steps: number;
  }>;
  learning_modules: LearningModuleItem[];
  linked_practice_chapter: {
    id: string;
    title: string;
    module_id: string;
    module_title: string;
  } | null;
  coding_problems: Array<
    CodingProblemItem & {
      progress_id: string | null;
      problem_id: string;
      is_self_solved: boolean;
      is_admin_verified: boolean;
      solution_notes: string;
      solution_url: string;
      admin_feedback: string;
    }
  >;
  project: {
    assignment_id: string;
    project_id: string;
    project_name: string;
    project_description: string;
    task: {
      task_id: string;
      day_number: number;
      title: string;
      is_unlocked: boolean;
      status: ProjectTaskStatus;
      instructions?: string;
      expected_deliverables?: string;
      reference_links?: ProjectReferenceLink[];
    } | null;
  } | null;
  custom_task_title: string;
  custom_task_instructions: string;
  linkedin_required: boolean;
  linkedin_prompt: string;
  screenshot_required: boolean;
  requires_approval: boolean;
  is_active: boolean;
  deadline_at: string | null;
}

export type ReviewSubmissionStatus =
  | "pending_review"
  | "under_review"
  | "approved"
  | "rejected"
  | "resubmission_required";

export interface LinkedInActivitySubmissionItem {
  id: string;
  intern: string;
  intern_name: string;
  intern_username: string;
  day_number: number;
  learning_summary: string;
  post_url: string;
  additional_notes: string;
  status: ReviewSubmissionStatus;
  admin_feedback: string;
  points_awarded: number;
  reviewed_by_name: string | null;
  submitted_at: string;
  reviewed_at: string | null;
}

export interface DailyWorkSubmissionItem {
  id: string;
  intern: string;
  intern_name: string;
  intern_username: string;
  day_number: number;
  learning_summary: string;
  problems_solved_count: number;
  problems_assigned_count: number;
  project_work_summary: string;
  linkedin_url: string;
  screenshot_url: string;
  additional_remarks: string;
  status: ReviewSubmissionStatus;
  admin_feedback: string;
  points_awarded: number;
  reviewed_by_name: string | null;
  submitted_at: string;
  reviewed_at: string | null;
}

export interface StudentPerformanceStats {
  current_day: number;
  start_date: string | null;
  duration_days: number;
  overall_progress_percentage: number;
  learning: { assigned: number; completed: number; pending: number; practice_completed: number };
  coding: { assigned: number; self_solved: number; admin_verified: number; pending: number };
  projects: {
    assigned_projects: number;
    total_milestones: number;
    completed_milestones: number;
    pending_milestones: number;
    submissions_count: number;
  };
  linkedin: { submitted: number; approved: number; pending: number; rejected: number };
  daily_submissions: {
    total: number;
    approved: number;
    pending: number;
    rejected: number;
    missing: number;
  };
}

export interface AdminLmsOverviewResponse {
  metrics: {
    total_interns: number;
    active_interns: number;
    filtered_interns: number;
    total_stacks: number;
    total_learning_modules: number;
    total_projects: number;
    total_assigned_projects: number;
    total_coding_problems: number;
    todays_assigned_tasks: number;
    pending_daily_submissions: number;
    pending_project_reviews: number;
    pending_linkedin_reviews: number;
    completion_rate: number;
  };
  filters: {
    stacks: Array<{ id: string; name: string }>;
    batches: string[];
    students: Array<{ id: string; full_name: string; username: string; batch: string }>;
  };
}

export interface InternRecordSummaryRow {
  intern_id: string;
  full_name: string;
  username: string;
  email: string;
  track: string;
  batch: string;
  is_active: boolean;
  total_points: number;
  assigned_subjects_count: number;
  assigned_projects_count: number;
  period_summary: {
    scheduled_days: number;
    active_dates_count: number;
    last_active_date: string | null;
    daily_total: number;
    daily_approved: number;
    daily_pending: number;
    project_total: number;
    project_approved: number;
    project_pending: number;
    step_total: number;
    step_approved: number;
    linkedin_count: number;
    points_earned: number;
  };
}

export interface AdminInternRecordsResponse {
  period: "weekly" | "monthly" | "custom";
  start_date: string;
  end_date: string;
  total_interns: number;
  filters: {
    batches: string[];
    tracks: string[];
  };
  records: InternRecordSummaryRow[];
}

export interface InternDatedDayRecord {
  date: string;
  weekday: string;
  is_today: boolean;
  scheduled: Array<{
    day_number: number;
    title: string;
    subject_title: string | null;
    chapters: string[];
    start_time: string;
    end_time: string;
    project_name: string | null;
  }>;
  daily_submissions: Array<{
    id: string;
    day_number: number;
    status: string;
    learning_summary: string;
    project_work_summary: string;
    screenshot_url: string;
    points_awarded: number;
    submitted_at: string;
  }>;
  project_submissions: Array<{
    id: string;
    project_name: string;
    day_number: number;
    task_title: string;
    status: string;
    work_summary: string;
    points_awarded: number;
    attachments: string[];
    submitted_at: string;
  }>;
  step_submissions: Array<{
    id: string;
    module_title: string;
    chapter_title: string;
    step_title: string;
    status: string;
    screenshot_url: string;
    points_awarded: number;
    submitted_at: string;
  }>;
  linkedin_submissions: Array<{
    id: string;
    day_number: number;
    post_url: string;
    learning_summary: string;
    status: string;
    points_awarded: number;
    submitted_at: string;
  }>;
  points_transactions: Array<{
    id: string;
    amount: number;
    reason: string;
    source_type: string;
    created_at: string;
  }>;
  day_points: number;
}

export interface AdminStudentRecordsDetailResponse {
  period: "weekly" | "monthly" | "custom";
  start_date: string;
  end_date: string;
  intern: InternUser;
  assigned_projects: Array<{
    assignment_id: string;
    project_id: string;
    project_name: string;
    folder_name: string | null;
    status: string;
    start_date: string | null;
  }>;
  assigned_subjects: Array<{
    subject_id: string;
    title: string;
  }>;
  totals: {
    scheduled_days: number;
    daily_submissions: number;
    project_submissions: number;
    step_submissions: number;
    linkedin_submissions: number;
    points_earned: number;
  };
  days: InternDatedDayRecord[];
}
