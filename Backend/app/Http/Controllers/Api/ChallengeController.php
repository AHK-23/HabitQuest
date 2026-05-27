<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\GamificationService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ChallengeController extends Controller
{
    private const MINIMUM_LEVEL = 10;
    private const JOIN_GEM_COST = 100;
    private const CREATE_GEM_COST = 200;
    private const COMPLETION_XP_REWARD = 500;
    private const CREATOR_BONUS_JOINER_COUNT = 5;
    private const CREATOR_BONUS_XP_REWARD = 200;

    public function index(Request $request)
    {
        $user = $request->user();

        $challenges = DB::table('challenges')
            ->leftJoin('users', 'challenges.creator_id', '=', 'users.id')
            ->leftJoin('habit_categories', 'challenges.category_id', '=', 'habit_categories.id')
            ->whereIn('challenges.status', ['active', 'completed'])
            ->select(
                'challenges.*',
                'users.name as creator_name',
                'habit_categories.name as category_name',
                'habit_categories.slug as category_slug'
            )
            ->orderByDesc('challenges.created_at')
            ->get()
            ->map(function ($challenge) use ($user) {
                $joinedCount = DB::table('challenge_participants')
                    ->where('challenge_id', $challenge->id)
                    ->whereIn('status', ['joined', 'completed'])
                    ->count();

                $completedCount = DB::table('challenge_participants')
                    ->where('challenge_id', $challenge->id)
                    ->where('status', 'completed')
                    ->count();

                $participant = null;

                if ($user) {
                    $participant = DB::table('challenge_participants')
                        ->where('challenge_id', $challenge->id)
                        ->where('user_id', $user->id)
                        ->first();
                }

                $userParticipationStatus = $participant ? $participant->status : null;
                $userProgress = $participant && $participant->status === 'completed' ? 100 : 0;

                return [
                    'id' => (int) $challenge->id,
                    'creator_id' => (int) $challenge->creator_id,
                    'creator_name' => $challenge->creator_name,
                    'category_id' => $challenge->category_id !== null ? (int) $challenge->category_id : null,
                    'category_name' => $challenge->category_name,
                    'category_slug' => $challenge->category_slug,
                    'title' => $challenge->title,
                    'description' => $challenge->description,

                    'minimum_level' => (int) $challenge->minimum_level,
                    'join_gem_cost' => (int) $challenge->join_gem_cost,
                    'creator_gem_cost' => (int) $challenge->creator_gem_cost,
                    'gem_cost' => (int) $challenge->join_gem_cost,

                    'xp_reward' => (int) $challenge->xp_reward,
                    'creator_bonus_joiner_count' => (int) $challenge->creator_bonus_joiner_count,
                    'creator_bonus_xp_reward' => (int) $challenge->creator_bonus_xp_reward,

                    'max_participants' => $challenge->max_participants !== null ? (int) $challenge->max_participants : null,
                    'joined_count' => (int) $joinedCount,
                    'participants_count' => (int) $joinedCount,
                    'completed_count' => (int) $completedCount,

                    'user_participation_status' => $userParticipationStatus,
                    'user_progress' => $userProgress,
                    'can_join' => $userParticipationStatus === null,
                    'is_creator' => $user ? (int) $challenge->creator_id === (int) $user->id : false,

                    'start_date' => $challenge->start_date,
                    'end_date' => $challenge->end_date,
                    'status' => $challenge->status,
                    'created_at' => $challenge->created_at,
                    'updated_at' => $challenge->updated_at,
                ];
            });

        return response()->json($challenges);
    }

    public function store(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'category_id' => ['nullable', 'integer', 'exists:habit_categories,id'],
            'title' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string'],
            'max_participants' => ['nullable', 'integer', 'min:1'],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
        ]);

        $this->validateChallengeDateWindow($validated['start_date'], $validated['end_date']);

        $result = DB::transaction(function () use ($user, $validated) {
            $profile = DB::table('user_profiles')
                ->where('user_id', $user->id)
                ->lockForUpdate()
                ->first();

            if (! $profile) {
                throw ValidationException::withMessages([
                    'profile' => ['User profile not found.'],
                ]);
            }

            if ((int) $profile->current_level < self::MINIMUM_LEVEL) {
                throw ValidationException::withMessages([
                    'level' => ['You must be at least level 10 to create a challenge.'],
                ]);
            }

            if ((int) $profile->gems < self::CREATE_GEM_COST) {
                throw ValidationException::withMessages([
                    'gems' => ['Insufficient gems. You need 200 gems to create a challenge.'],
                ]);
            }

            DB::table('user_profiles')
                ->where('user_id', $user->id)
                ->update([
                    'gems' => (int) $profile->gems - self::CREATE_GEM_COST,
                    'updated_at' => now(),
                ]);

            $challengeId = DB::table('challenges')->insertGetId([
                'creator_id' => $user->id,
                'category_id' => $validated['category_id'] ?? null,
                'title' => $validated['title'],
                'description' => $validated['description'],
                'minimum_level' => self::MINIMUM_LEVEL,
                'join_gem_cost' => self::JOIN_GEM_COST,
                'creator_gem_cost' => self::CREATE_GEM_COST,
                'xp_reward' => self::COMPLETION_XP_REWARD,
                'creator_bonus_joiner_count' => self::CREATOR_BONUS_JOINER_COUNT,
                'creator_bonus_xp_reward' => self::CREATOR_BONUS_XP_REWARD,
                'max_participants' => $validated['max_participants'] ?? null,
                'start_date' => $validated['start_date'],
                'end_date' => $validated['end_date'],
                'status' => 'active',
                'created_by' => $user->id,
                'updated_by' => $user->id,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            DB::table('challenge_participants')->insert([
                'challenge_id' => $challengeId,
                'user_id' => $user->id,
                'status' => 'joined',
                'joined_at' => now(),
                'completed_at' => null,
                'xp_awarded' => 0,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            $this->recordWalletSpend(
                userId: $user->id,
                amount: self::CREATE_GEM_COST,
                transactionType: 'challenge_create',
                sourceType: 'challenge_create',
                sourceId: $challengeId,
                description: 'Created challenge: ' . $validated['title']
            );

            $updatedProfile = DB::table('user_profiles')
                ->where('user_id', $user->id)
                ->first();

            return [
                'message' => 'Challenge created successfully. 200 gems were used.',
                'challenge_id' => $challengeId,
                'profile' => [
                    'coins' => (int) $updatedProfile->coins,
                    'gems' => (int) $updatedProfile->gems,
                    'current_level' => (int) $updatedProfile->current_level,
                ],
            ];
        });

        return response()->json($result, 201);
    }

    public function join(Request $request, int $challengeId)
    {
        $user = $request->user();

        $result = DB::transaction(function () use ($user, $challengeId) {
            $challenge = DB::table('challenges')
                ->where('id', $challengeId)
                ->where('status', 'active')
                ->lockForUpdate()
                ->first();

            if (! $challenge) {
                abort(404, 'Active challenge not found.');
            }

            $profile = DB::table('user_profiles')
                ->where('user_id', $user->id)
                ->lockForUpdate()
                ->first();

            if (! $profile) {
                throw ValidationException::withMessages([
                    'profile' => ['User profile not found.'],
                ]);
            }

            if ((int) $profile->current_level < (int) $challenge->minimum_level) {
                throw ValidationException::withMessages([
                    'level' => ['You must be at least level 10 to join this challenge.'],
                ]);
            }

            $alreadyJoined = DB::table('challenge_participants')
                ->where('challenge_id', $challengeId)
                ->where('user_id', $user->id)
                ->whereIn('status', ['joined', 'completed'])
                ->exists();

            if ($alreadyJoined) {
                throw ValidationException::withMessages([
                    'challenge' => ['You already joined this challenge.'],
                ]);
            }

            if ($challenge->max_participants !== null) {
                $joinedCount = DB::table('challenge_participants')
                    ->where('challenge_id', $challengeId)
                    ->whereIn('status', ['joined', 'completed'])
                    ->count();

                if ($joinedCount >= (int) $challenge->max_participants) {
                    throw ValidationException::withMessages([
                        'challenge' => ['This challenge is already full.'],
                    ]);
                }
            }

            if ((int) $profile->gems < (int) $challenge->join_gem_cost) {
                throw ValidationException::withMessages([
                    'gems' => ['Insufficient gems. You need 100 gems to join this challenge.'],
                ]);
            }

            DB::table('user_profiles')
                ->where('user_id', $user->id)
                ->update([
                    'gems' => (int) $profile->gems - (int) $challenge->join_gem_cost,
                    'updated_at' => now(),
                ]);

            DB::table('challenge_participants')->insert([
                'challenge_id' => $challengeId,
                'user_id' => $user->id,
                'status' => 'joined',
                'joined_at' => now(),
                'completed_at' => null,
                'xp_awarded' => 0,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            $this->recordWalletSpend(
                userId: $user->id,
                amount: (int) $challenge->join_gem_cost,
                transactionType: 'challenge_join',
                sourceType: 'challenge_join',
                sourceId: $challengeId,
                description: 'Joined challenge: ' . $challenge->title
            );

            $creatorBonus = $this->awardCreatorJoinerBonusIfEligible($challenge);

            $updatedProfile = DB::table('user_profiles')
                ->where('user_id', $user->id)
                ->first();

            return [
                'message' => 'Challenge joined successfully. 100 gems were used.',
                'challenge_id' => $challengeId,
                'creator_bonus' => $creatorBonus,
                'profile' => [
                    'coins' => (int) $updatedProfile->coins,
                    'gems' => (int) $updatedProfile->gems,
                    'current_level' => (int) $updatedProfile->current_level,
                ],
            ];
        });

        return response()->json($result);
    }

    public function complete(Request $request, int $challengeId)
    {
        $user = $request->user();

        $result = DB::transaction(function () use ($user, $challengeId) {
            $challenge = DB::table('challenges')
                ->where('id', $challengeId)
                ->where('status', 'active')
                ->lockForUpdate()
                ->first();

            if (! $challenge) {
                abort(404, 'Active challenge not found.');
            }

            $participant = DB::table('challenge_participants')
                ->where('challenge_id', $challengeId)
                ->where('user_id', $user->id)
                ->lockForUpdate()
                ->first();

            if (! $participant) {
                throw ValidationException::withMessages([
                    'challenge' => ['You have not joined this challenge.'],
                ]);
            }

            if ($participant->status === 'completed') {
                throw ValidationException::withMessages([
                    'challenge' => ['You already completed this challenge.'],
                ]);
            }

            if ($participant->status !== 'joined') {
                throw ValidationException::withMessages([
                    'challenge' => ['This challenge cannot be completed from current status.'],
                ]);
            }

            $gamification = app(GamificationService::class);

            $rewardResult = $gamification->awardXp(
                userId: $user->id,
                baseXp: (int) $challenge->xp_reward,
                sourceType: 'challenge_completion',
                sourceId: (int) $participant->id,
                description: 'Challenge completion reward'
            );

            DB::table('challenge_participants')
                ->where('id', $participant->id)
                ->update([
                    'status' => 'completed',
                    'completed_at' => now(),
                    'xp_awarded' => $rewardResult['xp_awarded'],
                    'updated_at' => now(),
                ]);

            return [
                'message' => 'Challenge completed successfully. You earned 500 XP.',
                'challenge_id' => $challengeId,
                'xp_earned' => $rewardResult['xp_awarded'],
                'base_xp' => $rewardResult['base_xp'],
                'xp_multiplier' => $rewardResult['xp_multiplier'],
                'coins_earned' => $rewardResult['coins_earned'],
                'gems_earned' => $rewardResult['gems_earned'],
                'old_level' => $rewardResult['old_level'],
                'new_level' => $rewardResult['new_level'],
                'levels_gained' => $rewardResult['levels_gained'],
                'profile' => $rewardResult['profile'],
            ];
        });

        return response()->json($result);
    }

    public function leave(Request $request, int $challengeId)
    {
        throw ValidationException::withMessages([
            'challenge' => ['Leaving challenges is disabled because joining costs gems.'],
        ]);
    }

    private function validateChallengeDateWindow(string $startDate, string $endDate): void
    {
        $today = Carbon::today();
        $maxDate = Carbon::today()->addDays(7);

        $start = Carbon::parse($startDate)->startOfDay();
        $end = Carbon::parse($endDate)->startOfDay();

        if ($start->lt($today)) {
            throw ValidationException::withMessages([
                'start_date' => ['Challenge date cannot be in the past.'],
            ]);
        }

        if ($start->gt($maxDate) || $end->gt($maxDate)) {
            throw ValidationException::withMessages([
                'start_date' => ['Challenge date must be within 7 days from today.'],
            ]);
        }
    }

    private function awardCreatorJoinerBonusIfEligible(object $challenge): ?array
    {
        $requiredJoiners = (int) ($challenge->creator_bonus_joiner_count ?? self::CREATOR_BONUS_JOINER_COUNT);
        $bonusXp = (int) ($challenge->creator_bonus_xp_reward ?? self::CREATOR_BONUS_XP_REWARD);

        $joinedCount = DB::table('challenge_participants')
            ->where('challenge_id', $challenge->id)
            ->whereIn('status', ['joined', 'completed'])
            ->count();

        if ($joinedCount < $requiredJoiners) {
            return null;
        }

        $alreadyAwarded = DB::table('xp_transactions')
            ->where('user_id', $challenge->creator_id)
            ->where('source_type', 'reward_bonus')
            ->where('source_id', $challenge->id)
            ->where('description', 'Creator bonus: 5 users joined challenge')
            ->exists();

        if ($alreadyAwarded) {
            return null;
        }

        $gamification = app(GamificationService::class);

        $rewardResult = $gamification->awardXp(
            userId: (int) $challenge->creator_id,
            baseXp: $bonusXp,
            sourceType: 'reward_bonus',
            sourceId: (int) $challenge->id,
            description: 'Creator bonus: 5 users joined challenge'
        );

        return [
            'creator_id' => (int) $challenge->creator_id,
            'joined_count' => (int) $joinedCount,
            'required_joiners' => $requiredJoiners,
            'xp_earned' => $rewardResult['xp_awarded'],
            'base_xp' => $rewardResult['base_xp'],
            'xp_multiplier' => $rewardResult['xp_multiplier'],
        ];
    }

    private function recordWalletSpend(
        int $userId,
        int $amount,
        string $transactionType,
        string $sourceType,
        ?int $sourceId,
        string $description
    ): void {
        DB::table('wallet_transactions')->insert([
            'user_id' => $userId,
            'currency_type' => 'gems',
            'amount' => -abs($amount),
            'transaction_type' => $transactionType,
            'source_type' => $sourceType,
            'source_id' => $sourceId,
            'description' => $description,
            'created_by' => null,
            'created_at' => now(),
        ]);
    }
}