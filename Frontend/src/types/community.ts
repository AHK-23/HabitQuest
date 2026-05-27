export type VoteType = "upvote" | "downvote";

export type ReportableType =
  | "post"
  | "comment"
  | "user"
  | "forum_thread"
  | "forum_reply"
  | "challenge";

export type ReportReason =
  | "spam"
  | "harassment"
  | "hate_speech"
  | "inappropriate_content"
  | "cheating"
  | "scam"
  | "other";

export type ReportStatus = "pending" | "reviewing" | "resolved" | "rejected";

export interface CommunityUser {
  id: number;
  name: string;
  avatar_url?: string | null;
}

export interface Post {
  id: number;
  user_id: number;
  title?: string | null;

  body?: string;
  content: string;

  image_url?: string | null;

  post_type?: "feed" | "challenge_update" | "announcement";
  status?: "published" | "hidden" | "deleted" | "under_review";

  upvote_count?: number;
  downvote_count?: number;
  comment_count?: number;

  upvotes_count?: number;
  downvotes_count?: number;
  comments_count?: number;

  created_at?: string;
  updated_at?: string;

  user?: CommunityUser;
}

export interface PostComment {
  id: number;
  post_id: number;
  user_id: number;
  parent_comment_id?: number | null;

  body?: string;
  content: string;

  image_url?: string | null;

  status?: "published" | "hidden" | "deleted" | "under_review";

  upvote_count?: number;
  downvote_count?: number;

  upvotes_count?: number;
  downvotes_count?: number;

  replies_count?: number;
  replies?: PostComment[];

  created_at?: string;
  updated_at?: string;

  user?: CommunityUser;
}

export interface PostVote {
  id: number;
  post_id: number;
  user_id: number;
  vote_type: VoteType;
  created_at?: string;
  updated_at?: string;
}

export interface CommentVote {
  id: number;
  comment_id: number;
  user_id: number;
  vote_type: VoteType;
  created_at?: string;
  updated_at?: string;
}

export interface Report {
  id: number;
  reporter_id?: number;
  reporter_user_id?: number;

  reportable_type: ReportableType;
  reportable_id: number;

  reason: ReportReason;
  details?: string | null;

  status: ReportStatus;

  reviewed_by?: number | null;
  reviewed_by_user_id?: number | null;

  reviewed_at?: string | null;
  admin_note?: string | null;

  created_at?: string;
  updated_at?: string;
}

export interface CreatePostRequest {
  title?: string;
  body?: string;
  content?: string;
  image_url?: string | null;
}

export interface CreateCommentRequest {
  post_id: number;
  body?: string;
  content?: string;
  parent_comment_id?: number | null;
  image_url?: string | null;
}

export interface VoteRequest {
  vote_type: VoteType;
}

export interface CreateReportRequest {
  reportable_type: ReportableType;
  reportable_id: number;
  reason: ReportReason;
  details?: string | null;
}