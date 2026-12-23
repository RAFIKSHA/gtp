/**
 * Question and Academics Data Contracts
 */

export type QuestionType = "MCQ" | "MSQ" | "NAT";
export type Difficulty = "Easy" | "Medium" | "Hard";

export interface QuestionListItem {
  id: string;
  subject_name: string;
  subject_slug: string;
  topic_name: string;
  topic_slug: string;
  subtopic?: string;
  exam_name?: string;
  paper_set?: string;
  question_number?: number | null;
  question_type: QuestionType;
  statement: string;
  options: string[] | null;
  marks: number;
  negative_mark: number;
  is_pyq: boolean;
  pyq_year: number | null;
  difficulty: Difficulty;
  verification_status?: string;
  is_bookmarked: boolean;
  attempt_status?: "unattempted" | "correct" | "incorrect";
  created_at: string;
}

export interface EvaluationResult {
  success: boolean;
  is_correct: boolean;
  marks_awarded: number;
  correct_answer: any;
  detailed_explanation: string;
  source_reference?: string;
  verification_status?: string;
  subtopic?: string;
  paper_set?: string;
  question_number?: number | null;
  message: string;
  attempt_id: string;
}

export interface TopicDiagram {
  url: string;
  alt: string;
  caption?: string;
}

export interface TopicItem {
  id: number;
  name: string;
  slug: string;
  order_index: number;
  summary?: string;
  concept_notes: string;
  quick_revision?: string;
  diagrams?: TopicDiagram[];
  is_active: boolean;
  is_published?: boolean;
  questions_count: number;
  is_completed?: boolean;
  updated_at?: string;
}

export interface TopicDetailResponse extends TopicItem {
  subject: {
    id: number;
    name: string;
    slug: string;
    code: string;
    branch_code: string | null;
    branch_name: string | null;
    paper_code: string | null;
    total_topics: number;
    completed_topics: number;
  };
  topic_position: number;
  previous_topic: { id: number; name: string; slug: string } | null;
  next_topic: { id: number; name: string; slug: string } | null;
}

export interface SubjectItem {
  id: number;
  name: string;
  slug: string;
  order_index: number;
  description: string;
  icon_name: string;
  topics_count: number;
  topics: TopicItem[];
}

export interface BookmarkItem {
  id: string;
  question: QuestionListItem;
  created_at: string;
}

