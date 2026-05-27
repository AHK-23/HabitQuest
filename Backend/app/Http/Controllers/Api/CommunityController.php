<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\ValidationException;

class CommunityController extends Controller
{
    public function posts(Request $request)
    {
        $search = trim((string) $request->query('search', ''));

        $hasPostImage = Schema::hasColumn('posts', 'image_url');
        $hasUserAvatar = Schema::hasColumn('users', 'avatar_url');

        $query = DB::table('posts')
            ->leftJoin('users', 'posts.user_id', '=', 'users.id')
            ->where('posts.status', 'published');

        if ($search !== '') {
            $query->where(function ($searchQuery) use ($search) {
                $searchQuery
                    ->where('posts.title', 'like', '%' . $search . '%')
                    ->orWhere('posts.body', 'like', '%' . $search . '%');
            });
        }

        $select = [
            'posts.id',
            'posts.user_id',
            'posts.title',
            'posts.body',
            'posts.post_type',
            'posts.status',
            'posts.upvote_count',
            'posts.downvote_count',
            'posts.comment_count',
            'posts.created_at',
            'posts.updated_at',
            'users.name as user_name',
        ];

        if ($hasPostImage) {
            $select[] = 'posts.image_url';
        } else {
            $select[] = DB::raw('NULL as image_url');
        }

        if ($hasUserAvatar) {
            $select[] = 'users.avatar_url as user_avatar_url';
        } else {
            $select[] = DB::raw('NULL as user_avatar_url');
        }

        $posts = $query
            ->select($select)
            ->orderByDesc('posts.created_at')
            ->limit(50)
            ->get()
            ->map(fn ($post) => $this->formatPost($post));

        return response()->json($posts);
    }

    public function storePost(Request $request)
    {
        $user = $request->user();

        if ($user->status === 'muted') {
            throw ValidationException::withMessages([
                'user' => ['Your account is muted. You cannot create posts.'],
            ]);
        }

        $validated = $request->validate([
            'title' => ['nullable', 'string', 'max:255'],
            'body' => ['nullable', 'string'],
            'content' => ['nullable', 'string'],
            'image_url' => ['nullable', 'string', 'max:500'],
        ]);

        $body = trim((string) ($validated['body'] ?? $validated['content'] ?? ''));

        if ($body === '') {
            throw ValidationException::withMessages([
                'body' => ['Post content is required.'],
            ]);
        }

        $insertData = [
            'user_id' => $user->id,
            'title' => trim((string) ($validated['title'] ?? '')) ?: 'Untitled Post',
            'body' => $body,
            'post_type' => 'feed',
            'status' => 'published',
            'upvote_count' => 0,
            'downvote_count' => 0,
            'comment_count' => 0,
            'created_at' => now(),
            'updated_at' => now(),
        ];

        if (Schema::hasColumn('posts', 'image_url')) {
            $insertData['image_url'] = $validated['image_url'] ?? null;
        }

        $postId = DB::table('posts')->insertGetId($insertData);

        $post = $this->findPost($postId);

        return response()->json($this->formatPost($post), 201);
    }

    public function comments(Request $request, int $postId)
    {
        $post = DB::table('posts')
            ->where('id', $postId)
            ->where('status', 'published')
            ->first();

        if (! $post) {
            abort(404, 'Post not found.');
        }

        $comments = $this->getFormattedCommentsForPost($postId);

        return response()->json($comments);
    }

    public function storeComment(Request $request, int $postId)
    {
        $user = $request->user();

        if ($user->status === 'muted') {
            throw ValidationException::withMessages([
                'user' => ['Your account is muted. You cannot comment.'],
            ]);
        }

        $post = DB::table('posts')
            ->where('id', $postId)
            ->where('status', 'published')
            ->first();

        if (! $post) {
            abort(404, 'Post not found.');
        }

        $validated = $request->validate([
            'body' => ['nullable', 'string'],
            'content' => ['nullable', 'string'],
            'parent_comment_id' => ['nullable', 'integer', 'exists:post_comments,id'],
            'image_url' => ['nullable', 'string', 'max:500'],
        ]);

        $body = trim((string) ($validated['body'] ?? $validated['content'] ?? ''));

        if ($body === '' && empty($validated['image_url'])) {
            throw ValidationException::withMessages([
                'body' => ['Comment text or image is required.'],
            ]);
        }

        if (! empty($validated['parent_comment_id'])) {
            $parentComment = DB::table('post_comments')
                ->where('id', $validated['parent_comment_id'])
                ->where('post_id', $postId)
                ->where('status', 'published')
                ->first();

            if (! $parentComment) {
                throw ValidationException::withMessages([
                    'parent_comment_id' => ['Parent comment does not belong to this post.'],
                ]);
            }
        }

        $commentId = DB::transaction(function () use ($user, $postId, $validated, $body) {
            $insertData = [
                'post_id' => $postId,
                'user_id' => $user->id,
                'parent_comment_id' => $validated['parent_comment_id'] ?? null,
                'body' => $body,
                'status' => 'published',
                'upvote_count' => 0,
                'downvote_count' => 0,
                'created_at' => now(),
                'updated_at' => now(),
            ];

            if (Schema::hasColumn('post_comments', 'image_url')) {
                $insertData['image_url'] = $validated['image_url'] ?? null;
            }

            $commentId = DB::table('post_comments')->insertGetId($insertData);

            $this->refreshPostCommentCount($postId);

            return $commentId;
        });

        $comment = $this->findComment($commentId);

        return response()->json($this->formatComment($comment), 201);
    }

    public function votePost(Request $request, int $postId)
    {
        $user = $request->user();

        $validated = $request->validate([
            'vote_type' => ['required', 'string', 'in:upvote,downvote'],
        ]);

        $post = DB::table('posts')
            ->where('id', $postId)
            ->where('status', 'published')
            ->first();

        if (! $post) {
            abort(404, 'Post not found.');
        }

        DB::transaction(function () use ($user, $postId, $validated) {
            $existingVote = DB::table('post_votes')
                ->where('post_id', $postId)
                ->where('user_id', $user->id)
                ->first();

            if ($existingVote && $existingVote->vote_type === $validated['vote_type']) {
                DB::table('post_votes')
                    ->where('id', $existingVote->id)
                    ->delete();
            } elseif ($existingVote) {
                DB::table('post_votes')
                    ->where('id', $existingVote->id)
                    ->update([
                        'vote_type' => $validated['vote_type'],
                        'updated_at' => now(),
                    ]);
            } else {
                DB::table('post_votes')->insert([
                    'post_id' => $postId,
                    'user_id' => $user->id,
                    'vote_type' => $validated['vote_type'],
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            $this->refreshPostVoteCounts($postId);
        });

        $updatedPost = $this->findPost($postId);

        return response()->json($this->formatPost($updatedPost));
    }

    public function voteComment(Request $request, int $commentId)
    {
        $user = $request->user();

        $validated = $request->validate([
            'vote_type' => ['required', 'string', 'in:upvote,downvote'],
        ]);

        $comment = DB::table('post_comments')
            ->where('id', $commentId)
            ->where('status', 'published')
            ->first();

        if (! $comment) {
            abort(404, 'Comment not found.');
        }

        DB::transaction(function () use ($user, $commentId, $validated) {
            $existingVote = DB::table('comment_votes')
                ->where('comment_id', $commentId)
                ->where('user_id', $user->id)
                ->first();

            if ($existingVote && $existingVote->vote_type === $validated['vote_type']) {
                DB::table('comment_votes')
                    ->where('id', $existingVote->id)
                    ->delete();
            } elseif ($existingVote) {
                DB::table('comment_votes')
                    ->where('id', $existingVote->id)
                    ->update([
                        'vote_type' => $validated['vote_type'],
                        'updated_at' => now(),
                    ]);
            } else {
                DB::table('comment_votes')->insert([
                    'comment_id' => $commentId,
                    'user_id' => $user->id,
                    'vote_type' => $validated['vote_type'],
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            $this->refreshCommentVoteCounts($commentId);
        });

        $updatedComment = $this->findComment($commentId);

        return response()->json($this->formatComment($updatedComment));
    }
    public function deletePost(Request $request, int $postId)
{
    $user = $request->user();

    $post = DB::table('posts')
        ->where('id', $postId)
        ->first();

    if (! $post) {
        abort(404, 'Post not found.');
    }

    if ((int) $post->user_id !== (int) $user->id) {
        abort(403, 'You can only delete your own post.');
    }

    DB::transaction(function () use ($postId) {
        DB::table('posts')
            ->where('id', $postId)
            ->update([
                'status' => 'deleted',
                'updated_at' => now(),
            ]);

        DB::table('post_comments')
            ->where('post_id', $postId)
            ->update([
                'status' => 'deleted',
                'updated_at' => now(),
            ]);
    });

    return response()->json([
        'message' => 'Post deleted successfully.',
        'post_id' => $postId,
    ]);
}

public function deleteComment(Request $request, int $commentId)
{
    $user = $request->user();

    $comment = DB::table('post_comments')
        ->where('id', $commentId)
        ->first();

    if (! $comment) {
        abort(404, 'Comment not found.');
    }

    if ((int) $comment->user_id !== (int) $user->id) {
        abort(403, 'You can only delete your own comment.');
    }

    DB::transaction(function () use ($comment) {
        DB::table('post_comments')
            ->where('id', $comment->id)
            ->update([
                'status' => 'deleted',
                'updated_at' => now(),
            ]);

        $this->refreshPostCommentCount((int) $comment->post_id);
    });

    return response()->json([
        'message' => 'Comment deleted successfully.',
        'comment_id' => $commentId,
        'post_id' => (int) $comment->post_id,
    ]);
}

    public function storeReport(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'reportable_type' => [
                'required',
                'string',
                'in:post,comment,user,forum_thread,forum_reply,challenge',
            ],
            'reportable_id' => ['required', 'integer'],
            'reason' => [
                'required',
                'string',
                'in:spam,harassment,hate_speech,inappropriate_content,cheating,scam,other',
            ],
            'details' => ['nullable', 'string'],
        ]);

        if ($validated['reportable_type'] === 'post') {
            $exists = DB::table('posts')
                ->where('id', $validated['reportable_id'])
                ->exists();

            if (! $exists) {
                abort(404, 'Post not found.');
            }
        }

        if ($validated['reportable_type'] === 'comment') {
            $exists = DB::table('post_comments')
                ->where('id', $validated['reportable_id'])
                ->exists();

            if (! $exists) {
                abort(404, 'Comment not found.');
            }
        }

        $reportId = DB::table('reports')->insertGetId([
            'reporter_id' => $user->id,
            'reportable_type' => $validated['reportable_type'],
            'reportable_id' => $validated['reportable_id'],
            'reason' => $validated['reason'],
            'details' => $validated['details'] ?? null,
            'status' => 'pending',
            'reviewed_by' => null,
            'reviewed_at' => null,
            'admin_note' => null,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $report = DB::table('reports')
            ->where('id', $reportId)
            ->first();

        return response()->json([
            'id' => (int) $report->id,
            'reporter_id' => (int) $report->reporter_id,
            'reportable_type' => $report->reportable_type,
            'reportable_id' => (int) $report->reportable_id,
            'reason' => $report->reason,
            'details' => $report->details,
            'status' => $report->status,
            'reviewed_by' => $report->reviewed_by,
            'reviewed_at' => $report->reviewed_at,
            'admin_note' => $report->admin_note,
            'created_at' => $report->created_at,
            'updated_at' => $report->updated_at,
        ], 201);
    }

    private function findPost(int $postId): ?object
    {
        $hasPostImage = Schema::hasColumn('posts', 'image_url');
        $hasUserAvatar = Schema::hasColumn('users', 'avatar_url');

        $select = [
            'posts.id',
            'posts.user_id',
            'posts.title',
            'posts.body',
            'posts.post_type',
            'posts.status',
            'posts.upvote_count',
            'posts.downvote_count',
            'posts.comment_count',
            'posts.created_at',
            'posts.updated_at',
            'users.name as user_name',
        ];

        if ($hasPostImage) {
            $select[] = 'posts.image_url';
        } else {
            $select[] = DB::raw('NULL as image_url');
        }

        if ($hasUserAvatar) {
            $select[] = 'users.avatar_url as user_avatar_url';
        } else {
            $select[] = DB::raw('NULL as user_avatar_url');
        }

        return DB::table('posts')
            ->leftJoin('users', 'posts.user_id', '=', 'users.id')
            ->where('posts.id', $postId)
            ->select($select)
            ->first();
    }

    private function findComment(int $commentId): ?object
    {
        $hasCommentImage = Schema::hasColumn('post_comments', 'image_url');
        $hasUserAvatar = Schema::hasColumn('users', 'avatar_url');

        $select = [
            'post_comments.id',
            'post_comments.post_id',
            'post_comments.user_id',
            'post_comments.parent_comment_id',
            'post_comments.body',
            'post_comments.status',
            'post_comments.upvote_count',
            'post_comments.downvote_count',
            'post_comments.created_at',
            'post_comments.updated_at',
            'users.name as user_name',
        ];

        if ($hasCommentImage) {
            $select[] = 'post_comments.image_url';
        } else {
            $select[] = DB::raw('NULL as image_url');
        }

        if ($hasUserAvatar) {
            $select[] = 'users.avatar_url as user_avatar_url';
        } else {
            $select[] = DB::raw('NULL as user_avatar_url');
        }

        return DB::table('post_comments')
            ->leftJoin('users', 'post_comments.user_id', '=', 'users.id')
            ->where('post_comments.id', $commentId)
            ->select($select)
            ->first();
    }

    private function getFormattedCommentsForPost(int $postId): array
    {
        $hasCommentImage = Schema::hasColumn('post_comments', 'image_url');
        $hasUserAvatar = Schema::hasColumn('users', 'avatar_url');

        $select = [
            'post_comments.id',
            'post_comments.post_id',
            'post_comments.user_id',
            'post_comments.parent_comment_id',
            'post_comments.body',
            'post_comments.status',
            'post_comments.upvote_count',
            'post_comments.downvote_count',
            'post_comments.created_at',
            'post_comments.updated_at',
            'users.name as user_name',
        ];

        if ($hasCommentImage) {
            $select[] = 'post_comments.image_url';
        } else {
            $select[] = DB::raw('NULL as image_url');
        }

        if ($hasUserAvatar) {
            $select[] = 'users.avatar_url as user_avatar_url';
        } else {
            $select[] = DB::raw('NULL as user_avatar_url');
        }

        $comments = DB::table('post_comments')
            ->leftJoin('users', 'post_comments.user_id', '=', 'users.id')
            ->where('post_comments.post_id', $postId)
            ->where('post_comments.status', 'published')
            ->select($select)
            ->orderBy('post_comments.created_at')
            ->get()
            ->map(fn ($comment) => $this->formatComment($comment));

        return $this->buildCommentTree($comments);
    }

    private function buildCommentTree(Collection $comments): array
    {
        $groupedByParent = $comments->groupBy(function ($comment) {
            return $comment['parent_comment_id'] ?? 0;
        });

        $buildLevel = function ($parentId) use (&$buildLevel, $groupedByParent) {
            return ($groupedByParent[$parentId] ?? collect())
                ->map(function ($comment) use (&$buildLevel) {
                    $comment['replies'] = $buildLevel($comment['id']);
                    $comment['replies_count'] = count($comment['replies']);

                    return $comment;
                })
                ->values()
                ->toArray();
        };

        return $buildLevel(0);
    }

    private function refreshPostVoteCounts(int $postId): void
    {
        $upvotes = DB::table('post_votes')
            ->where('post_id', $postId)
            ->where('vote_type', 'upvote')
            ->count();

        $downvotes = DB::table('post_votes')
            ->where('post_id', $postId)
            ->where('vote_type', 'downvote')
            ->count();

        DB::table('posts')
            ->where('id', $postId)
            ->update([
                'upvote_count' => $upvotes,
                'downvote_count' => $downvotes,
                'updated_at' => now(),
            ]);
    }

    private function refreshCommentVoteCounts(int $commentId): void
    {
        $upvotes = DB::table('comment_votes')
            ->where('comment_id', $commentId)
            ->where('vote_type', 'upvote')
            ->count();

        $downvotes = DB::table('comment_votes')
            ->where('comment_id', $commentId)
            ->where('vote_type', 'downvote')
            ->count();

        DB::table('post_comments')
            ->where('id', $commentId)
            ->update([
                'upvote_count' => $upvotes,
                'downvote_count' => $downvotes,
                'updated_at' => now(),
            ]);
    }

    private function refreshPostCommentCount(int $postId): void
    {
        $commentCount = DB::table('post_comments')
            ->where('post_id', $postId)
            ->where('status', 'published')
            ->count();

        DB::table('posts')
            ->where('id', $postId)
            ->update([
                'comment_count' => $commentCount,
                'updated_at' => now(),
            ]);
    }

    private function formatPost(?object $post): ?array
    {
        if (! $post) {
            return null;
        }

        return [
            'id' => (int) $post->id,
            'user_id' => (int) $post->user_id,
            'title' => $post->title,
            'body' => $post->body,
            'content' => $post->body,
            'image_url' => $post->image_url ?? null,
            'post_type' => $post->post_type,
            'status' => $post->status,
            'upvote_count' => (int) $post->upvote_count,
            'downvote_count' => (int) $post->downvote_count,
            'upvotes_count' => (int) $post->upvote_count,
            'downvotes_count' => (int) $post->downvote_count,
            'comment_count' => (int) $post->comment_count,
            'comments_count' => (int) $post->comment_count,
            'created_at' => $post->created_at,
            'updated_at' => $post->updated_at,
            'user' => [
                'id' => (int) $post->user_id,
                'name' => $post->user_name ?? 'Unknown User',
                'avatar_url' => $post->user_avatar_url ?? null,
            ],
        ];
    }

    private function formatComment(?object $comment): ?array
    {
        if (! $comment) {
            return null;
        }

        return [
            'id' => (int) $comment->id,
            'post_id' => (int) $comment->post_id,
            'user_id' => (int) $comment->user_id,
            'parent_comment_id' => $comment->parent_comment_id !== null
                ? (int) $comment->parent_comment_id
                : null,
            'body' => $comment->body,
            'content' => $comment->body,
            'image_url' => $comment->image_url ?? null,
            'status' => $comment->status,
            'upvote_count' => (int) $comment->upvote_count,
            'downvote_count' => (int) $comment->downvote_count,
            'upvotes_count' => (int) $comment->upvote_count,
            'downvotes_count' => (int) $comment->downvote_count,
            'replies_count' => 0,
            'replies' => [],
            'created_at' => $comment->created_at,
            'updated_at' => $comment->updated_at,
            'user' => [
                'id' => (int) $comment->user_id,
                'name' => $comment->user_name ?? 'Unknown User',
                'avatar_url' => $comment->user_avatar_url ?? null,
            ],
        ];
    }
}