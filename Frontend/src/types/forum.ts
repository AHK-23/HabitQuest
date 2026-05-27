export type ForumReplyVoteType = "upvote" | "downvote";

export interface Forum {
  id: number;
  name: string;
  description?: string | null;
  icon?: string | null;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ForumThread {
  id: number;
  forum_id: number;
  user_id: number;
  title: string;
  content: string;
  is_locked?: boolean;
  is_pinned?: boolean;
  accepted_reply_id?: number | null;
  replies_count?: number;
  created_at?: string;
  updated_at?: string;
  forum?: Forum;
  user?: {
    id: number;
    name: string;
  };
}

export interface ForumReply {
  id: number;
  forum_thread_id: number;
  user_id: number;
  parent_reply_id?: number | null;
  content: string;
  upvotes_count?: number;
  downvotes_count?: number;
  is_accepted?: boolean;
  created_at?: string;
  updated_at?: string;
  user?: {
    id: number;
    name: string;
  };
}

export interface ForumReplyVote {
  id: number;
  forum_reply_id: number;
  user_id: number;
  vote_type: ForumReplyVoteType;
  created_at?: string;
  updated_at?: string;
}

export interface CreateForumThreadRequest {
  forum_id: number;
  title: string;
  content: string;
}

export interface CreateForumReplyRequest {
  forum_thread_id: number;
  content: string;
  parent_reply_id?: number | null;
}

export interface ForumReplyVoteRequest {
  vote_type: ForumReplyVoteType;
}