import api from "./axios";
import type {
  CreateCommentRequest,
  CreatePostRequest,
  CreateReportRequest,
  Post,
  PostComment,
  Report,
  VoteRequest,
} from "@/types/community";

export interface UploadCommunityImageResponse {
  image_url: string;
}
export async function deletePost(
  postId: number
): Promise<{ message: string; post_id: number }> {
  const response = await api.delete<{ message: string; post_id: number }>(
    `/posts/${postId}`
  );

  return response.data;
}

export async function deleteComment(
  commentId: number
): Promise<{
  message: string;
  comment_id: number;
  post_id: number;
}> {
  const response = await api.delete<{
    message: string;
    comment_id: number;
    post_id: number;
  }>(`/comments/${commentId}`);

  return response.data;
}
export async function uploadCommunityImage(
  imageFile: File
): Promise<UploadCommunityImageResponse> {
  const formData = new FormData();
  formData.append("image", imageFile);

  const response = await api.post<UploadCommunityImageResponse>(
    "/community/images",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data;
}

export async function getPosts(search?: string): Promise<Post[]> {
  const response = await api.get<Post[]>("/posts", {
    params: search?.trim()
      ? {
          search: search.trim(),
        }
      : undefined,
  });

  return response.data;
}

export async function createPost(data: CreatePostRequest): Promise<Post> {
  const response = await api.post<Post>("/posts", {
    title: data.title,
    body: data.body ?? data.content,
    image_url: data.image_url || null,
  });

  return response.data;
}

export async function getPostComments(postId: number): Promise<PostComment[]> {
  const response = await api.get<PostComment[]>(`/posts/${postId}/comments`);
  return response.data;
}

export async function createComment(
  data: CreateCommentRequest
): Promise<PostComment> {
  const response = await api.post<PostComment>(
    `/posts/${data.post_id}/comments`,
    {
      body: data.body ?? data.content,
      parent_comment_id: data.parent_comment_id ?? null,
      image_url: data.image_url || null,
    }
  );

  return response.data;
}

export async function votePost(
  postId: number,
  data: VoteRequest
): Promise<Post> {
  const response = await api.post<Post>(`/posts/${postId}/vote`, data);
  return response.data;
}

export async function voteComment(
  commentId: number,
  data: VoteRequest
): Promise<PostComment> {
  const response = await api.post<PostComment>(
    `/comments/${commentId}/vote`,
    data
  );

  return response.data;
}

export async function reportContent(
  data: CreateReportRequest
): Promise<Report> {
  const response = await api.post<Report>("/reports", data);
  return response.data;
}