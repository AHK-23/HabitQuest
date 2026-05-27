import { useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Flag,
  Image,
  Loader2,
  MessageCircle,
  Plus,
  Reply,
  Search,
  Send,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  X,
} from "lucide-react";

import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

import {
  createComment,
  createPost,
  deleteComment,
  deletePost,
  getPostComments,
  getPosts,
  reportContent,
  uploadCommunityImage,
  voteComment,
  votePost,
} from "@/api/communityApi";

import { getMe } from "@/api/authApi";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import type { AuthUser } from "@/types";
import type {
  Post,
  PostComment,
  ReportReason,
  VoteType,
} from "@/types/community";

type ReportTarget = {
  type: "post" | "comment";
  id: number;
  label: string;
};

type DeleteConfirm = {
  type: "post" | "comment";
  id: number;
  postId?: number;
  title: string;
  description: string;
};

function getPostBody(post: Post) {
  return post.body || post.content || "";
}

function getCommentBody(comment: PostComment) {
  return comment.body || comment.content || "";
}

function getPostUpvotes(post: Post) {
  return post.upvote_count ?? post.upvotes_count ?? 0;
}

function getPostDownvotes(post: Post) {
  return post.downvote_count ?? post.downvotes_count ?? 0;
}

function getPostCommentCount(post: Post) {
  return post.comment_count ?? post.comments_count ?? 0;
}

function getCommentUpvotes(comment: PostComment) {
  return comment.upvote_count ?? comment.upvotes_count ?? 0;
}

function getCommentDownvotes(comment: PostComment) {
  return comment.downvote_count ?? comment.downvotes_count ?? 0;
}

function formatDate(dateString?: string) {
  if (!dateString) return "";

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

interface ImageUploadButtonProps {
  imageUrl: string;
  isUploading: boolean;
  disabled?: boolean;
  onImageUploaded: (imageUrl: string) => void;
  onUploadStateChange: (isUploading: boolean) => void;
  onRemoveImage: () => void;
}

function ImageUploadButton({
  imageUrl,
  isUploading,
  disabled,
  onImageUploaded,
  onUploadStateChange,
  onRemoveImage,
}: ImageUploadButtonProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handlePickImage = () => {
    if (disabled || isUploading) return;
    fileInputRef.current?.click();
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please choose a valid image file.");
      return;
    }

    const maxSizeMb = 5;

    if (file.size > maxSizeMb * 1024 * 1024) {
      alert(`Image must be smaller than ${maxSizeMb} MB.`);
      return;
    }

    onUploadStateChange(true);

    try {
      const result = await uploadCommunityImage(file);
      onImageUploaded(result.image_url);
    } catch (error: any) {
      console.error("Failed to upload image:", error);
      alert(
        error?.response?.data?.message ||
          "Failed to upload image. Please try again."
      );
    } finally {
      onUploadStateChange(false);
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-3">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleImageChange}
      />

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handlePickImage}
          disabled={disabled || isUploading}
          className="gap-2"
        >
          {isUploading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Image className="w-4 h-4" />
          )}
          {imageUrl ? "Change image" : "Add image"}
        </Button>

        {imageUrl && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRemoveImage}
            disabled={disabled || isUploading}
            className="gap-2"
          >
            <Trash2 className="w-4 h-4" />
            Remove
          </Button>
        )}
      </div>

      {imageUrl && (
        <div className="rounded-xl border-2 border-border overflow-hidden bg-secondary">
          <img
            src={imageUrl}
            alt="Image preview"
            className="max-h-64 w-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        </div>
      )}
    </div>
  );
}

interface CommentInputProps {
  placeholder: string;
  isSubmitting: boolean;
  submitLabel: string;
  onSubmit: (body: string, imageUrl: string) => Promise<void>;
  onCancel?: () => void;
}

function CommentInput({
  placeholder,
  isSubmitting,
  submitLabel,
  onSubmit,
  onCancel,
}: CommentInputProps) {
  const [body, setBody] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const canSubmit = body.trim().length > 0 || imageUrl.trim().length > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!canSubmit) {
      alert("Please write a comment or add an image.");
      return;
    }

    await onSubmit(body.trim(), imageUrl.trim());

    setBody("");
    setImageUrl("");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border-2 border-border bg-card p-3 [box-shadow:var(--shadow-brutal-sm)]"
    >
      <Textarea
        placeholder={placeholder}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        disabled={isSubmitting || isUploadingImage}
        className="min-h-24 resize-y border-2 border-border bg-background font-medium"
      />

      <div className="mt-3">
        <ImageUploadButton
          imageUrl={imageUrl}
          isUploading={isUploadingImage}
          disabled={isSubmitting}
          onImageUploaded={setImageUrl}
          onUploadStateChange={setIsUploadingImage}
          onRemoveImage={() => setImageUrl("")}
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onCancel}
            disabled={isSubmitting || isUploadingImage}
          >
            Cancel
          </Button>
        )}

        <Button
          type="submit"
          variant="gradient"
          size="sm"
          disabled={isSubmitting || isUploadingImage || !canSubmit}
        >
          <Send className="w-4 h-4 mr-1" />
          {isSubmitting ? "Posting..." : submitLabel}
        </Button>
      </div>
    </form>
  );
}

interface CommentThreadProps {
  comment: PostComment;
  post: Post;
  depth: number;
  isMuted: boolean;
  submittingCommentId: number | null;
  authUserId: number | null;
  onReply: (
    postId: number,
    parentCommentId: number,
    body: string,
    imageUrl: string
  ) => Promise<void>;
  onVoteComment: (commentId: number, voteType: VoteType) => Promise<void>;
  onReportComment: (commentId: number) => void;
  onDeleteComment: (commentId: number, postId: number) => void;
}

function CommentThread({
  comment,
  post,
  depth,
  isMuted,
  submittingCommentId,
  authUserId,
  onReply,
  onVoteComment,
  onReportComment,
  onDeleteComment,
}: CommentThreadProps) {
  const [isReplying, setIsReplying] = useState(false);
  const [showReplies, setShowReplies] = useState(true);

  const replies = comment.replies || [];
  const isOP = comment.user_id === post.user_id;
  const isOwner = authUserId === comment.user_id;
  const hasReplies = replies.length > 0;
  const safeDepth = Math.min(depth, 4);

  return (
    <div
      className={`relative ${
        safeDepth > 0 ? "ml-4 border-l-2 border-border pl-4" : ""
      }`}
    >
      <div className="rounded-xl border-2 border-border bg-secondary p-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-bold text-sm">
                {comment.user?.name || "Unknown User"}
              </p>

              {isOP && (
                <Badge className="bg-primary text-primary-foreground border-2 border-border text-[10px] px-2 py-0.5">
                  OP
                </Badge>
              )}

              <span className="text-xs text-muted-foreground font-medium">
                {formatDate(comment.created_at)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {isOwner && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => onDeleteComment(comment.id, comment.post_id)}
                title="Delete comment"
              >
                <Trash2 className="w-4 h-4 text-destructive" />
              </Button>
            )}

            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => onReportComment(comment.id)}
              title="Report comment"
            >
              <Flag className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {getCommentBody(comment) && (
          <p className="text-sm leading-relaxed mt-2 whitespace-pre-wrap break-words">
            {getCommentBody(comment)}
          </p>
        )}

        {comment.image_url && (
          <div className="mt-3 rounded-lg border-2 border-border overflow-hidden bg-card">
            <img
              src={comment.image_url}
              alt="Comment attachment"
              className="max-h-72 w-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 mt-3">
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="gap-1.5 h-8"
            onClick={() => onVoteComment(comment.id, "upvote")}
          >
            <ThumbsUp className="w-3.5 h-3.5" />
            {getCommentUpvotes(comment)}
          </Button>

          <Button
            type="button"
            size="sm"
            variant="outline"
            className="gap-1.5 h-8"
            onClick={() => onVoteComment(comment.id, "downvote")}
          >
            <ThumbsDown className="w-3.5 h-3.5" />
            {getCommentDownvotes(comment)}
          </Button>

          <Button
            type="button"
            size="sm"
            variant="outline"
            className="gap-1.5 h-8"
            onClick={() => setIsReplying((prev) => !prev)}
            disabled={isMuted}
          >
            <Reply className="w-3.5 h-3.5" />
            Reply
          </Button>

          {hasReplies && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="gap-1.5 h-8"
              onClick={() => setShowReplies((prev) => !prev)}
            >
              {showReplies ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
              {replies.length} repl{replies.length === 1 ? "y" : "ies"}
            </Button>
          )}
        </div>

        {isReplying && (
          <div className="mt-3">
            <CommentInput
              placeholder={`Reply to ${comment.user?.name || "this comment"}...`}
              submitLabel="Reply"
              isSubmitting={submittingCommentId === comment.id}
              onCancel={() => setIsReplying(false)}
              onSubmit={async (body, imageUrl) => {
                await onReply(post.id, comment.id, body, imageUrl);
                setIsReplying(false);
              }}
            />
          </div>
        )}
      </div>

      {showReplies && hasReplies && (
        <div className="mt-3 space-y-3">
          {replies.map((reply) => (
            <CommentThread
              key={reply.id}
              comment={reply}
              post={post}
              depth={depth + 1}
              isMuted={isMuted}
              submittingCommentId={submittingCommentId}
              authUserId={authUserId}
              onReply={onReply}
              onVoteComment={onVoteComment}
              onReportComment={onReportComment}
              onDeleteComment={onDeleteComment}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function Community() {
  const [authUser, setAuthUser] = useState<AuthUser | null>(() => {
    const storedUser = localStorage.getItem("habitquest_user");

    if (!storedUser) return null;

    try {
      return JSON.parse(storedUser);
    } catch {
      return null;
    }
  });

  const [posts, setPosts] = useState<Post[]>([]);
  const [commentsByPost, setCommentsByPost] = useState<
    Record<number, PostComment[]>
  >({});

  const [expandedPostIds, setExpandedPostIds] = useState<number[]>([]);
  const [search, setSearch] = useState("");
  const [activeSearch, setActiveSearch] = useState("");

  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);
  const [newPostTitle, setNewPostTitle] = useState("");
  const [newPostBody, setNewPostBody] = useState("");
  const [newPostImageUrl, setNewPostImageUrl] = useState("");
  const [isUploadingPostImage, setIsUploadingPostImage] = useState(false);

  const [isLoadingPosts, setIsLoadingPosts] = useState(true);
  const [isCreatingPost, setIsCreatingPost] = useState(false);

  const [reportTarget, setReportTarget] = useState<ReportTarget | null>(null);
  const [reportDetails, setReportDetails] = useState("");
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);

  const [deleteConfirm, setDeleteConfirm] = useState<DeleteConfirm | null>(
    null
  );
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const [submittingPostCommentId, setSubmittingPostCommentId] = useState<
    number | null
  >(null);
  const [submittingReplyCommentId, setSubmittingReplyCommentId] = useState<
    number | null
  >(null);

  const isMuted = authUser?.status === "muted";
  const visiblePosts = useMemo(() => posts, [posts]);

  useEffect(() => {
    async function refreshUser() {
      try {
        const freshUser = await getMe();
        setAuthUser(freshUser);
        localStorage.setItem("habitquest_user", JSON.stringify(freshUser));
      } catch (error) {
        console.error("Failed to refresh user:", error);
      }
    }

    refreshUser();
  }, []);

  async function loadPosts(searchTerm = activeSearch) {
    setIsLoadingPosts(true);

    try {
      const data = await getPosts(searchTerm);
      setPosts(data);
    } catch (error) {
      console.error("Failed to load posts:", error);
      setPosts([]);
    } finally {
      setIsLoadingPosts(false);
    }
  }

  async function loadComments(postId: number) {
    try {
      const comments = await getPostComments(postId);

      setCommentsByPost((prev) => ({
        ...prev,
        [postId]: comments,
      }));
    } catch (error) {
      console.error("Failed to load comments:", error);
      alert("Failed to load comments.");
    }
  }

  useEffect(() => {
    loadPosts("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const cleanSearch = search.trim();
    setActiveSearch(cleanSearch);
    await loadPosts(cleanSearch);
  };

  const handleClearSearch = async () => {
    setSearch("");
    setActiveSearch("");
    await loadPosts("");
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isMuted) {
      alert("Your account is muted. You cannot create posts.");
      return;
    }

    if (!newPostBody.trim() && !newPostImageUrl.trim()) {
      alert("Please write something or add an image before posting.");
      return;
    }

    setIsCreatingPost(true);

    try {
      const newPost = await createPost({
        title: newPostTitle.trim() || undefined,
        body: newPostBody.trim(),
        image_url: newPostImageUrl.trim() || null,
      });

      setPosts((prev) => [newPost, ...prev]);

      setNewPostTitle("");
      setNewPostBody("");
      setNewPostImageUrl("");
      setIsCreatePostOpen(false);
    } catch (error: any) {
      console.error("Failed to create post:", error);
      alert(
        error?.response?.data?.message ||
          "Failed to create post. Please try again."
      );
    } finally {
      setIsCreatingPost(false);
    }
  };

  const handleToggleComments = async (postId: number) => {
    const alreadyExpanded = expandedPostIds.includes(postId);

    if (alreadyExpanded) {
      setExpandedPostIds((prev) => prev.filter((id) => id !== postId));
      return;
    }

    setExpandedPostIds((prev) => [...prev, postId]);

    if (!commentsByPost[postId]) {
      await loadComments(postId);
    }
  };

  const handleCreateComment = async (
    postId: number,
    body: string,
    imageUrl: string
  ) => {
    if (isMuted) {
      alert("Your account is muted. You cannot comment.");
      return;
    }

    setSubmittingPostCommentId(postId);

    try {
      await createComment({
        post_id: postId,
        body,
        image_url: imageUrl || null,
      });

      await loadComments(postId);

      setPosts((prev) =>
        prev.map((post) =>
          post.id === postId
            ? {
                ...post,
                comment_count: getPostCommentCount(post) + 1,
                comments_count: getPostCommentCount(post) + 1,
              }
            : post
        )
      );
    } catch (error: any) {
      console.error("Failed to create comment:", error);
      alert(
        error?.response?.data?.message ||
          "Failed to create comment. Please try again."
      );
    } finally {
      setSubmittingPostCommentId(null);
    }
  };

  const handleCreateReply = async (
    postId: number,
    parentCommentId: number,
    body: string,
    imageUrl: string
  ) => {
    if (isMuted) {
      alert("Your account is muted. You cannot reply.");
      return;
    }

    setSubmittingReplyCommentId(parentCommentId);

    try {
      await createComment({
        post_id: postId,
        parent_comment_id: parentCommentId,
        body,
        image_url: imageUrl || null,
      });

      await loadComments(postId);

      setPosts((prev) =>
        prev.map((post) =>
          post.id === postId
            ? {
                ...post,
                comment_count: getPostCommentCount(post) + 1,
                comments_count: getPostCommentCount(post) + 1,
              }
            : post
        )
      );
    } catch (error: any) {
      console.error("Failed to create reply:", error);
      alert(
        error?.response?.data?.message ||
          "Failed to create reply. Please try again."
      );
    } finally {
      setSubmittingReplyCommentId(null);
    }
  };

  function openDeletePostConfirm(postId: number) {
    setDeleteError("");
    setDeleteConfirm({
      type: "post",
      id: postId,
      title: "Delete Post",
      description:
        "Are you sure you want to delete this post? This will remove it from the community feed.",
    });
  }

  function openDeleteCommentConfirm(commentId: number, postId: number) {
    setDeleteError("");
    setDeleteConfirm({
      type: "comment",
      id: commentId,
      postId,
      title: "Delete Comment",
      description:
        "Are you sure you want to delete this comment? This will remove it from the discussion.",
    });
  }

  function closeDeleteConfirm() {
    if (isDeleting) return;

    setDeleteConfirm(null);
    setDeleteError("");
  }

  async function confirmDelete() {
    if (!deleteConfirm) return;

    setIsDeleting(true);
    setDeleteError("");

    try {
      if (deleteConfirm.type === "post") {
        await deletePost(deleteConfirm.id);

        setPosts((prev) =>
          prev.filter((post) => post.id !== deleteConfirm.id)
        );

        setCommentsByPost((prev) => {
          const updated = { ...prev };
          delete updated[deleteConfirm.id];
          return updated;
        });
      }

      if (deleteConfirm.type === "comment" && deleteConfirm.postId) {
        await deleteComment(deleteConfirm.id);

        await loadComments(deleteConfirm.postId);

        setPosts((prev) =>
          prev.map((post) =>
            post.id === deleteConfirm.postId
              ? {
                  ...post,
                  comment_count: Math.max(getPostCommentCount(post) - 1, 0),
                  comments_count: Math.max(getPostCommentCount(post) - 1, 0),
                }
              : post
          )
        );
      }

      setDeleteConfirm(null);
    } catch (error: any) {
      console.error("Delete failed:", error);
      setDeleteError(
        error?.response?.data?.message || "Delete failed. Please try again."
      );
    } finally {
      setIsDeleting(false);
    }
  }

  const handleVotePost = async (postId: number, voteType: VoteType) => {
    try {
      const updatedPost = await votePost(postId, {
        vote_type: voteType,
      });

      setPosts((prev) =>
        prev.map((post) => (post.id === postId ? updatedPost : post))
      );
    } catch (error: any) {
      console.error("Failed to vote post:", error);
      alert(error?.response?.data?.message || "Failed to vote.");
    }
  };

  const handleVoteComment = async (
    commentId: number,
    voteType: VoteType
  ) => {
    try {
      const updatedComment = await voteComment(commentId, {
        vote_type: voteType,
      });

      await loadComments(updatedComment.post_id);
    } catch (error: any) {
      console.error("Failed to vote comment:", error);
      alert(error?.response?.data?.message || "Failed to vote comment.");
    }
  };

  const openReportPostCard = (postId: number) => {
    setReportTarget({
      type: "post",
      id: postId,
      label: "post",
    });
    setReportDetails("");
  };

  const openReportCommentCard = (commentId: number) => {
    setReportTarget({
      type: "comment",
      id: commentId,
      label: "comment/reply",
    });
    setReportDetails("");
  };

  const handleCancelReport = () => {
    setReportTarget(null);
    setReportDetails("");
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!reportTarget) return;

    if (!reportDetails.trim()) {
      alert("Please explain why you are reporting this content.");
      return;
    }

    setIsSubmittingReport(true);

    try {
      await reportContent({
        reportable_type: reportTarget.type,
        reportable_id: reportTarget.id,
        reason: "other" as ReportReason,
        details: reportDetails.trim(),
      });

      alert("Report submitted.");
      setReportTarget(null);
      setReportDetails("");
    } catch (error: any) {
      console.error("Failed to submit report:", error);
      alert(error?.response?.data?.message || "Failed to submit report.");
    } finally {
      setIsSubmittingReport(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header
        userName={authUser?.name || "Player"}
        level={authUser?.profile?.current_level || 1}
        streak={0}
      />

      <main className="container px-4 py-8">
        <section className="mb-8 animate-fade-in">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl md:text-4xl font-bold">
                Community Feed
              </h1>

              <p className="text-muted-foreground mt-2 font-medium">
                Browse posts, search discussions, comment, reply, vote, and
                report community content.
              </p>

              {isMuted && (
                <Badge className="mt-3 bg-destructive text-destructive-foreground">
                  Your account is muted. You can read posts but cannot post or
                  comment.
                </Badge>
              )}
            </div>

            <Button
              type="button"
              variant="gradient"
              size="lg"
              onClick={() => setIsCreatePostOpen(true)}
              disabled={isMuted}
              className="self-start lg:self-auto"
            >
              <Plus className="w-4 h-4 mr-1" />
              Create Post
            </Button>
          </div>
        </section>

        <section className="mb-6">
          <form
            onSubmit={handleSearchSubmit}
            className="rounded-xl border-2 border-border bg-card p-4 [box-shadow:var(--shadow-brutal)]"
          >
            <div className="flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />

                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search posts by title or content..."
                  className="pl-9 border-2 border-border bg-background"
                />
              </div>

              <Button type="submit" variant="gradient">
                Search
              </Button>

              {(search || activeSearch) && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleClearSearch}
                >
                  Clear
                </Button>
              )}
            </div>

            {activeSearch && (
              <p className="text-sm text-muted-foreground font-bold mt-3">
                Showing results for:{" "}
                <span className="text-primary">{activeSearch}</span>
              </p>
            )}
          </form>
        </section>

        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-2xl font-bold">Latest Posts</h2>

            {isLoadingPosts && (
              <span className="text-sm text-muted-foreground font-bold">
                Loading...
              </span>
            )}
          </div>

          {!isLoadingPosts && visiblePosts.length === 0 && (
            <Card>
              <CardContent className="p-6">
                <p className="text-muted-foreground font-medium">
                  No posts found. Try another search or create the first post.
                </p>
              </CardContent>
            </Card>
          )}

          {visiblePosts.map((post, index) => {
            const isExpanded = expandedPostIds.includes(post.id);
            const comments = commentsByPost[post.id] || [];

            return (
              <Card
                key={post.id}
                className="animate-fade-in border-2 border-border [box-shadow:var(--shadow-brutal)]"
                style={{ animationDelay: `${index * 60}ms` }}
              >
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <CardTitle className="text-xl break-words">
                        {post.title || "Untitled Post"}
                      </CardTitle>

                      <p className="text-xs text-muted-foreground font-medium mt-1">
                        Posted by {post.user?.name || "Unknown User"} •{" "}
                        {formatDate(post.created_at)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {authUser?.id === post.user_id && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => openDeletePostConfirm(post.id)}
                          title="Delete post"
                        >
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      )}

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => openReportPostCard(post.id)}
                        title="Report post"
                      >
                        <Flag className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  {getPostBody(post) && (
                    <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                      {getPostBody(post)}
                    </p>
                  )}

                  {post.image_url && (
                    <div className="rounded-xl border-2 border-border overflow-hidden bg-secondary">
                      <img
                        src={post.image_url}
                        alt="Post attachment"
                        className="max-h-96 w-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="gap-2"
                      onClick={() => handleVotePost(post.id, "upvote")}
                    >
                      <ThumbsUp className="w-4 h-4" />
                      {getPostUpvotes(post)}
                    </Button>

                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="gap-2"
                      onClick={() => handleVotePost(post.id, "downvote")}
                    >
                      <ThumbsDown className="w-4 h-4" />
                      {getPostDownvotes(post)}
                    </Button>

                    <Button
                      type="button"
                      size="sm"
                      variant={isExpanded ? "gradient" : "outline"}
                      className="gap-2"
                      onClick={() => handleToggleComments(post.id)}
                    >
                      <MessageCircle className="w-4 h-4" />
                      {getPostCommentCount(post)}
                    </Button>
                  </div>

                  {isExpanded && (
                    <div className="rounded-xl border-2 border-border bg-muted/40 p-4 space-y-4">
                      {!isMuted && (
                        <CommentInput
                          placeholder="Write a comment..."
                          submitLabel="Comment"
                          isSubmitting={submittingPostCommentId === post.id}
                          onSubmit={(body, imageUrl) =>
                            handleCreateComment(post.id, body, imageUrl)
                          }
                        />
                      )}

                      {comments.length === 0 && (
                        <p className="text-sm text-muted-foreground font-medium">
                          No comments yet. Be the first to reply.
                        </p>
                      )}

                      {comments.length > 0 && (
                        <div className="space-y-3">
                          {comments.map((comment) => (
                            <CommentThread
                              key={comment.id}
                              comment={comment}
                              post={post}
                              depth={0}
                              isMuted={Boolean(isMuted)}
                              submittingCommentId={submittingReplyCommentId}
                              authUserId={authUser?.id || null}
                              onReply={handleCreateReply}
                              onVoteComment={handleVoteComment}
                              onReportComment={openReportCommentCard}
                              onDeleteComment={openDeleteCommentConfirm}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </section>
      </main>

      <Dialog open={isCreatePostOpen} onOpenChange={setIsCreatePostOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto border-2 border-border bg-card [box-shadow:var(--shadow-brutal-lg)] rounded-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-display text-xl">
              <Plus className="w-5 h-5" />
              Create Post
            </DialogTitle>

            <DialogDescription>
              Share your habit progress, question, or update with the community.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreatePost} className="space-y-4">
            <Input
              placeholder="Post title optional"
              value={newPostTitle}
              onChange={(e) => setNewPostTitle(e.target.value)}
              disabled={isMuted || isCreatingPost || isUploadingPostImage}
              className="border-2 border-border bg-background"
            />

            <Textarea
              placeholder={
                isMuted
                  ? "Muted users cannot create posts."
                  : "Share your habit progress, question, or update..."
              }
              value={newPostBody}
              onChange={(e) => setNewPostBody(e.target.value)}
              disabled={isMuted || isCreatingPost || isUploadingPostImage}
              className="min-h-36 border-2 border-border bg-background"
            />

            <ImageUploadButton
              imageUrl={newPostImageUrl}
              isUploading={isUploadingPostImage}
              disabled={isMuted || isCreatingPost}
              onImageUploaded={setNewPostImageUrl}
              onUploadStateChange={setIsUploadingPostImage}
              onRemoveImage={() => setNewPostImageUrl("")}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={isCreatingPost || isUploadingPostImage}
                onClick={() => setIsCreatePostOpen(false)}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                variant="gradient"
                disabled={
                  isMuted ||
                  isCreatingPost ||
                  isUploadingPostImage ||
                  (!newPostBody.trim() && !newPostImageUrl.trim())
                }
              >
                {isCreatingPost ? "Posting..." : "Post"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(reportTarget)}
        onOpenChange={(open) => {
          if (!open) {
            handleCancelReport();
          }
        }}
      >
        <DialogContent className="sm:max-w-xl border-2 border-border bg-card [box-shadow:var(--shadow-brutal-lg)] rounded-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-display text-xl text-destructive">
              <Flag className="w-5 h-5" />
              Report {reportTarget?.label || "content"}
            </DialogTitle>

            <DialogDescription>
              Please describe the issue with this{" "}
              {reportTarget?.label || "content"}.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmitReport} className="space-y-4">
            <Textarea
              value={reportDetails}
              onChange={(e) => setReportDetails(e.target.value)}
              placeholder="Example: spam, harassment, inappropriate content, scam, or other issue..."
              disabled={isSubmittingReport}
              className="min-h-32 border-2 border-border bg-background"
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={handleCancelReport}
                disabled={isSubmittingReport}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                variant="destructive"
                disabled={isSubmittingReport || !reportDetails.trim()}
              >
                {isSubmittingReport ? "Submitting..." : "Submit Report"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(deleteConfirm)}
        onOpenChange={(open) => {
          if (!open) {
            closeDeleteConfirm();
          }
        }}
      >
        <DialogContent className="sm:max-w-md border-2 border-border bg-card [box-shadow:var(--shadow-brutal-lg)] rounded-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-display text-xl text-destructive">
              <Trash2 className="w-5 h-5" />
              {deleteConfirm?.title || "Delete"}
            </DialogTitle>

            <DialogDescription>
              {deleteConfirm?.description}
            </DialogDescription>
          </DialogHeader>

          {deleteError && (
            <div className="rounded-xl border-2 border-destructive bg-destructive/10 p-3">
              <p className="text-sm font-bold text-destructive">
                {deleteError}
              </p>
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={closeDeleteConfirm}
              disabled={isDeleting}
            >
              Cancel
            </Button>

            <Button
              type="button"
              variant="destructive"
              onClick={confirmDelete}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}