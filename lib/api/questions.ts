import { apiClient } from "./client";
import type {
  QuestionListItem,
  EvaluationResult,
  SubjectItem,
  TopicDetailResponse,
  BookmarkItem,
} from "@/types/question";
import type { MockTestItem } from "@/types/mockTest";

export interface LearningBranch {
  id: string;
  name: string;
  code: string;
  slug: string;
  description: string;
  icon_name: string;
  is_primary?: boolean;
  subjects_count?: number;
  topics_count?: number;
  questions_count?: number;
  paper_code?: string;
  gate_paper_code?: string;
  gate_paper_name?: string;
}

export interface PortalOverviewResponse {
  selected_branch: {
    code: string;
    paper_code: string;
    name: string;
    description?: string;
    subjects_count?: number;
    topics_count?: number;
    questions_count?: number;
  };
  branches: LearningBranch[];
  popular_subjects: SubjectItem[];
  recent_questions: QuestionListItem[];
  stats: {
    total_subjects: number;
    total_topics: number;
    total_questions: number;
    total_pyqs: number;
    total_mock_tests: number;
  };
}

export interface QuestionFiltersMeta {
  subjects: { id: number; name: string; slug: string }[];
  years: number[];
  difficulties: string[];
  types: string[];
}

export interface SubjectDetailResponse extends SubjectItem {
  total_questions?: number;
  total_pyqs?: number;
  recent_pyqs?: QuestionListItem[];
  sample_practice?: QuestionListItem[];
}

/**
 * Fetch homepage & branch dashboard overview in a single call.
 */
export async function fetchPortalOverview(
  branchOrPaper: string = "CS"
): Promise<PortalOverviewResponse> {
  return apiClient<PortalOverviewResponse>("/api/v1/academics/overview/", {
    params: { branch: branchOrPaper },
    cache: "no-store",
  });
}

/**
 * Fetch active academic branches, optionally filtered by GATE paper.
 */
export async function fetchLearningBranches(paperCode?: string): Promise<LearningBranch[]> {
  const params: Record<string, string> = {};
  if (paperCode) params.paper_code = paperCode;
  return apiClient<LearningBranch[]>("/api/v1/learning/branches/", {
    params,
    cache: "no-store",
  });
}

/**
 * Fetch all syllabus subjects with nested topics and counts, strictly scoped to branch/paper.
 */
export async function fetchSubjects(paper: string = "CS", branch?: string): Promise<SubjectItem[]> {
  const params: Record<string, string> = {};
  if (paper) params.paper = paper;
  if (branch) params.branch = branch;
  return apiClient<SubjectItem[]>("/api/v1/learning/subjects/", {
    params,
    cache: "no-store",
  });
}

/**
 * Fetch single subject details including syllabus topics and question previews.
 */
export async function fetchSubjectDetail(slug: string): Promise<SubjectDetailResponse> {
  return apiClient<SubjectDetailResponse>(`/api/v1/academics/subjects/${slug}/`, {
    cache: "no-store",
  });
}

/**
 * Fetch dedicated learning notes for a single published topic.
 */
export async function fetchTopicDetail(
  subjectSlug: string,
  topicSlug: string
): Promise<TopicDetailResponse> {
  return apiClient<TopicDetailResponse>(
    `/api/v1/learning/topics/${subjectSlug}/${topicSlug}/`,
    {
      cache: "no-store",
    }
  );
}

/**
 * Toggle completion check for a syllabus topic.
 */
export async function toggleTopicCompletion(
  topicId: number
): Promise<{ success: boolean; is_completed: boolean }> {
  return apiClient<{ success: boolean; is_completed: boolean }>(
    `/api/v1/academics/topics/${topicId}/toggle-completion/`,
    {
      method: "POST",
    }
  );
}

/**
 * Fetch available filter options (subjects, years, difficulties, types) for a branch.
 */
export async function fetchQuestionFiltersMeta(params: {
  branch?: string;
  is_pyq?: boolean;
} = {}): Promise<QuestionFiltersMeta> {
  const queryParams: Record<string, string | boolean> = {};
  if (params.branch) queryParams.branch = params.branch;
  if (params.is_pyq !== undefined) queryParams.is_pyq = params.is_pyq;
  return apiClient<QuestionFiltersMeta>("/api/v1/questions/filters/", {
    params: queryParams,
    cache: "no-store",
  });
}

/**
 * Fetch questions for practice or PYQ archive with branch-scoped filters.
 */
export async function fetchPracticeQuestions(params: {
  branch?: string;
  paper?: string;
  subject?: string;
  topic?: string;
  type?: string;
  difficulty?: string;
  is_pyq?: boolean;
  year?: number;
  search?: string;
  sort?: string;
  limit?: number;
} = {}): Promise<QuestionListItem[]> {
  const queryParams: Record<string, string | number | boolean> = {};

  if (params.branch) queryParams.branch = params.branch;
  if (params.paper) queryParams.paper = params.paper;
  if (params.subject) queryParams.subject = params.subject;
  if (params.topic) queryParams.topic = params.topic;
  if (params.type && params.type !== "ALL") queryParams.type = params.type;
  if (params.difficulty && params.difficulty !== "ALL") queryParams.difficulty = params.difficulty;
  if (params.is_pyq !== undefined) queryParams.is_pyq = params.is_pyq;
  if (params.year) queryParams.year = params.year;
  if (params.search) queryParams.search = params.search;
  if (params.sort) queryParams.sort = params.sort;
  if (params.limit) queryParams.limit = params.limit;

  return apiClient<QuestionListItem[]>("/api/v1/questions/practice/", {
    params: queryParams,
    cache: "no-store",
  });
}

/**
 * Fetch mock tests scoped to branch/paper and optional category.
 */
export async function fetchMockTests(params: {
  branch?: string;
  type?: string;
} = {}): Promise<MockTestItem[]> {
  const queryParams: Record<string, string> = {};
  if (params.branch) queryParams.branch = params.branch;
  if (params.type && params.type !== "All") queryParams.type = params.type;
  return apiClient<MockTestItem[]>("/api/v1/mock-tests/", {
    params: queryParams,
    cache: "no-store",
  });
}

/**
 * Submit student answer to Django for server-side evaluation.
 */
export async function submitQuestionAnswer(
  questionId: string,
  selectedAnswer: unknown,
  timeTakenSeconds: number = 0
): Promise<EvaluationResult> {
  return apiClient<EvaluationResult>(`/api/v1/questions/${questionId}/submit/`, {
    method: "POST",
    body: JSON.stringify({
      selected_answer: selectedAnswer,
      time_taken_seconds: timeTakenSeconds,
    }),
  });
}

/**
 * Toggle bookmark on a question.
 */
export async function toggleQuestionBookmark(
  questionId: string
): Promise<{ success: boolean; is_bookmarked: boolean }> {
  return apiClient<{ success: boolean; is_bookmarked: boolean }>(
    `/api/v1/questions/${questionId}/bookmark/`,
    {
      method: "POST",
    }
  );
}

/**
 * Fetch all bookmarked questions saved by the student.
 */
export async function fetchBookmarkedQuestions(): Promise<BookmarkItem[]> {
  return apiClient<BookmarkItem[]>("/api/v1/questions/bookmarks/", {
    cache: "no-store",
  });
}
