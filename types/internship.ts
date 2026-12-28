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
  total_steps: number;
  completed_steps: number;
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
