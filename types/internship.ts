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
  code: string;
  expected_output?: string;
  explanation?: string;
  runnable?: boolean;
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
  simple_explanation?: string[];
  real_world_example?: {
    title: string;
    scenario: string;
    code?: string;
    output?: string;
  };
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
