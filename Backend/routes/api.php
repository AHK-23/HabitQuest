<?php

use Illuminate\Support\Facades\Route;

// Auth
use App\Http\Controllers\Api\AuthController;

// User side controllers
use App\Http\Controllers\Api\BanAppealController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\HabitController;
use App\Http\Controllers\Api\HabitPlanController;
use App\Http\Controllers\Api\GamificationController;
use App\Http\Controllers\Api\CommunityController;
use App\Http\Controllers\Api\ForumController;
use App\Http\Controllers\Api\ChallengeController;
use App\Http\Controllers\Api\PartnerStoreController;
use App\Http\Controllers\Api\BillboardController;
use App\Http\Controllers\Api\ModeratorApplicationController;
use App\Http\Controllers\Api\LeaderboardController;
use App\Http\Controllers\Api\CommunityImageController;
use App\Http\Controllers\Api\MilestoneRewardController;
use App\Http\Controllers\Api\InventoryController;
use App\Http\Controllers\Api\StoreController;
use App\Http\Controllers\Api\LevelMapController;
use App\Http\Controllers\Api\AnalyticsController;
use App\Http\Controllers\Api\PartnershipRequestController;


// Admin controllers
use App\Http\Controllers\Api\Admin\AdminUserController;
use App\Http\Controllers\Api\Admin\AdminReportController;
use App\Http\Controllers\Api\Admin\AdminAuditLogController;
use App\Http\Controllers\Api\Admin\AdminPartnershipController;
use App\Http\Controllers\Api\Admin\AdminRewardController;
use App\Http\Controllers\Api\Admin\AdminInventoryItemController;
use App\Http\Controllers\Api\Admin\AdminBillboardController;
use App\Http\Controllers\Api\Admin\AdminModeratorApplicationController;
use App\Http\Controllers\Api\Admin\AdminDashboardController;
use App\Http\Controllers\Api\Admin\AdminStoreManagementController;
use App\Http\Controllers\Api\Admin\AdminGamificationManagementController;
use App\Http\Controllers\Api\Admin\AdminBanAppealController;
use App\Http\Controllers\Api\Admin\AdminPartnerManagementController;
use App\Http\Controllers\Api\Admin\AdminModeratorManagementController;

/*
|--------------------------------------------------------------------------
| HabitQuest API Routes
|--------------------------------------------------------------------------
*/

// Health check
Route::get('/test', function () {
    return response()->json([
        'message' => 'HabitQuest Laravel API is working',
    ]);
});

/*
|--------------------------------------------------------------------------
| Public Auth Routes
|--------------------------------------------------------------------------
*/

Route::post('/login', [AuthController::class, 'login']);
Route::post('/register', [AuthController::class, 'register']);
Route::post('/forgot-password-demo', [AuthController::class, 'forgotPasswordDemo']);

/*
|--------------------------------------------------------------------------
| Public Billboard Routes
|--------------------------------------------------------------------------
*/

Route::get('/billboard-images/active', [BillboardController::class, 'active']);

/*
|--------------------------------------------------------------------------
| Authenticated User Routes
|--------------------------------------------------------------------------
*/

Route::middleware('auth:sanctum')->group(function () {
    /*
    |--------------------------------------------------------------------------
    | Auth User
    |--------------------------------------------------------------------------
    */

    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::post('/profile/avatar', [AuthController::class, 'updateAvatar']);

    /*
    |--------------------------------------------------------------------------
    | Ban Appeals
    |--------------------------------------------------------------------------
    */

    Route::post('/ban-appeals', [BanAppealController::class, 'store']);
Route::get('/ban-appeals/status', [BanAppealController::class, 'status']);

    /*
    |--------------------------------------------------------------------------
    | Dashboard / Gamification
    |--------------------------------------------------------------------------
    */

    Route::get('/dashboard/stats', [DashboardController::class, 'stats']);
    Route::get('/level-map', [LevelMapController::class, 'index']);

    Route::get('/user-badges', [GamificationController::class, 'userBadges']);
    Route::get('/user-inventory', [GamificationController::class, 'userInventory']);
    Route::post('/user-inventory/{userInventoryId}/use', [GamificationController::class, 'useInventoryItem']);
    Route::get('/user-streaks', [GamificationController::class, 'userStreaks']);
    Route::get('/inventory/streak-restore-options', [InventoryController::class, 'streakRestoreOptions']);

    Route::get('/badges', [GamificationController::class, 'badges']);
    Route::get('/inventory-items', [GamificationController::class, 'inventoryItems']);
    Route::get('/level-rewards', [GamificationController::class, 'levelRewards']);
    Route::post('/level-rewards/{levelRewardId}/claim', [GamificationController::class, 'claimLevelReward']);

    Route::get('/xp-transactions', [GamificationController::class, 'xpTransactions']);
    Route::get('/wallet-transactions', [GamificationController::class, 'walletTransactions']);

    Route::get('/badges/claimable', [GamificationController::class, 'claimableBadges']);
Route::post('/badges/{badgeId}/claim', [GamificationController::class, 'claimBadge']);

    /*
    |--------------------------------------------------------------------------
    | Milestone Rewards
    |--------------------------------------------------------------------------
    | Users can view and claim eligible milestones.
    | Creating milestones is under admin routes.
    |--------------------------------------------------------------------------
    */

    Route::get('/milestone-rewards', [MilestoneRewardController::class, 'index']);
    Route::post('/milestone-rewards/{milestoneId}/claim', [MilestoneRewardController::class, 'claim']);

    /*
    |--------------------------------------------------------------------------
    | Inventory / Store
    |--------------------------------------------------------------------------
    */

    Route::get('/inventory', [InventoryController::class, 'index']);
    Route::post('/inventory/{inventoryItemId}/use', [InventoryController::class, 'useItem']);

    Route::get('/store', [StoreController::class, 'index']);
    Route::post('/store/items/{itemId}/buy', [StoreController::class, 'buyItem']);
    Route::post('/store/bundles/{bundleId}/buy', [StoreController::class, 'buyBundle']);
    Route::post('/store/currency-trades/{tradeId}/trade', [StoreController::class, 'tradeCurrency']);
    Route::post('/inventory/profile-frames/{inventoryItemId}/equip', [InventoryController::class, 'equipProfileFrame']);
Route::delete('/inventory/profile-frames/unequip', [InventoryController::class, 'unequipProfileFrame']);

    /*
    |--------------------------------------------------------------------------
    | Habit Categories / Habit Options
    |--------------------------------------------------------------------------
    */

    Route::get('/habit-categories', [HabitController::class, 'categories']);
    Route::get('/habit-categories/{categoryId}/habits', [HabitController::class, 'habitsByCategory']);
    Route::post('/habits/custom', [HabitController::class, 'storeCustomHabit']);

    /*
    |--------------------------------------------------------------------------
    | User Habit Plans / Weekly Schedule
    |--------------------------------------------------------------------------
    */

    Route::post('/user-habit-plans', [HabitPlanController::class, 'store']);

    Route::get('/user-habit-schedule/week', [
        HabitPlanController::class,
        'weeklySchedule',
    ]);

    Route::patch('/user-habit-schedule/{scheduleItemId}/complete', [
        HabitPlanController::class,
        'complete',
    ]);
    Route::delete('/user-habit-schedule/{scheduleItemId}', [
    HabitPlanController::class,
    'removeScheduleItem',
]);

Route::delete('/user-habit-plans/{planId}', [
    HabitPlanController::class,
    'removePlan',
]);

    /*
    |--------------------------------------------------------------------------
    | Leaderboard
    |--------------------------------------------------------------------------
    */

    Route::get('/leaderboard', [LeaderboardController::class, 'index']);
    Route::get('/analytics', [AnalyticsController::class, 'index']);

    /*
    |--------------------------------------------------------------------------
    | Old Daily Habit Tracking Routes
    |--------------------------------------------------------------------------
    | Kept for compatibility with older pages/components.
    |--------------------------------------------------------------------------
    */

    Route::get('/user-daily-habits/today', [HabitController::class, 'todayDailyHabits']);
    Route::post('/user-daily-habits', [HabitController::class, 'storeDailyHabit']);
    Route::patch('/user-daily-habits/{dailyHabitId}/status', [HabitController::class, 'updateDailyHabitStatus']);

    /*
    |--------------------------------------------------------------------------
    | Community Feed
    |--------------------------------------------------------------------------
    */

    Route::get('/posts', [CommunityController::class, 'posts']);
    Route::post('/posts', [CommunityController::class, 'storePost']);

    Route::get('/posts/{postId}/comments', [CommunityController::class, 'comments']);
    Route::post('/posts/{postId}/comments', [CommunityController::class, 'storeComment']);

    Route::post('/posts/{postId}/vote', [CommunityController::class, 'votePost']);
    Route::post('/comments/{commentId}/vote', [CommunityController::class, 'voteComment']);

    Route::post('/reports', [CommunityController::class, 'storeReport']);
    Route::post('/community/images', [CommunityImageController::class, 'store']);

    Route::delete('/posts/{postId}', [CommunityController::class, 'deletePost']);
Route::delete('/comments/{commentId}', [CommunityController::class, 'deleteComment']);

    /*
    |--------------------------------------------------------------------------
    | Forums / Q&A
    |--------------------------------------------------------------------------
    */

    Route::get('/forums', [ForumController::class, 'forums']);

    Route::get('/forums/{forumId}/threads', [ForumController::class, 'threads']);
    Route::post('/forums/{forumId}/threads', [ForumController::class, 'storeThread']);

    Route::get('/forum-threads/{threadId}/replies', [ForumController::class, 'replies']);
    Route::post('/forum-threads/{threadId}/replies', [ForumController::class, 'storeReply']);

    Route::post('/forum-replies/{replyId}/vote', [ForumController::class, 'voteReply']);
    Route::post('/forum-threads/{threadId}/accept-reply', [ForumController::class, 'acceptReply']);

    /*
    |--------------------------------------------------------------------------
    | Challenges
    |--------------------------------------------------------------------------
    */
    Route::get('/challenges', [ChallengeController::class, 'index']);
Route::post('/challenges', [ChallengeController::class, 'store']);
Route::post('/challenges/{challengeId}/join', [ChallengeController::class, 'join']);
Route::post('/challenges/{challengeId}/complete', [ChallengeController::class, 'complete']);
Route::post('/challenges/{challengeId}/leave', [ChallengeController::class, 'leave']);



    /*
    |--------------------------------------------------------------------------
    | Partner Store
    |--------------------------------------------------------------------------
    */
    Route::post('/partnership-requests', [PartnershipRequestController::class, 'store']);

    

    /*
    |--------------------------------------------------------------------------
    | Moderator Applications
    |--------------------------------------------------------------------------
    */

    Route::get('/moderator-application/status', [ModeratorApplicationController::class, 'status']);
Route::post('/moderator-application', [ModeratorApplicationController::class, 'store']);
});

/*
|--------------------------------------------------------------------------
| Admin / Super Admin / Moderator Routes
|--------------------------------------------------------------------------
| Permission groups:
| admin_or_super_admin    = admin + super_admin
| report_moderator_access = moderator + admin + super_admin
| super_admin_only        = super_admin only
|--------------------------------------------------------------------------
*/

/*
|--------------------------------------------------------------------------
| Admin + Super Admin Routes
|--------------------------------------------------------------------------
| Dashboard/user management, store management, and billboard management.
|--------------------------------------------------------------------------
*/

Route::middleware(['auth:sanctum', 'admin_or_super_admin'])
    ->prefix('admin')
    ->group(function () {
        /*
        |--------------------------------------------------------------------------
        | Users
        |--------------------------------------------------------------------------
        */
        Route::get('/dashboard', [AdminDashboardController::class, 'index']);

        Route::get('/users', [AdminUserController::class, 'index']);
        Route::patch('/users/{userId}/status', [AdminUserController::class, 'updateStatus']);

        Route::post('/users/{userId}/mute', [AdminUserController::class, 'mute']);
        Route::post('/users/{userId}/unmute', [AdminUserController::class, 'unmute']);

        Route::post('/users/{userId}/suspend', [AdminUserController::class, 'suspend']);
        Route::post('/users/{userId}/unsuspend', [AdminUserController::class, 'unsuspend']);

        Route::post('/users/{userId}/ban', [AdminUserController::class, 'ban']);
        Route::post('/users/{userId}/unban', [AdminUserController::class, 'unban']);

        Route::post('/users/{userId}/make-moderator', [AdminUserController::class, 'makeModerator']);
        Route::post('/users/{userId}/remove-moderator', [AdminUserController::class, 'removeModerator']);

        Route::patch('/users/{userId}/stats', [AdminUserController::class, 'adjustStats']);
        Route::get('/appeals', [AdminBanAppealController::class, 'index']);
Route::post('/appeals/{appealId}/accept', [AdminBanAppealController::class, 'accept']);
Route::post('/appeals/{appealId}/reject', [AdminBanAppealController::class, 'reject']);

Route::get('/moderator-management', [AdminModeratorManagementController::class, 'index']);
Route::post('/moderator-management/applications/{applicationId}/approve', [AdminModeratorManagementController::class, 'approve']);
Route::post('/moderator-management/applications/{applicationId}/reject', [AdminModeratorManagementController::class, 'reject']);
Route::post('/moderator-management/moderators/{userId}/remove', [AdminModeratorManagementController::class, 'removeModerator']);

        /*
        |--------------------------------------------------------------------------
        | Store Management
        |--------------------------------------------------------------------------
        | Super Admin and Admin can manage store items and bundles.
        | Current controller name is AdminGamificationController, but these routes
        | are store-management routes.
        |--------------------------------------------------------------------------
        */
        Route::get('/store-management', [AdminStoreManagementController::class, 'index']);

Route::post('/store-management/items', [AdminStoreManagementController::class, 'createItem']);
Route::post('/store-management/profile-frames', [AdminStoreManagementController::class, 'createProfileFrame']);
Route::patch('/store-management/items/{itemId}/sell', [AdminStoreManagementController::class, 'sellItem']);

Route::post('/store-management/bundles', [AdminStoreManagementController::class, 'createBundle']);
Route::patch('/store-management/bundles/{bundleId}/sell', [AdminStoreManagementController::class, 'sellBundle']);

Route::post('/store-management/currency-trades', [AdminStoreManagementController::class, 'createCurrencyTrade']);

Route::post('/store-management/images', [AdminStoreManagementController::class, 'uploadImage']);
Route::delete('/store-management/items/{itemId}', [AdminStoreManagementController::class, 'deleteItem']);

Route::delete('/store-management/bundles/{bundleId}', [AdminStoreManagementController::class, 'deleteBundle']);

        /*
        |--------------------------------------------------------------------------
        | Billboard Images
        |--------------------------------------------------------------------------
        */

        Route::get('/billboard-images', [AdminBillboardController::class, 'index']);
        Route::post('/billboard-images', [AdminBillboardController::class, 'store']);
        Route::patch('/billboard-images/{billboardId}', [AdminBillboardController::class, 'update']);
        Route::delete('/billboard-images/{billboardId}', [AdminBillboardController::class, 'destroy']);

    });

/*
|--------------------------------------------------------------------------
| Report Management Routes
|--------------------------------------------------------------------------
| Super Admin, Admin, and Moderator can access report cards and moderation
| actions from report management.
|--------------------------------------------------------------------------
*/

Route::middleware(['auth:sanctum', 'report_moderator_access'])
    ->prefix('admin')
    ->group(function () {
        Route::get('/reports', [AdminReportController::class, 'index']);
        Route::patch('/reports/{reportId}/resolve', [AdminReportController::class, 'resolve']);
        Route::patch('/reports/{reportId}/reject', [AdminReportController::class, 'reject']);
        Route::patch('/reports/{reportId}/remove-content', [AdminReportController::class, 'removeContent']);

        Route::patch('/reports/{reportId}/mute-user', [AdminReportController::class, 'muteReportedUser']);
        Route::patch('/reports/{reportId}/suspend-user', [AdminReportController::class, 'suspendReportedUser']);
        Route::patch('/reports/{reportId}/ban-user', [AdminReportController::class, 'banReportedUser']);
    });

/*
|--------------------------------------------------------------------------
| Super Admin Only Routes
|--------------------------------------------------------------------------
| Gamification management, partner management, and audit logs.
|--------------------------------------------------------------------------
*/

Route::middleware(['auth:sanctum', 'super_admin_only'])
    ->prefix('admin')
    ->group(function () {
        /*
        |--------------------------------------------------------------------------
        | Partner Management
        |--------------------------------------------------------------------------
        */

        Route::get('/partnership-requests', [AdminPartnershipController::class, 'index']);
        Route::get('/partner-management', [AdminPartnerManagementController::class, 'index']);
        Route::delete('/partner-management/partners/{partnerId}', [AdminPartnerManagementController::class, 'destroyPartner']);

        /*
        |--------------------------------------------------------------------------
        | Audit Logs
        |--------------------------------------------------------------------------
        */

        Route::get('/audit-logs', [AdminAuditLogController::class, 'index']);

        /*
        |--------------------------------------------------------------------------
        | Gamification Management: Milestone Rewards
        |--------------------------------------------------------------------------
        */

        Route::post('/milestone-rewards', [MilestoneRewardController::class, 'store']);
        Route::get('/gamification-management', [AdminGamificationManagementController::class, 'index']);

Route::post('/gamification-management/badges', [AdminGamificationManagementController::class, 'createBadge']);

Route::post('/gamification-management/milestones', [AdminGamificationManagementController::class, 'createMilestone']);

Route::post('/gamification-management/images', [AdminGamificationManagementController::class, 'uploadImage']);

        /*
        |--------------------------------------------------------------------------
        | Gamification Management: Level Rewards
        |--------------------------------------------------------------------------
        */

        Route::get('/level-rewards', [AdminRewardController::class, 'index']);
        Route::post('/level-rewards', [AdminRewardController::class, 'store']);
        Route::patch('/level-rewards/{levelRewardId}', [AdminRewardController::class, 'update']);


        /*
        |--------------------------------------------------------------------------
        | Gamification Management: Inventory Reward Items
        |--------------------------------------------------------------------------
        */

        Route::post('/inventory-items', [AdminInventoryItemController::class, 'store']);
        Route::patch('/inventory-items/{inventoryItemId}', [AdminInventoryItemController::class, 'update']);

        /*
        |--------------------------------------------------------------------------
        | Moderator Applications
        |--------------------------------------------------------------------------
        | Kept super-admin-only for now.
        | Direct make/remove moderator is available to admin + super admin above.
        |--------------------------------------------------------------------------
        */

        Route::get('/moderator-applications', [AdminModeratorApplicationController::class, 'index']);
        Route::patch('/moderator-applications/{applicationId}/approve', [AdminModeratorApplicationController::class, 'approve']);
        Route::patch('/moderator-applications/{applicationId}/reject', [AdminModeratorApplicationController::class, 'reject']);
    });