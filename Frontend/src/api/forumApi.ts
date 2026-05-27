import api from "./axios";
import type {
  CreateForumReplyRequest,
  CreateForumThreadRequest,
  Forum,
  ForumReply,
  ForumReplyVoteRequest,
  ForumThread,
} from "@/types/forum";

export async function getForums(): Promise<Forum[]> {
  const response = await api.get<Forum[]>("/forums");
  return response.data;
}

export async function getForumThreads(forumId: number): Promise<ForumThread[]> {
  const response = await api.get<ForumThread[]>(`/forums/${forumId}/threads`);
  return response.data;
}

export async function createForumThread(
  data: CreateForumThreadRequest
): Promise<ForumThread> {
  const response = await api.post<ForumThread>(
    `/forums/${data.forum_id}/threads`,
    data
  );

  return response.data;
}

export async function getForumReplies(threadId: number): Promise<ForumReply[]> {
  const response = await api.get<ForumReply[]>(
    `/forum-threads/${threadId}/replies`
  );

  return response.data;
}

export async function createForumReply(
  data: CreateForumReplyRequest
): Promise<ForumReply> {
  const response = await api.post<ForumReply>(
    `/forum-threads/${data.forum_thread_id}/replies`,
    data
  );

  return response.data;
}

export async function voteForumReply(
  replyId: number,
  data: ForumReplyVoteRequest
): Promise<ForumReply> {
  const response = await api.post<ForumReply>(
    `/forum-replies/${replyId}/vote`,
    data
  );

  return response.data;
}

export async function acceptForumReply(
  threadId: number,
  replyId: number
): Promise<ForumThread> {
  const response = await api.post<ForumThread>(
    `/forum-threads/${threadId}/accept-reply`,
    { reply_id: replyId }
  );

  return response.data;
}