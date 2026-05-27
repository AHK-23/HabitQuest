-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: May 27, 2026 at 10:28 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `habitquest_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `admin_audit_logs`
--

CREATE TABLE `admin_audit_logs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `admin_id` bigint(20) UNSIGNED DEFAULT NULL,
  `action` varchar(150) NOT NULL,
  `target_type` varchar(100) DEFAULT NULL,
  `target_id` bigint(20) UNSIGNED DEFAULT NULL,
  `old_value` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`old_value`)),
  `new_value` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`new_value`)),
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `description` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `audit_logs`
--

CREATE TABLE `audit_logs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `actor_id` bigint(20) UNSIGNED NOT NULL,
  `actor_role` enum('super_admin','admin','moderator') NOT NULL,
  `action` varchar(100) NOT NULL,
  `target_type` varchar(100) DEFAULT NULL,
  `target_id` bigint(20) UNSIGNED DEFAULT NULL,
  `description` text DEFAULT NULL,
  `metadata` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`metadata`)),
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `audit_logs`
--

INSERT INTO `audit_logs` (`id`, `actor_id`, `actor_role`, `action`, `target_type`, `target_id`, `description`, `metadata`, `ip_address`, `user_agent`, `created_at`) VALUES
(1, 1, 'super_admin', 'mute_user', 'user', 2, 'Muted user beginner@habitquest.com for 7 day(s).', '{\"duration_days\":7,\"muted_until\":\"2026-05-31 22:40:33\",\"reason\":\"Testing mute duration\"}', '127.0.0.1', 'Mozilla/5.0 (Windows NT; Windows NT 10.0; en-US) WindowsPowerShell/5.1.26100.8457', '2026-05-24 16:10:33'),
(2, 3, 'admin', 'remove_reported_content', 'post', 1, 'Removed reported post #1.', '{\"report_id\":3,\"admin_note\":null}', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', '2026-05-24 17:55:15'),
(3, 3, 'admin', 'remove_reported_content', 'post', 1, 'Removed reported post #1.', '{\"report_id\":3,\"admin_note\":null}', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', '2026-05-24 17:55:19'),
(4, 3, 'admin', 'reject_report', 'report', 4, 'Rejected report #4.', '{\"reportable_type\":\"comment\",\"reportable_id\":3,\"admin_note\":null}', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', '2026-05-24 18:11:10'),
(5, 3, 'admin', 'reject_report', 'report', 3, 'Rejected report #3.', '{\"reportable_type\":\"post\",\"reportable_id\":1,\"admin_note\":null}', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', '2026-05-24 18:14:43'),
(6, 3, 'admin', 'remove_reported_content', 'comment', 5, 'Removed reported comment #5.', '{\"report_id\":5,\"admin_note\":null}', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', '2026-05-24 18:21:22'),
(7, 1, 'super_admin', 'create_store_item', 'inventory_item', 17, 'Created store item 2x XP Booster - 1 Day.', '{\"name\":\"2x XP Booster - 1 Day\",\"item_type\":\"xp_booster\",\"effect_type\":\"xp_multiplier\",\"effect_value\":2,\"duration_minutes\":1440,\"image_url\":null,\"description\":null,\"stock_quantity\":null,\"max_purchase_per_user\":null}', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', '2026-05-24 21:42:30'),
(8, 1, 'super_admin', 'set_store_item_price', 'inventory_item', 17, 'Set selling price for item 2x XP Booster - 1 Day.', '{\"coin_price\":300,\"gem_price\":10,\"is_purchasable\":true,\"is_active\":true}', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', '2026-05-24 21:49:19'),
(9, 1, 'super_admin', 'set_store_item_price', 'inventory_item', 6, 'Set selling price for item Golden Frame.', '{\"coin_price\":300,\"gem_price\":50,\"is_purchasable\":true,\"is_active\":true}', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', '2026-05-24 22:35:11'),
(10, 1, 'super_admin', 'delete_store_item', 'inventory_item', 6, 'Deleted unsold store item Golden Frame.', '{\"item_name\":\"Golden Frame\",\"item_type\":\"profile_frame\"}', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', '2026-05-24 22:47:44'),
(11, 1, 'super_admin', 'create_badge', 'badge', 2, 'Created badge Level 150 Badge.', '{\"name\":\"Level 150 Badge\",\"description\":\"Awarded for reaching level 150.\",\"icon_url\":null,\"badge_type\":\"level_milestone\",\"required_amount\":150,\"is_active\":true,\"is_backward_claimable\":true,\"reward\":{\"reward_type\":\"coins\",\"amount\":300}}', '127.0.0.1', 'Mozilla/5.0 (Windows NT; Windows NT 10.0; en-US) WindowsPowerShell/5.1.26100.8457', '2026-05-24 23:18:34'),
(12, 1, 'super_admin', 'create_badge', 'badge', 3, 'Created badge 10 day login badge.', '{\"name\":\"10 day login badge\",\"description\":null,\"icon_url\":null,\"badge_type\":\"login_streak\",\"required_amount\":10,\"is_active\":true,\"is_backward_claimable\":true,\"reward\":{\"reward_type\":\"streak_restore\",\"amount\":1}}', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', '2026-05-24 23:26:16'),
(13, 1, 'super_admin', 'create_profile_frame', 'inventory_item', 18, 'Created profile frame Wood Painting Frame.', '{\"name\":\"Wood Painting Frame\",\"image_url\":\"http:\\/\\/127.0.0.1:8000\\/storage\\/uploads\\/profile-frames\\/lI3HCGA6ALinxjgVXdguROL3ttDNHFqua6rrZGXU.png\",\"description\":\"Frame like a painting\"}', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', '2026-05-27 12:18:58'),
(14, 1, 'super_admin', 'set_store_item_price', 'inventory_item', 18, 'Set selling price for item Wood Painting Frame.', '{\"coin_price\":50,\"gem_price\":0,\"is_purchasable\":true,\"is_active\":true}', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', '2026-05-27 12:19:07');

-- --------------------------------------------------------

--
-- Table structure for table `badges`
--

CREATE TABLE `badges` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(150) NOT NULL,
  `slug` varchar(150) NOT NULL,
  `description` text DEFAULT NULL,
  `icon_url` varchar(500) DEFAULT NULL,
  `badge_type` enum('login_streak','habit_completion','level_milestone','challenge_completion','community_activity','special_event') NOT NULL,
  `condition_key` varchar(100) NOT NULL,
  `condition_value` int(10) UNSIGNED NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `is_backward_claimable` tinyint(1) NOT NULL DEFAULT 1,
  `display_order` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `created_by` bigint(20) UNSIGNED DEFAULT NULL,
  `updated_by` bigint(20) UNSIGNED DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `badges`
--

INSERT INTO `badges` (`id`, `name`, `slug`, `description`, `icon_url`, `badge_type`, `condition_key`, `condition_value`, `is_active`, `is_backward_claimable`, `display_order`, `created_by`, `updated_by`, `created_at`, `updated_at`) VALUES
(1, 'First Habit Badge', 'first-habit-badge', 'Awarded for completing the first habit.', NULL, 'habit_completion', 'completed_habits', 1, 1, 1, 1, 1, 1, '2026-05-23 05:25:09', '2026-05-23 05:25:09'),
(2, 'Level 150 Badge', 'level-150-badge', 'Awarded for reaching level 150.', NULL, 'level_milestone', 'level', 150, 1, 1, 0, 1, 1, '2026-05-24 23:18:34', '2026-05-24 23:18:34'),
(3, '10 day login badge', '10-day-login-badge', NULL, NULL, 'login_streak', 'login_streak', 10, 1, 1, 0, 1, 1, '2026-05-24 23:26:16', '2026-05-24 23:26:16');

-- --------------------------------------------------------

--
-- Table structure for table `badge_reward_items`
--

CREATE TABLE `badge_reward_items` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `badge_id` bigint(20) UNSIGNED NOT NULL,
  `reward_type` enum('coins','gems','xp_booster','streak_restore','coupon') NOT NULL,
  `reward_name` varchar(150) DEFAULT NULL,
  `reward_value` int(10) UNSIGNED DEFAULT NULL,
  `quantity` int(10) UNSIGNED NOT NULL DEFAULT 1,
  `booster_multiplier` decimal(4,2) DEFAULT NULL,
  `booster_duration_days` int(10) UNSIGNED DEFAULT NULL,
  `coupon_name` varchar(150) DEFAULT NULL,
  `coupon_description` text DEFAULT NULL,
  `coupon_image_url` varchar(500) DEFAULT NULL,
  `description` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `badge_reward_items`
--

INSERT INTO `badge_reward_items` (`id`, `badge_id`, `reward_type`, `reward_name`, `reward_value`, `quantity`, `booster_multiplier`, `booster_duration_days`, `coupon_name`, `coupon_description`, `coupon_image_url`, `description`, `created_at`, `updated_at`) VALUES
(1, 2, 'coins', '300 Coins', 300, 1, NULL, NULL, NULL, NULL, NULL, 'Coin reward', '2026-05-24 23:18:34', '2026-05-24 23:18:34'),
(2, 3, 'streak_restore', '1 Streak Restore', NULL, 1, NULL, NULL, NULL, NULL, NULL, 'Streak restore reward', '2026-05-24 23:26:16', '2026-05-24 23:26:16');

-- --------------------------------------------------------

--
-- Table structure for table `ban_appeals`
--

CREATE TABLE `ban_appeals` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `email` varchar(255) NOT NULL,
  `appeal_reason` text NOT NULL,
  `status` enum('pending','accepted','rejected') NOT NULL DEFAULT 'pending',
  `reviewed_by` bigint(20) UNSIGNED DEFAULT NULL,
  `admin_note` text DEFAULT NULL,
  `reviewed_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `ban_appeals`
--

INSERT INTO `ban_appeals` (`id`, `user_id`, `email`, `appeal_reason`, `status`, `reviewed_by`, `admin_note`, `reviewed_at`, `created_at`, `updated_at`) VALUES
(1, 7, 'banned@habitquest.com', 'I understand the community rules now. Please review my account again.', 'pending', NULL, NULL, NULL, '2026-05-21 21:24:04', '2026-05-25 07:15:28');

-- --------------------------------------------------------

--
-- Table structure for table `billboard_images`
--

CREATE TABLE `billboard_images` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `title` varchar(150) NOT NULL,
  `subtitle` varchar(255) DEFAULT NULL,
  `image_url` varchar(500) NOT NULL,
  `link_url` varchar(500) DEFAULT NULL,
  `display_order` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `status` enum('active','inactive','scheduled','expired') NOT NULL DEFAULT 'inactive',
  `starts_at` timestamp NULL DEFAULT NULL,
  `ends_at` timestamp NULL DEFAULT NULL,
  `created_by` bigint(20) UNSIGNED DEFAULT NULL,
  `updated_by` bigint(20) UNSIGNED DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `billboard_images`
--

INSERT INTO `billboard_images` (`id`, `title`, `subtitle`, `image_url`, `link_url`, `display_order`, `status`, `starts_at`, `ends_at`, `created_by`, `updated_by`, `created_at`, `updated_at`) VALUES
(1, 'Welcome to HabitQuest', 'Build habits and earn rewards', 'https://picsum.photos/1200/400', NULL, 1, 'active', NULL, NULL, 1, 1, '2026-05-23 05:03:25', '2026-05-23 05:03:25');

-- --------------------------------------------------------

--
-- Table structure for table `challenges`
--

CREATE TABLE `challenges` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `creator_id` bigint(20) UNSIGNED NOT NULL,
  `category_id` bigint(20) UNSIGNED DEFAULT NULL,
  `title` varchar(255) NOT NULL,
  `description` text NOT NULL,
  `minimum_level` int(10) UNSIGNED NOT NULL DEFAULT 1,
  `join_gem_cost` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `creator_gem_cost` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `xp_reward` int(10) UNSIGNED NOT NULL DEFAULT 500,
  `creator_bonus_joiner_count` int(10) UNSIGNED NOT NULL DEFAULT 5,
  `creator_bonus_xp_reward` int(10) UNSIGNED NOT NULL DEFAULT 200,
  `max_participants` int(10) UNSIGNED DEFAULT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `status` enum('draft','pending_review','active','completed','cancelled','rejected') NOT NULL DEFAULT 'pending_review',
  `created_by` bigint(20) UNSIGNED DEFAULT NULL,
  `updated_by` bigint(20) UNSIGNED DEFAULT NULL,
  `reviewed_by` bigint(20) UNSIGNED DEFAULT NULL,
  `reviewed_at` timestamp NULL DEFAULT NULL,
  `admin_note` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ;

--
-- Dumping data for table `challenges`
--

INSERT INTO `challenges` (`id`, `creator_id`, `category_id`, `title`, `description`, `minimum_level`, `join_gem_cost`, `creator_gem_cost`, `xp_reward`, `creator_bonus_joiner_count`, `creator_bonus_xp_reward`, `max_participants`, `start_date`, `end_date`, `status`, `created_by`, `updated_by`, `reviewed_by`, `reviewed_at`, `admin_note`, `created_at`, `updated_at`) VALUES
(1, 2, 1, '7-Day Running Challenge', 'Complete the running task for this challenge.', 10, 100, 200, 500, 5, 200, 10, '2026-05-24', '2026-05-31', 'active', 2, 2, NULL, NULL, NULL, '2026-05-24 08:58:49', '2026-05-24 08:58:49');

-- --------------------------------------------------------

--
-- Table structure for table `challenge_participants`
--

CREATE TABLE `challenge_participants` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `challenge_id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `status` enum('joined','completed','failed','left','disqualified') NOT NULL DEFAULT 'joined',
  `joined_at` timestamp NULL DEFAULT current_timestamp(),
  `completed_at` timestamp NULL DEFAULT NULL,
  `xp_awarded` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `challenge_participants`
--

INSERT INTO `challenge_participants` (`id`, `challenge_id`, `user_id`, `status`, `joined_at`, `completed_at`, `xp_awarded`, `created_at`, `updated_at`) VALUES
(1, 1, 2, 'completed', '2026-05-24 08:58:49', '2026-05-24 08:59:20', 1000, '2026-05-24 08:58:49', '2026-05-24 08:59:20');

-- --------------------------------------------------------

--
-- Table structure for table `challenge_rewards`
--

CREATE TABLE `challenge_rewards` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `challenge_id` bigint(20) UNSIGNED NOT NULL,
  `reward_target` enum('participant','creator') NOT NULL,
  `condition_type` enum('completion','minimum_joiners','top_rank','manual') NOT NULL DEFAULT 'completion',
  `condition_value` int(10) UNSIGNED DEFAULT NULL,
  `reward_type` enum('xp','coins','gems','coupon','xp_booster','streak_restore','profile_frame','badge') NOT NULL,
  `reward_value` int(10) UNSIGNED DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_by` bigint(20) UNSIGNED DEFAULT NULL,
  `updated_by` bigint(20) UNSIGNED DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `comment_votes`
--

CREATE TABLE `comment_votes` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `comment_id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `vote_type` enum('upvote','downvote') NOT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `comment_votes`
--

INSERT INTO `comment_votes` (`id`, `comment_id`, `user_id`, `vote_type`, `created_at`, `updated_at`) VALUES
(1, 3, 2, 'upvote', '2026-05-23 20:36:58', '2026-05-23 21:17:50');

-- --------------------------------------------------------

--
-- Table structure for table `coupons`
--

CREATE TABLE `coupons` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `partner_offer_id` bigint(20) UNSIGNED NOT NULL,
  `code` varchar(100) NOT NULL,
  `discount_type` enum('percentage','fixed','none') NOT NULL DEFAULT 'none',
  `discount_value` decimal(8,2) DEFAULT NULL,
  `usage_limit` int(10) UNSIGNED DEFAULT NULL,
  `used_count` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `expires_at` timestamp NULL DEFAULT NULL,
  `status` enum('active','expired','disabled') NOT NULL DEFAULT 'active',
  `created_by` bigint(20) UNSIGNED DEFAULT NULL,
  `updated_by` bigint(20) UNSIGNED DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `forums`
--

CREATE TABLE `forums` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(150) NOT NULL,
  `slug` varchar(150) NOT NULL,
  `description` text DEFAULT NULL,
  `forum_type` enum('general','health','education','creative','support','announcement') NOT NULL DEFAULT 'general',
  `display_order` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_by` bigint(20) UNSIGNED DEFAULT NULL,
  `updated_by` bigint(20) UNSIGNED DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `forum_replies`
--

CREATE TABLE `forum_replies` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `thread_id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `parent_reply_id` bigint(20) UNSIGNED DEFAULT NULL,
  `body` text NOT NULL,
  `status` enum('published','hidden','deleted','under_review') NOT NULL DEFAULT 'published',
  `is_accepted_answer` tinyint(1) NOT NULL DEFAULT 0,
  `upvote_count` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `downvote_count` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `forum_reply_votes`
--

CREATE TABLE `forum_reply_votes` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `reply_id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `vote_type` enum('upvote','downvote') NOT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `forum_threads`
--

CREATE TABLE `forum_threads` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `forum_id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `title` varchar(255) NOT NULL,
  `body` text NOT NULL,
  `status` enum('open','closed','hidden','deleted','under_review') NOT NULL DEFAULT 'open',
  `is_pinned` tinyint(1) NOT NULL DEFAULT 0,
  `is_locked` tinyint(1) NOT NULL DEFAULT 0,
  `view_count` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `reply_count` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `habits`
--

CREATE TABLE `habits` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `category_id` bigint(20) UNSIGNED NOT NULL,
  `created_by_user_id` bigint(20) UNSIGNED DEFAULT NULL,
  `name` varchar(100) NOT NULL,
  `slug` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `icon` varchar(50) DEFAULT NULL,
  `habit_type` enum('system','custom') NOT NULL DEFAULT 'system',
  `base_xp_reward` int(10) UNSIGNED NOT NULL DEFAULT 100,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `status` enum('active','inactive','pending_review','rejected') NOT NULL DEFAULT 'active',
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `habits`
--

INSERT INTO `habits` (`id`, `category_id`, `created_by_user_id`, `name`, `slug`, `description`, `icon`, `habit_type`, `base_xp_reward`, `is_active`, `status`, `created_at`, `updated_at`) VALUES
(1, 1, NULL, 'Gym', 'gym', 'Gym workout or strength training practice.', 'Dumbbell', 'system', 120, 1, 'active', '2026-05-21 21:31:31', '2026-05-23 18:24:06'),
(2, 1, NULL, 'Walking', 'walking', 'Walking for health and daily movement.', 'Footprints', 'system', 80, 1, 'active', '2026-05-21 21:31:31', '2026-05-23 18:24:06'),
(3, 1, NULL, 'Running', 'running', 'Running or jogging practice.', 'Activity', 'system', 100, 1, 'active', '2026-05-21 21:31:31', '2026-05-23 18:24:06'),
(4, 1, NULL, 'Swimming', 'swimming', 'Swimming practice for fitness.', NULL, 'system', 120, 1, 'active', '2026-05-21 21:31:31', '2026-05-21 21:31:31'),
(5, 1, NULL, 'Hiking', 'hiking', 'Outdoor hiking or trail walking.', NULL, 'system', 120, 1, 'active', '2026-05-21 21:31:31', '2026-05-21 21:31:31'),
(6, 1, NULL, 'Biking', 'biking', 'Cycling or biking practice.', NULL, 'system', 100, 1, 'active', '2026-05-21 21:31:31', '2026-05-21 21:31:31'),
(7, 1, NULL, 'Pilates', 'pilates', 'Pilates exercise practice.', NULL, 'system', 100, 1, 'active', '2026-05-21 21:31:31', '2026-05-21 21:31:31'),
(8, 1, NULL, 'Yoga', 'yoga', 'Yoga and flexibility practice.', NULL, 'system', 100, 1, 'active', '2026-05-21 21:31:31', '2026-05-21 21:31:31'),
(9, 1, NULL, 'Boxing', 'boxing', 'Boxing training or boxing fitness.', NULL, 'system', 120, 1, 'active', '2026-05-21 21:31:31', '2026-05-21 21:31:31'),
(10, 1, NULL, 'Tennis', 'tennis', 'Tennis practice or match play.', NULL, 'system', 100, 1, 'active', '2026-05-21 21:31:31', '2026-05-21 21:31:31'),
(11, 1, NULL, 'Badminton', 'badminton', 'Badminton practice or match play.', NULL, 'system', 100, 1, 'active', '2026-05-21 21:31:31', '2026-05-21 21:31:31'),
(12, 1, NULL, 'Basketball', 'basketball', 'Basketball practice or match play.', NULL, 'system', 100, 1, 'active', '2026-05-21 21:31:31', '2026-05-21 21:31:31'),
(13, 1, NULL, 'Football', 'football', 'Football training or match play.', NULL, 'system', 100, 1, 'active', '2026-05-21 21:31:31', '2026-05-21 21:31:31'),
(14, 1, NULL, 'Volleyball', 'volleyball', 'Volleyball practice or match play.', NULL, 'system', 100, 1, 'active', '2026-05-21 21:31:31', '2026-05-21 21:31:31'),
(15, 1, NULL, 'Golfing', 'golfing', 'Golf practice or playing golf.', NULL, 'system', 90, 1, 'active', '2026-05-21 21:31:31', '2026-05-21 21:31:31'),
(16, 1, NULL, 'Cardio', 'cardio', 'Cardio exercise and endurance training.', NULL, 'system', 100, 1, 'active', '2026-05-21 21:31:31', '2026-05-21 21:31:31'),
(17, 2, NULL, 'Learning Language', 'learning-language', 'Practice learning a new language.', 'Languages', 'system', 120, 1, 'active', '2026-05-21 21:31:40', '2026-05-23 18:24:06'),
(18, 2, NULL, 'Read Books', 'read-books', 'Read books or study materials.', NULL, 'system', 100, 1, 'active', '2026-05-21 21:31:40', '2026-05-21 21:31:40'),
(19, 2, NULL, 'Coding Practice', 'coding-practice', 'Practice coding or programming.', 'Code2', 'system', 120, 1, 'active', '2026-05-21 21:31:40', '2026-05-23 18:24:06'),
(20, 2, NULL, 'Public Speaking', 'public-speaking', 'Practice speaking, presentation, or communication skills.', NULL, 'system', 110, 1, 'active', '2026-05-21 21:31:40', '2026-05-21 21:31:40'),
(21, 2, NULL, 'Audiobook Listening', 'audiobook-listening', 'Listen to educational audiobooks.', NULL, 'system', 90, 1, 'active', '2026-05-21 21:31:40', '2026-05-21 21:31:40'),
(22, 2, NULL, 'Studying', 'studying', 'Study for school, work, or personal learning.', 'GraduationCap', 'system', 100, 1, 'active', '2026-05-21 21:31:40', '2026-05-23 18:24:06'),
(23, 3, NULL, 'Piano', 'piano', 'Practice playing piano.', 'Music', 'system', 100, 1, 'active', '2026-05-21 21:31:51', '2026-05-23 18:24:06'),
(24, 3, NULL, 'Guitar', 'guitar', 'Practice playing guitar.', 'Guitar', 'system', 100, 1, 'active', '2026-05-21 21:31:51', '2026-05-23 18:24:06'),
(25, 3, NULL, 'Photography', 'photography', 'Practice photography skills.', 'Camera', 'system', 100, 1, 'active', '2026-05-21 21:31:51', '2026-05-23 18:24:06'),
(26, 3, NULL, 'Videography', 'videography', 'Practice video shooting or editing skills.', 'Video', 'system', 100, 1, 'active', '2026-05-21 21:31:51', '2026-05-23 18:24:06'),
(27, 3, NULL, 'Calligraphy', 'calligraphy', 'Practice handwriting or calligraphy art.', NULL, 'system', 90, 1, 'active', '2026-05-21 21:31:51', '2026-05-21 21:31:51'),
(28, 3, NULL, 'Origami', 'origami', 'Practice paper folding and origami art.', NULL, 'system', 90, 1, 'active', '2026-05-21 21:31:51', '2026-05-21 21:31:51'),
(29, 3, NULL, 'Knitting', 'knitting', 'Practice knitting skills.', NULL, 'system', 90, 1, 'active', '2026-05-21 21:31:51', '2026-05-21 21:31:51'),
(30, 3, NULL, 'Crocheting', 'crocheting', 'Practice crocheting skills.', NULL, 'system', 90, 1, 'active', '2026-05-21 21:31:51', '2026-05-21 21:31:51'),
(31, 3, NULL, 'Makeup Practice', 'makeup-practice', 'Practice makeup techniques and styling.', NULL, 'system', 90, 1, 'active', '2026-05-21 21:31:51', '2026-05-21 21:31:51'),
(32, 3, NULL, 'Poem Writing', 'poem-writing', 'Practice writing poems or creative writing.', 'PenTool', 'system', 100, 1, 'active', '2026-05-21 21:31:51', '2026-05-23 18:24:06'),
(33, 3, NULL, 'Learn Music', 'learn-music', 'Learn music theory or music skills.', NULL, 'system', 100, 1, 'active', '2026-05-21 21:31:51', '2026-05-21 21:31:51'),
(34, 3, NULL, 'Painting', 'painting', 'Practice painting or color artwork.', NULL, 'system', 100, 1, 'active', '2026-05-21 21:31:51', '2026-05-21 21:31:51'),
(35, 3, NULL, 'Drawing', 'drawing', 'Practice drawing or sketching.', 'Paintbrush', 'system', 100, 1, 'active', '2026-05-21 21:31:51', '2026-05-23 18:24:06'),
(36, 3, NULL, 'Pottery', 'pottery', 'Practice pottery or clay art.', NULL, 'system', 100, 1, 'active', '2026-05-21 21:31:51', '2026-05-21 21:31:51'),
(37, 1, 2, 'Morning Stretching', 'morning-stretching', 'Custom health practice created by Beginner User.', NULL, 'custom', 80, 1, 'active', '2026-05-21 21:32:03', '2026-05-21 21:32:03'),
(38, 2, 3, 'Learning Japanese', 'learning-japanese', 'Custom education practice created by Active Habit User.', NULL, 'custom', 120, 1, 'active', '2026-05-21 21:32:03', '2026-05-21 21:32:03'),
(39, 3, 5, 'Digital Illustration', 'digital-illustration', 'Custom creative practice created by Reward Demo User.', NULL, 'custom', 110, 1, 'active', '2026-05-21 21:32:03', '2026-05-21 21:32:03'),
(40, 1, 2, 'Morning Stretch', 'morning-stretch-user-2', 'Custom habit created by user.', 'Activity', 'custom', 100, 1, 'active', '2026-05-23 18:46:23', '2026-05-23 18:46:23'),
(41, 1, 2, 'Night Sit Up', 'night-sit-up-user-2', 'Custom habit created by user.', 'Target', 'custom', 100, 1, 'active', '2026-05-23 19:02:25', '2026-05-23 19:02:25');

-- --------------------------------------------------------

--
-- Table structure for table `habit_categories`
--

CREATE TABLE `habit_categories` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(50) NOT NULL,
  `slug` varchar(50) NOT NULL,
  `description` text DEFAULT NULL,
  `icon` varchar(50) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `habit_categories`
--

INSERT INTO `habit_categories` (`id`, `name`, `slug`, `description`, `icon`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'Health', 'health', 'Habits related to physical health, fitness, sports, and wellness.', 'HeartPulse', 1, '2026-05-21 21:31:23', '2026-05-23 18:23:52'),
(2, 'Education', 'education', 'Habits related to learning, studying, reading, and skill development.', 'BookOpen', 1, '2026-05-21 21:31:23', '2026-05-23 18:23:52'),
(3, 'Creative', 'creative', 'Habits related to art, music, writing, design, and creative practice.', 'Palette', 1, '2026-05-21 21:31:23', '2026-05-23 18:23:52');

-- --------------------------------------------------------

--
-- Table structure for table `habit_completions`
--

CREATE TABLE `habit_completions` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_daily_habit_id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `habit_id` bigint(20) UNSIGNED NOT NULL,
  `completed_at` timestamp NULL DEFAULT current_timestamp(),
  `xp_awarded` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `booster_applied` tinyint(1) NOT NULL DEFAULT 0,
  `booster_multiplier` decimal(3,2) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `habit_completions`
--

INSERT INTO `habit_completions` (`id`, `user_daily_habit_id`, `user_id`, `habit_id`, `completed_at`, `xp_awarded`, `booster_applied`, `booster_multiplier`, `created_at`, `updated_at`) VALUES
(1, 4, 3, 3, '2026-05-21 21:35:53', 100, 0, NULL, '2026-05-21 21:35:53', '2026-05-21 21:35:53'),
(2, 5, 3, 19, '2026-05-21 21:35:53', 120, 0, NULL, '2026-05-21 21:35:53', '2026-05-21 21:35:53'),
(3, 6, 3, 24, '2026-05-21 21:35:53', 100, 0, NULL, '2026-05-21 21:35:53', '2026-05-21 21:35:53');

-- --------------------------------------------------------

--
-- Table structure for table `inventory_items`
--

CREATE TABLE `inventory_items` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(150) NOT NULL,
  `slug` varchar(150) NOT NULL,
  `item_type` enum('xp_booster','streak_restore','profile_frame','coupon','special_offer') NOT NULL,
  `effect_type` enum('xp_multiplier','restore_streak','cosmetic','discount','none') NOT NULL DEFAULT 'none',
  `effect_value` decimal(8,2) DEFAULT NULL,
  `duration_minutes` int(10) UNSIGNED DEFAULT NULL,
  `image_url` varchar(500) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `is_purchasable` tinyint(1) NOT NULL DEFAULT 0,
  `coin_price` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `gem_price` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `stock_quantity` int(10) UNSIGNED DEFAULT NULL,
  `max_purchase_per_user` int(10) UNSIGNED DEFAULT NULL,
  `created_by` bigint(20) UNSIGNED DEFAULT NULL,
  `updated_by` bigint(20) UNSIGNED DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `inventory_items`
--

INSERT INTO `inventory_items` (`id`, `name`, `slug`, `item_type`, `effect_type`, `effect_value`, `duration_minutes`, `image_url`, `description`, `is_active`, `is_purchasable`, `coin_price`, `gem_price`, `stock_quantity`, `max_purchase_per_user`, `created_by`, `updated_by`, `created_at`, `updated_at`) VALUES
(1, '1.5x XP Booster', '1-5x-xp-booster', 'xp_booster', 'xp_multiplier', 1.50, 60, NULL, 'Increases XP reward by 1.5x for 60 minutes.', 1, 0, 0, 0, NULL, NULL, NULL, 1, '2026-05-21 21:43:59', '2026-05-23 08:20:58'),
(2, '2x XP Booster', '2x-xp-booster', 'xp_booster', 'xp_multiplier', 2.00, 60, NULL, 'Doubles XP reward for 60 minutes.', 1, 0, 0, 0, NULL, NULL, NULL, NULL, '2026-05-21 21:43:59', '2026-05-21 21:43:59'),
(3, 'Streak Restore', 'streak-restore', 'streak_restore', 'restore_streak', 1.00, NULL, NULL, 'Restores one broken streak.', 1, 0, 0, 0, NULL, NULL, NULL, NULL, '2026-05-21 21:43:59', '2026-05-21 21:43:59'),
(4, 'Bronze Profile Frame', 'bronze-profile-frame', 'profile_frame', 'cosmetic', NULL, NULL, NULL, 'A bronze profile frame for beginner achievers.', 1, 0, 0, 0, NULL, NULL, NULL, NULL, '2026-05-21 21:43:59', '2026-05-21 21:43:59'),
(5, 'Master Profile Frame', 'master-profile-frame', 'profile_frame', 'cosmetic', NULL, NULL, NULL, 'A special profile frame for high-level users.', 1, 0, 0, 0, NULL, NULL, NULL, NULL, '2026-05-21 21:43:59', '2026-05-21 21:43:59'),
(7, '2x XP Booster - 1 Day', '2x-xp-booster-1-day', 'xp_booster', 'xp_multiplier', 2.00, 1440, NULL, 'Doubles XP earned for 1 day.', 1, 1, 300, 0, NULL, NULL, NULL, NULL, '2026-05-24 08:44:49', '2026-05-24 08:44:49'),
(8, 'Streak Restore +1', 'streak-restore-1', 'streak_restore', 'restore_streak', 1.00, NULL, NULL, 'Restores 1 day to your global streak.', 1, 1, 150, 0, NULL, NULL, NULL, NULL, '2026-05-24 08:51:05', '2026-05-24 08:51:05'),
(13, 'Test 2x XP Booster - 7 Days', 'test-2x-xp-booster-7-days', 'xp_booster', 'xp_multiplier', 2.00, 10080, NULL, 'Test booster: 2x XP for 7 days.', 1, 1, 0, 0, NULL, NULL, NULL, NULL, '2026-05-24 12:54:25', '2026-05-24 12:54:25'),
(14, 'Test 2x XP Booster - 2 Days', 'test-2x-xp-booster-2-days', 'xp_booster', 'xp_multiplier', 2.00, 2880, NULL, 'Test booster: 2x XP for 2 days.', 1, 1, 0, 0, NULL, NULL, NULL, NULL, '2026-05-24 12:54:25', '2026-05-24 12:54:25'),
(15, 'Test 1.5x XP Booster - 2 Days', 'test-15x-xp-booster-2-days', 'xp_booster', 'xp_multiplier', 1.50, 2880, NULL, 'Test booster: 1.5x XP for 2 days.', 1, 1, 0, 0, NULL, NULL, NULL, NULL, '2026-05-24 12:54:25', '2026-05-24 12:54:25'),
(16, 'Test 2x XP Booster - 5 Days', 'test-2x-xp-booster-5-days', 'xp_booster', 'xp_multiplier', 2.00, 7200, NULL, 'Test booster: 2x XP for 5 days.', 1, 1, 0, 0, NULL, NULL, NULL, NULL, '2026-05-24 12:54:25', '2026-05-24 12:54:25'),
(17, '2x XP Booster - 1 Day', '2x-xp-booster-1-day-1', 'xp_booster', 'xp_multiplier', 2.00, 1440, NULL, NULL, 1, 1, 300, 10, NULL, NULL, 1, 1, '2026-05-24 21:42:30', '2026-05-24 21:49:19'),
(18, 'Wood Painting Frame', 'wood-painting-frame', 'profile_frame', 'cosmetic', NULL, NULL, 'storage/profile-frames/wood-painting-frame.png', 'Frame like a painting', 1, 1, 50, 0, NULL, NULL, 1, 1, '2026-05-27 12:18:58', '2026-05-27 12:34:13');

-- --------------------------------------------------------

--
-- Table structure for table `inventory_usage_logs`
--

CREATE TABLE `inventory_usage_logs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `inventory_item_id` bigint(20) UNSIGNED NOT NULL,
  `quantity_used` int(10) UNSIGNED NOT NULL DEFAULT 1,
  `used_for_type` varchar(100) DEFAULT NULL,
  `used_for_id` bigint(20) UNSIGNED DEFAULT NULL,
  `description` varchar(255) DEFAULT NULL,
  `used_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `inventory_usage_logs`
--

INSERT INTO `inventory_usage_logs` (`id`, `user_id`, `inventory_item_id`, `quantity_used`, `used_for_type`, `used_for_id`, `description`, `used_at`) VALUES
(1, 2, 7, 1, 'xp_booster', 1, 'Activated 2x XP booster.', '2026-05-24 08:46:41'),
(2, 2, 7, 1, 'xp_booster', 2, 'Activated 2x XP booster. Current total boost: 4x.', '2026-05-24 12:48:32'),
(3, 2, 7, 1, 'xp_booster', 3, 'Activated 2x XP booster. Current total boost: 6x.', '2026-05-24 12:48:42'),
(4, 2, 7, 1, 'xp_booster', 4, 'Activated 2x XP booster. Current total boost: 2x.', '2026-05-24 12:50:23'),
(5, 2, 7, 1, 'xp_booster', 5, 'Activated 2x XP booster. Current total boost: 4x.', '2026-05-24 12:50:24'),
(6, 2, 7, 1, 'xp_booster', 6, 'Activated 2x XP booster. Current total boost: 6x.', '2026-05-24 12:50:25'),
(7, 2, 13, 1, 'xp_booster', 7, 'Activated 2x XP booster. Current total boost: 2x.', '2026-05-24 12:55:30'),
(8, 2, 14, 1, 'xp_booster', 8, 'Activated 2x XP booster. Current total boost: 4x.', '2026-05-24 12:55:40'),
(9, 2, 15, 1, 'xp_booster', 9, 'Activated 1.5x XP booster. Current total boost: 5.5x.', '2026-05-24 12:55:48'),
(10, 2, 8, 1, 'global_streak', 1, 'Restored 1 streak day(s).', '2026-05-24 13:12:08'),
(11, 2, 8, 1, 'global_streak', 1, 'Restored 1 streak day(s).', '2026-05-24 13:12:12'),
(12, 2, 8, 1, 'category_streak', 2, 'Restored Health streak to 100.', '2026-05-24 14:19:16'),
(13, 2, 18, 0, 'profile_frame_equip', 18, 'Equipped profile frame: Wood Painting Frame.', '2026-05-27 12:20:14'),
(14, 2, 18, 0, 'profile_frame_equip', 18, 'Equipped profile frame: Wood Painting Frame.', '2026-05-27 14:36:38'),
(15, 2, 18, 0, 'profile_frame_equip', 18, 'Equipped profile frame: Wood Painting Frame.', '2026-05-27 14:52:19'),
(16, 2, 18, 0, 'profile_frame_equip', 18, 'Equipped profile frame: Wood Painting Frame.', '2026-05-27 14:52:28');

-- --------------------------------------------------------

--
-- Table structure for table `level_definitions`
--

CREATE TABLE `level_definitions` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `level_number` int(10) UNSIGNED NOT NULL,
  `required_total_xp` int(10) UNSIGNED NOT NULL,
  `title` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `level_definitions`
--

INSERT INTO `level_definitions` (`id`, `level_number`, `required_total_xp`, `title`, `created_at`, `updated_at`) VALUES
(1, 1, 0, 'Novice', '2026-05-21 21:40:59', '2026-05-21 21:40:59'),
(2, 5, 4000, 'Beginner', '2026-05-21 21:40:59', '2026-05-21 21:40:59'),
(3, 10, 9000, 'Intermediate', '2026-05-21 21:40:59', '2026-05-21 21:40:59'),
(4, 50, 49000, 'Challenger', '2026-05-21 21:40:59', '2026-05-21 21:40:59'),
(5, 100, 99000, 'Master', '2026-05-21 21:40:59', '2026-05-21 21:40:59'),
(6, 300, 299000, 'Grandmaster', '2026-05-21 21:40:59', '2026-05-21 21:40:59'),
(7, 400, 399000, 'Immortal', '2026-05-21 21:40:59', '2026-05-21 21:40:59'),
(8, 500, 499000, 'Eternal', '2026-05-21 21:40:59', '2026-05-21 21:40:59');

-- --------------------------------------------------------

--
-- Table structure for table `level_rewards`
--

CREATE TABLE `level_rewards` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `level_definition_id` bigint(20) UNSIGNED NOT NULL,
  `reward_type` enum('coins','gems','coupon','xp_booster','streak_restore','profile_frame','badge') NOT NULL,
  `reward_name` varchar(150) DEFAULT NULL,
  `reward_value` int(10) UNSIGNED DEFAULT NULL,
  `description` varchar(255) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_by` bigint(20) UNSIGNED DEFAULT NULL,
  `updated_by` bigint(20) UNSIGNED DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `level_rewards`
--

INSERT INTO `level_rewards` (`id`, `level_definition_id`, `reward_type`, `reward_name`, `reward_value`, `description`, `is_active`, `created_by`, `updated_by`, `created_at`, `updated_at`) VALUES
(1, 2, 'coins', 'Beginner Coin Bonus', 100, 'Bonus coins for reaching Beginner rank.', 1, 1, 1, '2026-05-23 05:24:01', '2026-05-23 05:24:01');

-- --------------------------------------------------------

--
-- Table structure for table `migrations`
--

CREATE TABLE `migrations` (
  `id` int(10) UNSIGNED NOT NULL,
  `migration` varchar(255) NOT NULL,
  `batch` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `milestone_reward_items`
--

CREATE TABLE `milestone_reward_items` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `reward_milestone_id` bigint(20) UNSIGNED NOT NULL,
  `reward_type` enum('coins','gems','coupon','xp_booster','streak_restore','profile_frame','badge','inventory_item') NOT NULL,
  `reward_name` varchar(150) DEFAULT NULL,
  `reward_value` int(10) UNSIGNED DEFAULT NULL,
  `inventory_item_id` bigint(20) UNSIGNED DEFAULT NULL,
  `quantity` int(10) UNSIGNED NOT NULL DEFAULT 1,
  `booster_multiplier` decimal(4,2) DEFAULT NULL,
  `booster_duration_days` int(10) UNSIGNED DEFAULT NULL,
  `description` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `milestone_reward_items`
--

INSERT INTO `milestone_reward_items` (`id`, `reward_milestone_id`, `reward_type`, `reward_name`, `reward_value`, `inventory_item_id`, `quantity`, `booster_multiplier`, `booster_duration_days`, `description`, `created_at`, `updated_at`) VALUES
(1, 1, 'coins', NULL, 100, NULL, 1, NULL, NULL, '100 bonus coins', '2026-05-24 07:39:31', '2026-05-24 07:39:31'),
(2, 1, 'gems', NULL, 10, NULL, 1, NULL, NULL, '10 bonus gems', '2026-05-24 07:39:31', '2026-05-24 07:39:31');

-- --------------------------------------------------------

--
-- Table structure for table `moderator_applications`
--

CREATE TABLE `moderator_applications` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `reason` text NOT NULL,
  `status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  `reviewed_by_user_id` bigint(20) UNSIGNED DEFAULT NULL,
  `reviewed_at` timestamp NULL DEFAULT NULL,
  `admin_note` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `moderator_applications`
--

INSERT INTO `moderator_applications` (`id`, `user_id`, `reason`, `status`, `reviewed_by_user_id`, `reviewed_at`, `admin_note`, `created_at`, `updated_at`) VALUES
(1, 2, 'I would like to help keep the HabitQuest community safe, helpful, and friendly. I am an active HabitQuest user and understand the community rules.', 'pending', NULL, NULL, NULL, '2026-05-27 18:25:36', '2026-05-27 18:25:36');

-- --------------------------------------------------------

--
-- Table structure for table `partners`
--

CREATE TABLE `partners` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(150) NOT NULL,
  `partner_type` enum('gym','course','company','other') NOT NULL DEFAULT 'other',
  `email` varchar(255) NOT NULL,
  `phone` varchar(50) DEFAULT NULL,
  `website_url` varchar(500) DEFAULT NULL,
  `logo_url` varchar(500) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `status` enum('pending','active','suspended','rejected') NOT NULL DEFAULT 'pending',
  `created_by` bigint(20) UNSIGNED DEFAULT NULL,
  `updated_by` bigint(20) UNSIGNED DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `partnership_requests`
--

CREATE TABLE `partnership_requests` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `company_name` varchar(150) NOT NULL,
  `contact_name` varchar(100) NOT NULL,
  `email` varchar(255) NOT NULL,
  `phone` varchar(50) DEFAULT NULL,
  `website_url` varchar(500) DEFAULT NULL,
  `partner_type` enum('gym','course','company','other') NOT NULL DEFAULT 'other',
  `message` text NOT NULL,
  `status` enum('pending','contacted','approved','rejected') NOT NULL DEFAULT 'pending',
  `reviewed_by` bigint(20) UNSIGNED DEFAULT NULL,
  `reviewed_at` timestamp NULL DEFAULT NULL,
  `admin_note` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `partner_offers`
--

CREATE TABLE `partner_offers` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `partner_id` bigint(20) UNSIGNED NOT NULL,
  `title` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `offer_type` enum('discount','free_trial','special_reward','bundle') NOT NULL DEFAULT 'discount',
  `discount_type` enum('percentage','fixed','none') NOT NULL DEFAULT 'none',
  `discount_value` decimal(8,2) DEFAULT NULL,
  `starts_at` timestamp NULL DEFAULT NULL,
  `ends_at` timestamp NULL DEFAULT NULL,
  `status` enum('draft','active','inactive','expired') NOT NULL DEFAULT 'draft',
  `created_by` bigint(20) UNSIGNED DEFAULT NULL,
  `updated_by` bigint(20) UNSIGNED DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `permissions`
--

CREATE TABLE `permissions` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(100) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `permissions`
--

INSERT INTO `permissions` (`id`, `name`, `description`, `created_at`, `updated_at`) VALUES
(1, 'manage_users', 'Can view and manage users', '2026-05-21 21:20:28', '2026-05-21 21:20:28'),
(2, 'ban_users', 'Can ban users', '2026-05-21 21:20:28', '2026-05-21 21:20:28'),
(3, 'mute_users', 'Can mute users', '2026-05-21 21:20:28', '2026-05-21 21:20:28'),
(4, 'review_reports', 'Can review reported content', '2026-05-21 21:20:28', '2026-05-21 21:20:28'),
(5, 'manage_challenges', 'Can approve or manage challenges', '2026-05-21 21:20:28', '2026-05-21 21:20:28'),
(6, 'manage_billboards', 'Can manage homepage billboard carousel', '2026-05-21 21:20:28', '2026-05-21 21:20:28'),
(7, 'adjust_demo_users', 'Can manually adjust XP, levels, coins, and gems', '2026-05-21 21:20:28', '2026-05-21 21:20:28'),
(8, 'manage_rewards', 'Can manage rewards, badges, coupons, and items', '2026-05-21 21:20:28', '2026-05-21 21:20:28'),
(9, 'manage_level_rewards', 'Can create, edit, activate, deactivate, and delete level milestone rewards', '2026-05-21 21:41:10', '2026-05-21 21:41:10'),
(10, 'manage_badges', 'Can create, edit, activate, deactivate, and manage achievement badges', '2026-05-21 21:46:03', '2026-05-21 21:46:03'),
(11, 'manage_inventory_items', 'Can create, edit, activate, deactivate, and manage inventory items such as XP boosters, streak restore items, and profile frames', '2026-05-21 21:47:21', '2026-05-21 21:47:21'),
(12, 'manage_profile_frames', 'Can create, edit, activate, deactivate, and manage profile frame items', '2026-05-21 21:47:21', '2026-05-21 21:47:21'),
(15, 'manage_community', 'Can manage community posts, comments, votes, and moderation settings', '2026-05-21 21:48:49', '2026-05-21 21:48:49'),
(16, 'manage_reports', 'Can review and resolve user reports', '2026-05-21 21:48:49', '2026-05-21 21:48:49'),
(17, 'manage_forums', 'Can create, edit, activate, deactivate, and manage forums', '2026-05-21 21:50:31', '2026-05-21 21:50:31'),
(18, 'manage_forum_threads', 'Can manage forum threads and replies', '2026-05-21 21:50:31', '2026-05-21 21:50:31'),
(19, 'manage_challenge_rewards', 'Can create, edit, activate, deactivate, and manage challenge rewards', '2026-05-21 21:51:57', '2026-05-21 21:51:57'),
(21, 'manage_partners', 'Can create, edit, approve, suspend, and manage partner businesses', '2026-05-21 21:53:19', '2026-05-21 21:53:19'),
(22, 'manage_partner_offers', 'Can create, edit, activate, deactivate, and manage partner offers', '2026-05-21 21:53:19', '2026-05-21 21:53:19'),
(23, 'manage_coupons', 'Can create, edit, activate, deactivate, and manage coupons', '2026-05-21 21:53:19', '2026-05-21 21:53:19'),
(24, 'review_partnership_requests', 'Can review company partnership requests', '2026-05-21 21:53:19', '2026-05-21 21:53:19'),
(25, 'view_admin_audit_logs', 'Can view admin and super admin action logs', '2026-05-21 21:54:27', '2026-05-21 21:54:27');

-- --------------------------------------------------------

--
-- Table structure for table `permission_role`
--

CREATE TABLE `permission_role` (
  `role_id` bigint(20) UNSIGNED NOT NULL,
  `permission_id` bigint(20) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `permission_role`
--

INSERT INTO `permission_role` (`role_id`, `permission_id`) VALUES
(2, 1),
(2, 2),
(2, 3),
(2, 4),
(2, 5),
(2, 6),
(2, 7),
(2, 8),
(2, 15),
(2, 16),
(2, 24),
(3, 1),
(3, 2),
(3, 3),
(3, 4),
(3, 5),
(3, 6),
(3, 7),
(3, 8),
(3, 9),
(3, 10),
(3, 11),
(3, 12),
(3, 15),
(3, 16),
(3, 17),
(3, 18),
(3, 19),
(3, 21),
(3, 22),
(3, 23),
(3, 24),
(3, 25),
(4, 4),
(4, 16),
(4, 18);

-- --------------------------------------------------------

--
-- Table structure for table `personal_access_tokens`
--

CREATE TABLE `personal_access_tokens` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `tokenable_type` varchar(255) NOT NULL,
  `tokenable_id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `token` varchar(64) NOT NULL,
  `abilities` text DEFAULT NULL,
  `last_used_at` timestamp NULL DEFAULT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `personal_access_tokens`
--

INSERT INTO `personal_access_tokens` (`id`, `tokenable_type`, `tokenable_id`, `name`, `token`, `abilities`, `last_used_at`, `expires_at`, `created_at`, `updated_at`) VALUES
(1, 'App\\Models\\User', 1, 'habitquest-token', '34164f3c852afb40f33c5f706768d7d983f2b5b5e0936fe70c0e734d6104cf8b', '[\"*\"]', NULL, NULL, '2026-05-21 16:07:42', '2026-05-21 16:07:42'),
(2, 'App\\Models\\User', 1, 'habitquest-token', 'f0725e926b679ddee2ecc5afdd0cf36656160a5cd3006c3234544c1d26e13b55', '[\"*\"]', NULL, NULL, '2026-05-21 16:09:45', '2026-05-21 16:09:45'),
(3, 'App\\Models\\User', 1, 'habitquest-token', 'd389a7466a168323c77b02ed31737f3072f4f1a1190943cb92b9b62432c0f1ba', '[\"*\"]', '2026-05-24 17:21:13', NULL, '2026-05-21 16:11:29', '2026-05-24 17:21:13'),
(4, 'App\\Models\\User', 1, 'habitquest-token', 'e606b875c58d20647b404caeec9f95f6e0ee4cbb038339cf77bfc7e4383a86f2', '[\"*\"]', NULL, NULL, '2026-05-21 16:27:41', '2026-05-21 16:27:41'),
(5, 'App\\Models\\User', 4, 'habitquest-token', 'd8796e0f0c6389a64b175f2a3f2aa5401e272fc70190e2c6368182319584aa83', '[\"*\"]', NULL, NULL, '2026-05-21 21:14:37', '2026-05-21 21:14:37'),
(6, 'App\\Models\\User', 1, 'habitquest-token', '254a4b08105e32daac4e82b07383133ec573fb2f92fdcb7b4df339e3e74cc82f', '[\"*\"]', NULL, NULL, '2026-05-21 21:15:41', '2026-05-21 21:15:41'),
(7, 'App\\Models\\User', 4, 'habitquest-token', '6cb1bd42672984594992a9364ba77a0a489224fcdd1cc51f939bd840c2a41d80', '[\"*\"]', NULL, NULL, '2026-05-21 21:34:28', '2026-05-21 21:34:28'),
(8, 'App\\Models\\User', 1, 'habitquest-token', 'f3590f9ca99c9e59762c4c0f1932061c3e475ecfeb8081ba079f4452db7f97b4', '[\"*\"]', NULL, NULL, '2026-05-21 21:37:37', '2026-05-21 21:37:37'),
(9, 'App\\Models\\User', 4, 'habitquest-token', '26586f4cdd308e8c8e4e7dce88b20093114bafad9129de2234c6c3fbda60e308', '[\"*\"]', NULL, NULL, '2026-05-21 21:40:17', '2026-05-21 21:40:17'),
(10, 'App\\Models\\User', 1, 'habitquest-token', '28f14b0ea105283250123beaf9af3cd9f745d78de92f2120e4d9b42abc5a1a06', '[\"*\"]', NULL, NULL, '2026-05-21 21:50:30', '2026-05-21 21:50:30'),
(11, 'App\\Models\\User', 4, 'habitquest-token', 'c62307a483d272de10f14d06ad0a4cab08527d9ebc4eca24b9bccd4f0b73cc6a', '[\"*\"]', NULL, NULL, '2026-05-21 21:55:10', '2026-05-21 21:55:10'),
(12, 'App\\Models\\User', 2, 'habitquest-token', 'e5adfe5e1717f8778881d200d76d5a92d14197488bc004fe855a17d490ad8667', '[\"*\"]', '2026-05-23 04:40:56', NULL, '2026-05-23 04:40:42', '2026-05-23 04:40:56'),
(13, 'App\\Models\\User', 2, 'habitquest-token', '62e39ad7ad857f9f818ed11d54bbd89eaed9b1eb5b4622d78113d4bd4c54ec8c', '[\"*\"]', '2026-05-23 04:42:27', NULL, '2026-05-23 04:42:12', '2026-05-23 04:42:27'),
(14, 'App\\Models\\User', 2, 'habitquest-token', '21dd1460a8be1105add46e172745fd853a6443bb1db734adc83601a7e00d15a9', '[\"*\"]', '2026-05-23 04:46:55', NULL, '2026-05-23 04:46:55', '2026-05-23 04:46:55'),
(15, 'App\\Models\\User', 2, 'habitquest-token', '290d30975a94144fda061ad73758d84c8de367b4e22c3ab3127db400978167e8', '[\"*\"]', '2026-05-23 04:48:19', NULL, '2026-05-23 04:48:19', '2026-05-23 04:48:19'),
(16, 'App\\Models\\User', 2, 'habitquest-token', '9ced1954d5c5f9bd734e679da006e1949a4aa18e03aeb0a93c33fbfbc323b17f', '[\"*\"]', '2026-05-23 04:48:47', NULL, '2026-05-23 04:48:47', '2026-05-23 04:48:47'),
(17, 'App\\Models\\User', 2, 'habitquest-token', 'aeba982569decc846b4dc8f2d426ccd154666446c40df8a1aaaf2085b4d5adc7', '[\"*\"]', '2026-05-23 04:55:10', NULL, '2026-05-23 04:55:10', '2026-05-23 04:55:10'),
(18, 'App\\Models\\User', 2, 'habitquest-token', '86d51e78bca23fd8c802802f0a15154ad1a17d813efc2563d53db46347ee2ceb', '[\"*\"]', '2026-05-23 04:55:27', NULL, '2026-05-23 04:55:27', '2026-05-23 04:55:27'),
(19, 'App\\Models\\User', 1, 'habitquest-token', '13a8f5782715bce6a531b84d1fba5eea8e6d4931ef16ade283ef6a6aea97e328', '[\"*\"]', '2026-05-23 05:03:25', NULL, '2026-05-23 05:03:18', '2026-05-23 05:03:25'),
(20, 'App\\Models\\User', 1, 'habitquest-token', '244822e098a2c6d0c47d3e2c25a26ca74c4ac59fd2475d2a6a3c074115c619d5', '[\"*\"]', '2026-05-23 05:22:19', NULL, '2026-05-23 05:22:10', '2026-05-23 05:22:19'),
(21, 'App\\Models\\User', 1, 'habitquest-token', '6ac9de8f4b8cbccbf87b8dd452ff4afeffe98e57585a5613abae819e7800fe43', '[\"*\"]', '2026-05-23 05:24:01', NULL, '2026-05-23 05:23:54', '2026-05-23 05:24:01'),
(22, 'App\\Models\\User', 1, 'habitquest-token', '55208c10a282eedc13f2cd1ded57503ef31f5682b86b538f649197d5508b6c68', '[\"*\"]', '2026-05-23 05:25:09', NULL, '2026-05-23 05:24:58', '2026-05-23 05:25:09'),
(23, 'App\\Models\\User', 2, 'habitquest-token', 'f9d3dcd21b05ec6a995be7596ef43c4fd8495319e47d1b231451e62b31620744', '[\"*\"]', '2026-05-23 05:52:37', NULL, '2026-05-23 05:52:27', '2026-05-23 05:52:37'),
(24, 'App\\Models\\User', 2, 'habitquest-token', '297a2291322f3f34236e292b9db0a7ad162f0877ce185cd75bece9a3ba7b40f1', '[\"*\"]', '2026-05-23 06:37:45', NULL, '2026-05-23 06:35:49', '2026-05-23 06:37:45'),
(25, 'App\\Models\\User', 2, 'habitquest-token', '5cf310ca99832bc6d0f0ee0752e6d75a16b98a03883cb151fcfc5a48f560dc20', '[\"*\"]', '2026-05-23 07:38:44', NULL, '2026-05-23 06:36:48', '2026-05-23 07:38:44'),
(26, 'App\\Models\\User', 1, 'habitquest-token', '07b8cdbdf77e747088ede607d329d1544711f4725e9e8928b1267b2ddd963354', '[\"*\"]', '2026-05-23 07:49:13', NULL, '2026-05-23 07:39:21', '2026-05-23 07:49:13'),
(27, 'App\\Models\\User', 1, 'habitquest-token', 'eaf52afd026cd33916658355415b7becb2a3a772d6bcbec3e535e014cebbc6dd', '[\"*\"]', '2026-05-23 07:40:36', NULL, '2026-05-23 07:40:28', '2026-05-23 07:40:36'),
(28, 'App\\Models\\User', 2, 'habitquest-token', 'c924d20fd4bea741cfe9db23f8af2d1b932a637edb7a1b6bdcbbd89d4ef48b33', '[\"*\"]', '2026-05-23 07:58:33', NULL, '2026-05-23 07:49:51', '2026-05-23 07:58:33'),
(29, 'App\\Models\\User', 1, 'habitquest-token', '55134cffc6f8a5d89b8f8fe2d4687107121ee4d80b7b96727bbafa3d2ba9c263', '[\"*\"]', '2026-05-23 09:52:40', NULL, '2026-05-23 08:09:20', '2026-05-23 09:52:40'),
(30, 'App\\Models\\User', 2, 'habitquest-token', 'bcff1c448a72cca64436812835270d9a80b901ba3f501e734b553d1c2b7b9bd5', '[\"*\"]', '2026-05-23 11:30:51', NULL, '2026-05-23 09:54:19', '2026-05-23 11:30:51'),
(31, 'App\\Models\\User', 2, 'habitquest-token', '5f5f275c9ef4d0e5f11f6103b53ce332519d3fdc661d012616c859d3796ce8ce', '[\"*\"]', '2026-05-23 10:54:31', NULL, '2026-05-23 10:54:24', '2026-05-23 10:54:31'),
(32, 'App\\Models\\User', 2, 'habitquest-token', 'e484bbb9970f5a6cdd35d25f1e6b8e0ba17425acf5fe5abdb367299e8c4c5277', '[\"*\"]', '2026-05-23 11:00:10', NULL, '2026-05-23 10:55:55', '2026-05-23 11:00:10'),
(33, 'App\\Models\\User', 2, 'habitquest-token', 'fedf99995c7fd8e0ce389fe4eae949aef3f2235579583bdd2699c672fab81402', '[\"*\"]', '2026-05-23 11:06:36', NULL, '2026-05-23 11:02:56', '2026-05-23 11:06:36'),
(34, 'App\\Models\\User', 2, 'habitquest-token', 'ed90f0887d2f53b3153551e3354db6f3a9d7d76c484a5d8f44cd4f374364bba0', '[\"*\"]', '2026-05-23 11:21:57', NULL, '2026-05-23 11:07:03', '2026-05-23 11:21:57'),
(35, 'App\\Models\\User', 2, 'habitquest-token', '6aef8a6ce63ffc230859e346e9cf630414c3e8262780d67c98a3ddbf8442c258', '[\"*\"]', '2026-05-23 11:30:03', NULL, '2026-05-23 11:24:49', '2026-05-23 11:30:03'),
(36, 'App\\Models\\User', 2, 'habitquest-token', '8192bfe6b2cb459a4d62703fb265a67764e519c945e4e29b380234601ead3260', '[\"*\"]', '2026-05-24 11:01:56', NULL, '2026-05-23 11:31:32', '2026-05-24 11:01:56'),
(37, 'App\\Models\\User', 2, 'habitquest-token', 'c93c25199342c3201f80893c236efe4f1effaf67c50d75ae21ce009945278d0e', '[\"*\"]', '2026-05-23 18:09:21', NULL, '2026-05-23 18:09:14', '2026-05-23 18:09:21'),
(38, 'App\\Models\\User', 2, 'habitquest-token', '610f04a0e6d17f898da7381645f87c401bad498774d36c0e9ca9ba4c7ab1ac43', '[\"*\"]', '2026-05-23 18:30:30', NULL, '2026-05-23 18:25:32', '2026-05-23 18:30:30'),
(39, 'App\\Models\\User', 2, 'habitquest-token', '4d219df8ad7888092498e0dff6b227b6534214b1421d7a315d39adb6f8c09d17', '[\"*\"]', '2026-05-23 18:31:32', NULL, '2026-05-23 18:31:16', '2026-05-23 18:31:32'),
(40, 'App\\Models\\User', 2, 'habitquest-token', '9b9c5e7fc0fc1835b20c2c814a1e86fc1d6854aa5c8ffba3a2b61a872bb84685', '[\"*\"]', '2026-05-23 18:41:15', NULL, '2026-05-23 18:39:46', '2026-05-23 18:41:15'),
(41, 'App\\Models\\User', 2, 'habitquest-token', '498ee9e472fb2240631964bdbb8107eee51f1d8b00c30081202eada23d62e70f', '[\"*\"]', '2026-05-23 18:43:09', NULL, '2026-05-23 18:42:01', '2026-05-23 18:43:09'),
(42, 'App\\Models\\User', 2, 'habitquest-token', '560579c562373000e60d33b94f597387640bb20d19292420f64d24366035c76a', '[\"*\"]', '2026-05-23 18:46:23', NULL, '2026-05-23 18:46:17', '2026-05-23 18:46:23'),
(43, 'App\\Models\\User', 2, 'habitquest-token', 'e1e8269154c8cac2eabe2ba19265f84e089b49b9f086a48cf2acf23786189049', '[\"*\"]', '2026-05-23 20:37:04', NULL, '2026-05-23 20:30:14', '2026-05-23 20:37:04'),
(44, 'App\\Models\\User', 2, 'habitquest-token', '49091c51c086209d96d7db2ded79bcdb2ddb559078f5b6e349e7c3fdbcf8ba38', '[\"*\"]', '2026-05-23 21:14:31', NULL, '2026-05-23 21:11:28', '2026-05-23 21:14:31'),
(45, 'App\\Models\\User', 2, 'habitquest-token', 'eb96ade97de73b802109c45eb43bc042f4f761d96ff7b6eac5f828a2a0508d22', '[\"*\"]', '2026-05-24 07:40:10', NULL, '2026-05-24 07:39:20', '2026-05-24 07:40:10'),
(46, 'App\\Models\\User', 2, 'habitquest-token', 'c6b2437e37fef249517be1d8e8e0417fa65fc8197360f55b46fc0d3d6ddbdc9a', '[\"*\"]', '2026-05-24 08:46:41', NULL, '2026-05-24 08:45:06', '2026-05-24 08:46:41'),
(47, 'App\\Models\\User', 2, 'habitquest-token', '361ddd7da3567503bfb068d561ba35179e0ce7909fd45cca4ad3bcf7a98095d4', '[\"*\"]', '2026-05-24 08:53:22', NULL, '2026-05-24 08:51:38', '2026-05-24 08:53:22'),
(48, 'App\\Models\\User', 2, 'habitquest-token', '4a5bb6dc6119ec0615344b091c741594fdd360df617989d1b47899b6e3cefdf7', '[\"*\"]', '2026-05-24 08:59:19', NULL, '2026-05-24 08:58:43', '2026-05-24 08:59:19'),
(49, 'App\\Models\\User', 2, 'habitquest-token', 'fed416744aed32be711dbd5e65204ee4fca4326d810fd543f2b6bc48b42137ab', '[\"*\"]', '2026-05-24 12:52:11', NULL, '2026-05-24 09:47:08', '2026-05-24 12:52:11'),
(50, 'App\\Models\\User', 1, 'habitquest-token', 'd7060eadbdeb3bf98c280bcb3ce5228ce514315f1768d1056b1eed001b2f0071', '[\"*\"]', '2026-05-24 11:27:18', NULL, '2026-05-24 11:02:17', '2026-05-24 11:27:18'),
(51, 'App\\Models\\User', 2, 'habitquest-token', '91240ad420ca7ff39c2a9ece196786735fc40cb082cd3ca34512b7517951ded3', '[\"*\"]', '2026-05-24 11:30:48', NULL, '2026-05-24 11:30:43', '2026-05-24 11:30:48'),
(52, 'App\\Models\\User', 1, 'habitquest-token', '281d61b88a7a888e872aacd79c2fb2c64bc498fc3ceb3e051782ff971f04d91f', '[\"*\"]', '2026-05-24 11:41:31', NULL, '2026-05-24 11:33:25', '2026-05-24 11:41:31'),
(53, 'App\\Models\\User', 2, 'habitquest-token', '8be7b431567aebc0accec9c2709b86501cbe3df625a3eb42311dc6f82d031d4d', '[\"*\"]', '2026-05-24 14:48:26', NULL, '2026-05-24 11:45:06', '2026-05-24 14:48:26'),
(54, 'App\\Models\\User', 2, 'habitquest-token', 'cc34db45a1a3362b7ab0295723104f9abfce3667c9ffe72d0022be0d40adab1c', '[\"*\"]', '2026-05-24 12:56:58', NULL, '2026-05-24 12:54:52', '2026-05-24 12:56:58'),
(55, 'App\\Models\\User', 2, 'habitquest-token', 'ca8a9d65463d618d2793754c5c490af54ecab445a3d689a69ec13a5e8b7e4934', '[\"*\"]', '2026-05-24 14:04:44', NULL, '2026-05-24 13:03:21', '2026-05-24 14:04:44'),
(56, 'App\\Models\\User', 2, 'habitquest-token', '0e4e5c350e38e09f1af2cb1f6989e170c42a6eccb55fc20aa0356d91a8f810ad', '[\"*\"]', '2026-05-24 14:19:16', NULL, '2026-05-24 14:19:08', '2026-05-24 14:19:16'),
(57, 'App\\Models\\User', 2, 'habitquest-token', 'aff495ec09dbb565529d8e11f32a33537834396ce36e53c13cc82dd513d7a556', '[\"*\"]', '2026-05-24 14:24:35', NULL, '2026-05-24 14:24:24', '2026-05-24 14:24:35'),
(58, 'App\\Models\\User', 2, 'habitquest-token', '9f714da801b825d08cbef3e68850cf0743d6d081558a47d01968db8d85084aae', '[\"*\"]', '2026-05-24 14:26:35', NULL, '2026-05-24 14:24:55', '2026-05-24 14:26:35'),
(59, 'App\\Models\\User', 1, 'habitquest-token', '314fc64777f1ff324f881799c40f4bacdc1e5c401071c198875c8c7b412efe82', '[\"*\"]', '2026-05-24 16:10:33', NULL, '2026-05-24 16:10:20', '2026-05-24 16:10:33'),
(60, 'App\\Models\\User', 1, 'habitquest-token', '34c7c72d0810b1fb3ac80a16c11f1bb148df1b1e9810df229046aed832feaaa2', '[\"*\"]', '2026-05-24 16:23:23', NULL, '2026-05-24 16:23:16', '2026-05-24 16:23:23'),
(61, 'App\\Models\\User', 1, 'habitquest-token', '465bcaf97ba8146440c06a9621375b68902b76d7ee60270281e1049423a9f8f3', '[\"*\"]', '2026-05-24 20:15:32', NULL, '2026-05-24 16:46:52', '2026-05-24 20:15:32'),
(62, 'App\\Models\\User', 3, 'habitquest-token', '8866e9c39e1aff235effcf0122fc9f092493726464e0fec84d4041dbfb426c42', '[\"*\"]', '2026-05-24 17:26:04', NULL, '2026-05-24 17:18:06', '2026-05-24 17:26:04'),
(63, 'App\\Models\\User', 3, 'habitquest-token', '5dfe07f94564e91a5328237ea0b3f67a24f5044a0580c4dcc1e06a821de8b4b2', '[\"*\"]', '2026-05-24 17:22:33', NULL, '2026-05-24 17:22:32', '2026-05-24 17:22:33'),
(64, 'App\\Models\\User', 3, 'habitquest-token', 'd8a427f19f2c0a00788a650467540b788c62d568e28ed4e4b0e7e437b101716f', '[\"*\"]', '2026-05-24 17:30:37', NULL, '2026-05-24 17:26:18', '2026-05-24 17:30:37'),
(65, 'App\\Models\\User', 3, 'habitquest-token', '2f948087d8b205fbc30e27c506431bea793d38c970b32aeee2798de70dce7714', '[\"*\"]', '2026-05-24 18:18:58', NULL, '2026-05-24 17:31:10', '2026-05-24 18:18:58'),
(66, 'App\\Models\\User', 2, 'habitquest-token', '7d633a4de6a69e2a3db89b2493442199c3b9f4ce11fdc40bd48e58a9785881a5', '[\"*\"]', '2026-05-24 18:20:22', NULL, '2026-05-24 18:19:34', '2026-05-24 18:20:22'),
(67, 'App\\Models\\User', 3, 'habitquest-token', '9760af05efeda3ce3a914a9a5e5c2a3adcb4d91e110084b607d5594d4f8de712', '[\"*\"]', '2026-05-24 18:21:27', NULL, '2026-05-24 18:20:41', '2026-05-24 18:21:27'),
(68, 'App\\Models\\User', 2, 'habitquest-token', '55c2f88e8466d8e532a19d6ca442cca60feaf2ea92253ed99abbead4a56ed017', '[\"*\"]', '2026-05-24 18:22:16', NULL, '2026-05-24 18:21:49', '2026-05-24 18:22:16'),
(69, 'App\\Models\\User', 3, 'habitquest-token', '009cc2ab5c32bb92ea784564de7e597ddc187f6a99280488d628c4a91144007c', '[\"*\"]', '2026-05-24 18:34:05', NULL, '2026-05-24 18:22:36', '2026-05-24 18:34:05'),
(70, 'App\\Models\\User', 1, 'habitquest-token', '3c4d240bc3d0227cb4d78d252fed01bb8fefe9f8029f17b849770a0c7bd3f911', '[\"*\"]', '2026-05-24 18:36:01', NULL, '2026-05-24 18:34:27', '2026-05-24 18:36:01'),
(71, 'App\\Models\\User', 2, 'habitquest-token', '988a29477c6ff9172cb565affcf05453d0eb78585b6f5854758fe42615c51f11', '[\"*\"]', '2026-05-24 23:17:44', NULL, '2026-05-24 20:15:45', '2026-05-24 23:17:44'),
(72, 'App\\Models\\User', 2, 'habitquest-token', '62b4208d13beaa0220e9595d6fd526ffcdabd91597af2d6963a4224bc8017c1f', '[\"*\"]', '2026-05-24 20:36:26', NULL, '2026-05-24 20:25:37', '2026-05-24 20:36:26'),
(73, 'App\\Models\\User', 1, 'habitquest-token', '706803cd13763d0d87654dbf08ed5110bdb9cf5fb7d04daae31ab700e0e7ee86', '[\"*\"]', '2026-05-24 21:49:19', NULL, '2026-05-24 20:55:05', '2026-05-24 21:49:19'),
(74, 'App\\Models\\User', 2, 'habitquest-token', '16c1f0aa52a4e0dea50306acf04ce655355df0e98b5f2f5dfe918d5aaa3a617f', '[\"*\"]', '2026-05-24 21:50:04', NULL, '2026-05-24 21:49:39', '2026-05-24 21:50:04'),
(75, 'App\\Models\\User', 1, 'habitquest-token', '98fe6823e119697240091e63fba2d2991dac33064d37465ab27e5900039a76e3', '[\"*\"]', '2026-05-24 23:26:49', NULL, '2026-05-24 21:50:31', '2026-05-24 23:26:49'),
(76, 'App\\Models\\User', 1, 'habitquest-token', 'a71c562f9b4a19c75f6bfc6c82b0c295cc92f1367f92689c7089f75336e75c9f', '[\"*\"]', '2026-05-26 08:24:30', NULL, '2026-05-24 23:18:24', '2026-05-26 08:24:30'),
(77, 'App\\Models\\User', 2, 'habitquest-token', 'f43bf982479716449a8f5a4247657964d422fbafdcf730b1131e72ce2ef6da01', '[\"*\"]', '2026-05-25 05:33:42', NULL, '2026-05-25 00:00:04', '2026-05-25 05:33:42'),
(78, 'App\\Models\\User', 1, 'habitquest-token', '261a87989ba404036bbe362e27343adb141090b2d522ad42758356eea69e745f', '[\"*\"]', '2026-05-25 05:46:38', NULL, '2026-05-25 05:46:27', '2026-05-25 05:46:38'),
(79, 'App\\Models\\User', 2, 'habitquest-token', '5aaafd0b41e181337bf832cbeaa4f3dcd296651132538ea7cd1d55a47f355159', '[\"*\"]', '2026-05-25 05:47:07', NULL, '2026-05-25 05:46:58', '2026-05-25 05:47:07'),
(80, 'App\\Models\\User', 1, 'habitquest-token', '1118ec61b87b9b5611182ae007c9a2b6b50e34165dee7a6035a0aa3ef5977b22', '[\"*\"]', '2026-05-25 08:10:04', NULL, '2026-05-25 05:47:24', '2026-05-25 08:10:04'),
(81, 'App\\Models\\User', 2, 'habitquest-token', '3291594849acd3eb299cae60a90ffb8b03deb2f7246368454db6726b80d45ef7', '[\"*\"]', '2026-05-26 06:20:27', NULL, '2026-05-25 08:10:21', '2026-05-26 06:20:27'),
(82, 'App\\Models\\User', 1, 'habitquest-token', '363972cd0bc41ed56d2273b9bb0d9058e269067f4f2073d645f2b278656aec7a', '[\"*\"]', '2026-05-26 06:25:17', NULL, '2026-05-26 06:23:33', '2026-05-26 06:25:17'),
(83, 'App\\Models\\User', 2, 'habitquest-token', 'b4257afc3b8b105cb6de9d677f2c07f967d38d14584f81df1e5bc216c9d3932f', '[\"*\"]', '2026-05-26 06:33:07', NULL, '2026-05-26 06:28:19', '2026-05-26 06:33:07'),
(84, 'App\\Models\\User', 1, 'habitquest-token', 'bd7c29618f6084258ee3f5a7cfc76c9d7ab62063a3f143b40db38476b5c67033', '[\"*\"]', '2026-05-26 06:46:57', NULL, '2026-05-26 06:44:38', '2026-05-26 06:46:57'),
(85, 'App\\Models\\User', 2, 'habitquest-token', '67b9451835ee06958620807b4452fc4ee3481dd09d31a91cdc8c7617e3864366', '[\"*\"]', '2026-05-26 07:05:02', NULL, '2026-05-26 06:47:19', '2026-05-26 07:05:02'),
(86, 'App\\Models\\User', 3, 'habitquest-token', 'c7960ecd834850639a2110fbfb0d2db727352e914932ea5196365d75678c8700', '[\"*\"]', '2026-05-26 07:20:43', NULL, '2026-05-26 07:20:38', '2026-05-26 07:20:43'),
(87, 'App\\Models\\User', 9, 'habitquest-token', '46803c188d18811fc7b289e19aa0621df2ccd95dd6091db112f0c38b4a82b65e', '[\"*\"]', '2026-05-26 07:27:05', NULL, '2026-05-26 07:24:10', '2026-05-26 07:27:05'),
(88, 'App\\Models\\User', 1, 'habitquest-token', '4fe99ad87b0d25c72d6654651f3d810ff27acbd9e628865ca12caf52e57b039a', '[\"*\"]', '2026-05-26 08:48:40', NULL, '2026-05-26 07:32:41', '2026-05-26 08:48:40'),
(89, 'App\\Models\\User', 8, 'habitquest-token', '3af8d687d0d5d427692863413bc422db9badb44bb5c5a64b6ef3cd3988d2d013', '[\"*\"]', '2026-05-26 08:57:20', NULL, '2026-05-26 08:49:28', '2026-05-26 08:57:20'),
(90, 'App\\Models\\User', 8, 'habitquest-token', '00f1a795571f37cc238f4e93ad905562755c2ff0c73f133b7d6ed208743763d2', '[\"*\"]', '2026-05-26 09:01:40', NULL, '2026-05-26 08:57:56', '2026-05-26 09:01:40'),
(91, 'App\\Models\\User', 8, 'habitquest-token', 'bdac4a78f37a545e919403b199b9e86a5d12f07e5f02f5d9697cadfc7193be61', '[\"*\"]', '2026-05-26 09:11:35', NULL, '2026-05-26 09:02:15', '2026-05-26 09:11:35'),
(92, 'App\\Models\\User', 2, 'habitquest-token', 'a6214b4a28e5ed6293eb7dc3a149d5f257bb8e9bbf7516d7cfbc5474afbc19de', '[\"*\"]', '2026-05-27 12:05:40', NULL, '2026-05-27 12:05:32', '2026-05-27 12:05:40'),
(93, 'App\\Models\\User', 1, 'habitquest-token', 'f97ca4dab63f2f58d12f34d6f37def15e053a6556f5653d7971e3ceac0e48ead', '[\"*\"]', '2026-05-27 12:19:08', NULL, '2026-05-27 12:17:53', '2026-05-27 12:19:08'),
(94, 'App\\Models\\User', 2, 'habitquest-token', '0239079423b7722fbffa5f977b62e48c29841b134e3a17a49f59e7175f42eb2e', '[\"*\"]', '2026-05-27 13:27:16', NULL, '2026-05-27 12:19:36', '2026-05-27 13:27:16'),
(95, 'App\\Models\\User', 2, 'habitquest-token', '3e6959a22dfe425cd42aaa12b3d1ecf70319c6073de7f9da9712f1c5f49ca2b4', '[\"*\"]', '2026-05-27 13:27:48', NULL, '2026-05-27 13:27:40', '2026-05-27 13:27:48'),
(96, 'App\\Models\\User', 2, 'habitquest-token', 'ba5946960d4caa7438f33be851824fba39b4918ec571688631c646a6527a7d56', '[\"*\"]', '2026-05-27 14:36:04', NULL, '2026-05-27 13:30:05', '2026-05-27 14:36:04'),
(97, 'App\\Models\\User', 2, 'habitquest-token', '775e7f785506f9f202de20d9a7389a62fc925254f13ce138f6a1e59746fe161e', '[\"*\"]', '2026-05-27 14:38:16', NULL, '2026-05-27 14:36:29', '2026-05-27 14:38:16'),
(98, 'App\\Models\\User', 2, 'habitquest-token', '63f5a01c241fd6275d5403b2c2df83f3bc07b0dba1fa135a7588efda75f6047a', '[\"*\"]', '2026-05-27 15:54:33', NULL, '2026-05-27 14:44:33', '2026-05-27 15:54:33'),
(99, 'App\\Models\\User', 1, 'habitquest-token', 'be4bca82c07ca988bf3844849c3968e516e7aa0066dd5dc303f9bc8ec5fcde0d', '[\"*\"]', '2026-05-27 16:02:41', NULL, '2026-05-27 15:57:42', '2026-05-27 16:02:41'),
(100, 'App\\Models\\User', 1, 'habitquest-token', '8fbfd8a6125c32b77c5c488e10ea5a7eb8f89bebd3ca30a58f36af5c428971e3', '[\"*\"]', '2026-05-27 16:03:43', NULL, '2026-05-27 16:03:43', '2026-05-27 16:03:43'),
(101, 'App\\Models\\User', 2, 'habitquest-token', '3f03c1a3a5b684316435d717db07c3829812db596082661a7aa2634387f63ca9', '[\"*\"]', '2026-05-27 16:06:57', NULL, '2026-05-27 16:04:10', '2026-05-27 16:06:57'),
(102, 'App\\Models\\User', 8, 'habitquest-token', '578b13860120687db0080f1cbb4b7c631bccc47b0a29de6ec37c84a13040f9b5', '[\"*\"]', '2026-05-27 16:09:16', NULL, '2026-05-27 16:08:00', '2026-05-27 16:09:16'),
(103, 'App\\Models\\User', 2, 'habitquest-token', '542efaff7b21d66c3e5e54d8af15a67ee4dc72e353e7c06c2b12f7873f5894ff', '[\"*\"]', '2026-05-27 18:15:56', NULL, '2026-05-27 16:09:31', '2026-05-27 18:15:56'),
(104, 'App\\Models\\User', 1, 'habitquest-token', 'fa24bfd32299eaf429bb0cfe6625c2aa2c9979d304f778aabc55d58226f5569a', '[\"*\"]', '2026-05-27 18:16:32', NULL, '2026-05-27 18:16:31', '2026-05-27 18:16:32'),
(105, 'App\\Models\\User', 2, 'habitquest-token', 'f40a82d186656f9609a7930bf31614bfea8846f9852d66bdd89bf0627b4f55a5', '[\"*\"]', '2026-05-27 18:25:37', NULL, '2026-05-27 18:17:31', '2026-05-27 18:25:37');

-- --------------------------------------------------------

--
-- Table structure for table `posts`
--

CREATE TABLE `posts` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `title` varchar(255) NOT NULL,
  `body` text NOT NULL,
  `image_url` varchar(500) DEFAULT NULL,
  `post_type` enum('feed','challenge_update','announcement') NOT NULL DEFAULT 'feed',
  `status` enum('published','hidden','deleted','under_review') NOT NULL DEFAULT 'published',
  `upvote_count` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `downvote_count` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `comment_count` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `posts`
--

INSERT INTO `posts` (`id`, `user_id`, `title`, `body`, `image_url`, `post_type`, `status`, `upvote_count`, `downvote_count`, `comment_count`, `created_at`, `updated_at`) VALUES
(1, 2, 'My first HabitQuest post', 'Today I started tracking my habits with real database data.', NULL, 'feed', 'hidden', 1, 0, 0, '2026-05-23 05:52:27', '2026-05-24 17:55:19'),
(2, 2, 'My first HabitQuest post', 'Today I started tracking my habits with real database data.', NULL, 'feed', 'published', 1, 0, 2, '2026-05-23 06:35:49', '2026-05-23 19:51:54'),
(3, 2, 'Community overhaul test', 'Testing real post creation with image support.', 'https://placehold.co/800x400', 'feed', 'published', 1, 0, 3, '2026-05-23 20:30:45', '2026-05-23 21:17:35'),
(4, 2, 'HILL TREE', 'Tree on a Hill', 'http://127.0.0.1:8000/storage/community/2832edab-a49c-4b5e-abea-c89975c2354a.jpg', 'feed', 'published', 1, 0, 1, '2026-05-27 15:04:17', '2026-05-27 15:05:28');

-- --------------------------------------------------------

--
-- Table structure for table `post_comments`
--

CREATE TABLE `post_comments` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `post_id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `parent_comment_id` bigint(20) UNSIGNED DEFAULT NULL,
  `body` text NOT NULL,
  `image_url` varchar(500) DEFAULT NULL,
  `status` enum('published','hidden','deleted','under_review') NOT NULL DEFAULT 'published',
  `upvote_count` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `downvote_count` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `post_comments`
--

INSERT INTO `post_comments` (`id`, `post_id`, `user_id`, `parent_comment_id`, `body`, `image_url`, `status`, `upvote_count`, `downvote_count`, `created_at`, `updated_at`) VALUES
(1, 2, 2, NULL, 'Hello', NULL, 'published', 0, 0, '2026-05-23 06:51:46', '2026-05-23 06:51:46'),
(2, 2, 2, NULL, 'fadf', NULL, 'published', 0, 0, '2026-05-23 19:51:54', '2026-05-23 19:51:54'),
(3, 3, 2, NULL, 'This is a parent comment with image.', 'https://placehold.co/500x300', 'published', 1, 0, '2026-05-23 20:35:35', '2026-05-23 21:17:50'),
(4, 3, 2, 3, 'This is a nested reply like Reddit.', NULL, 'published', 0, 0, '2026-05-23 20:36:22', '2026-05-23 20:36:22'),
(5, 3, 2, NULL, '', 'http://127.0.0.1:8000/storage/community/9a38c061-96c0-40b4-a8b7-5f3730eaadec.png', 'hidden', 0, 0, '2026-05-23 21:17:35', '2026-05-24 18:21:22'),
(6, 4, 2, NULL, '', 'http://127.0.0.1:8000/storage/community/ebe28cc8-c38d-4db6-9b20-929e0954390b.png', 'published', 0, 0, '2026-05-27 15:05:28', '2026-05-27 15:05:28');

-- --------------------------------------------------------

--
-- Table structure for table `post_votes`
--

CREATE TABLE `post_votes` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `post_id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `vote_type` enum('upvote','downvote') NOT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `post_votes`
--

INSERT INTO `post_votes` (`id`, `post_id`, `user_id`, `vote_type`, `created_at`, `updated_at`) VALUES
(5, 2, 2, 'upvote', '2026-05-23 06:37:57', '2026-05-23 18:11:11'),
(7, 3, 2, 'upvote', '2026-05-23 21:03:56', '2026-05-23 21:03:56'),
(8, 1, 2, 'upvote', '2026-05-23 21:07:08', '2026-05-23 21:07:08'),
(10, 4, 2, 'upvote', '2026-05-27 15:05:06', '2026-05-27 15:05:06');

-- --------------------------------------------------------

--
-- Table structure for table `reports`
--

CREATE TABLE `reports` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `reporter_id` bigint(20) UNSIGNED NOT NULL,
  `reportable_type` enum('post','comment','user','forum_thread','forum_reply','challenge') NOT NULL,
  `reportable_id` bigint(20) UNSIGNED NOT NULL,
  `reason` enum('spam','harassment','hate_speech','inappropriate_content','cheating','scam','other') NOT NULL,
  `details` text DEFAULT NULL,
  `status` enum('pending','reviewing','resolved','rejected') NOT NULL DEFAULT 'pending',
  `reviewed_by` bigint(20) UNSIGNED DEFAULT NULL,
  `reviewed_at` timestamp NULL DEFAULT NULL,
  `admin_note` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `reports`
--

INSERT INTO `reports` (`id`, `reporter_id`, `reportable_type`, `reportable_id`, `reason`, `details`, `status`, `reviewed_by`, `reviewed_at`, `admin_note`, `created_at`, `updated_at`) VALUES
(1, 1, 'post', 2, 'other', 'gg', 'resolved', 1, '2026-05-23 08:11:51', 'Resolved by admin.', '2026-05-23 07:39:52', '2026-05-23 08:11:51'),
(2, 1, 'post', 2, 'other', 'asdfasdf', 'rejected', 1, '2026-05-23 08:12:03', 'Rejected by admin.', '2026-05-23 07:48:53', '2026-05-23 08:12:03'),
(3, 2, 'post', 1, 'other', 'ttt', 'rejected', 3, '2026-05-24 18:14:43', 'Rejected by moderator.', '2026-05-23 07:50:08', '2026-05-24 18:14:43'),
(4, 2, 'comment', 3, 'other', 'Testing comment report from community overhaul.', 'rejected', 3, '2026-05-24 18:11:10', 'Rejected by moderator.', '2026-05-23 20:37:04', '2026-05-24 18:11:10'),
(5, 2, 'comment', 5, 'other', 'Spam', 'resolved', 3, '2026-05-24 18:21:22', 'Content removed by moderator.', '2026-05-24 18:19:58', '2026-05-24 18:21:22');

-- --------------------------------------------------------

--
-- Table structure for table `reward_milestones`
--

CREATE TABLE `reward_milestones` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(150) NOT NULL,
  `slug` varchar(150) NOT NULL,
  `description` text DEFAULT NULL,
  `milestone_type` enum('level','login_streak','habit_completion','badge_earned','challenge_completion','special_event') NOT NULL,
  `requirement_value` int(10) UNSIGNED NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `is_backward_claimable` tinyint(1) NOT NULL DEFAULT 1,
  `created_by` bigint(20) UNSIGNED DEFAULT NULL,
  `updated_by` bigint(20) UNSIGNED DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `reward_milestones`
--

INSERT INTO `reward_milestones` (`id`, `name`, `slug`, `description`, `milestone_type`, `requirement_value`, `is_active`, `is_backward_claimable`, `created_by`, `updated_by`, `created_at`, `updated_at`) VALUES
(1, 'Level 1 Welcome Bonus', 'level-1-welcome-bonus', 'Backward claimable test milestone.', 'level', 1, 1, 1, 2, 2, '2026-05-24 07:39:31', '2026-05-24 07:39:31');

-- --------------------------------------------------------

--
-- Table structure for table `roles`
--

CREATE TABLE `roles` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(50) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `roles`
--

INSERT INTO `roles` (`id`, `name`, `description`, `created_at`, `updated_at`) VALUES
(1, 'user', 'Normal HabitQuest user', '2026-05-21 21:20:28', '2026-05-21 21:20:28'),
(2, 'admin', 'Administrator who can manage platform data', '2026-05-21 21:20:28', '2026-05-21 21:20:28'),
(3, 'super_admin', 'Highest level administrator', '2026-05-21 21:20:28', '2026-05-21 21:20:28'),
(4, 'moderator', 'User who can review community content', '2026-05-21 21:20:28', '2026-05-21 21:20:28'),
(5, 'partner', 'Partner business account', '2026-05-21 21:20:28', '2026-05-21 21:20:28');

-- --------------------------------------------------------

--
-- Table structure for table `role_user`
--

CREATE TABLE `role_user` (
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `role_id` bigint(20) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `role_user`
--

INSERT INTO `role_user` (`user_id`, `role_id`) VALUES
(1, 2),
(1, 3),
(2, 1),
(3, 1),
(4, 1),
(5, 1),
(6, 1),
(7, 1),
(8, 1),
(9, 1);

-- --------------------------------------------------------

--
-- Table structure for table `store_bundles`
--

CREATE TABLE `store_bundles` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(150) NOT NULL,
  `slug` varchar(150) NOT NULL,
  `description` text DEFAULT NULL,
  `image_url` varchar(500) DEFAULT NULL,
  `coin_price` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `gem_price` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_by` bigint(20) UNSIGNED DEFAULT NULL,
  `updated_by` bigint(20) UNSIGNED DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `store_bundles`
--

INSERT INTO `store_bundles` (`id`, `name`, `slug`, `description`, `image_url`, `coin_price`, `gem_price`, `is_active`, `created_by`, `updated_by`, `created_at`, `updated_at`) VALUES
(1, 'Starter Power Bundle', 'starter-power-bundle', 'Includes 2 XP boosters and 1 streak restore.', NULL, 300, 50, 1, NULL, NULL, '2026-05-24 08:51:14', '2026-05-24 08:51:14');

-- --------------------------------------------------------

--
-- Table structure for table `store_bundle_items`
--

CREATE TABLE `store_bundle_items` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `store_bundle_id` bigint(20) UNSIGNED NOT NULL,
  `inventory_item_id` bigint(20) UNSIGNED NOT NULL,
  `quantity` int(10) UNSIGNED NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `store_bundle_items`
--

INSERT INTO `store_bundle_items` (`id`, `store_bundle_id`, `inventory_item_id`, `quantity`, `created_at`, `updated_at`) VALUES
(1, 1, 7, 2, '2026-05-24 08:51:22', '2026-05-24 08:51:22'),
(2, 1, 8, 1, '2026-05-24 08:51:22', '2026-05-24 08:51:22');

-- --------------------------------------------------------

--
-- Table structure for table `store_currency_trades`
--

CREATE TABLE `store_currency_trades` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(150) NOT NULL,
  `slug` varchar(150) NOT NULL,
  `description` text DEFAULT NULL,
  `from_currency` enum('coins','gems') NOT NULL,
  `from_amount` int(10) UNSIGNED NOT NULL,
  `to_currency` enum('coins','gems') NOT NULL,
  `to_amount` int(10) UNSIGNED NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_by` bigint(20) UNSIGNED DEFAULT NULL,
  `updated_by` bigint(20) UNSIGNED DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `store_currency_trades`
--

INSERT INTO `store_currency_trades` (`id`, `name`, `slug`, `description`, `from_currency`, `from_amount`, `to_currency`, `to_amount`, `is_active`, `created_by`, `updated_by`, `created_at`, `updated_at`) VALUES
(1, 'Trade 100 Coins for 10 Gems', 'trade-100-coins-for-10-gems', 'Exchange 100 coins for 10 gems.', 'coins', 100, 'gems', 10, 1, NULL, NULL, '2026-05-24 19:19:39', '2026-05-24 19:19:39'),
(2, 'Trade 10 Gems for 100 Coins', 'trade-10-gems-for-100-coins', 'Exchange 10 gems for 100 coins.', 'gems', 10, 'coins', 100, 1, NULL, NULL, '2026-05-24 19:19:39', '2026-05-24 19:19:39');

-- --------------------------------------------------------

--
-- Table structure for table `store_purchase_history`
--

CREATE TABLE `store_purchase_history` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `purchasable_type` enum('inventory_item','store_bundle') NOT NULL,
  `purchasable_id` bigint(20) UNSIGNED NOT NULL,
  `item_name` varchar(150) NOT NULL,
  `item_type` varchar(100) DEFAULT NULL,
  `coin_price` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `gem_price` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `quantity` int(10) UNSIGNED NOT NULL DEFAULT 1,
  `purchased_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `store_purchase_history`
--

INSERT INTO `store_purchase_history` (`id`, `user_id`, `purchasable_type`, `purchasable_id`, `item_name`, `item_type`, `coin_price`, `gem_price`, `quantity`, `purchased_at`) VALUES
(1, 2, 'inventory_item', 8, 'Streak Restore +1', 'streak_restore', 150, 0, 1, '2026-05-24 08:52:44'),
(2, 2, 'store_bundle', 1, 'Starter Power Bundle', 'bundle', 300, 0, 1, '2026-05-24 08:53:16'),
(3, 2, 'store_bundle', 1, 'Starter Power Bundle', 'bundle', 0, 50, 1, '2026-05-24 08:53:16'),
(4, 2, 'inventory_item', 18, 'Wood Painting Frame', 'profile_frame', 50, 0, 1, '2026-05-27 12:20:00');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `avatar_url` varchar(500) DEFAULT NULL,
  `role` enum('user','moderator','admin','super_admin') NOT NULL DEFAULT 'user',
  `status` enum('active','banned','muted','suspended') NOT NULL DEFAULT 'active',
  `muted_until` datetime DEFAULT NULL,
  `suspended_until` datetime DEFAULT NULL,
  `banned_at` datetime DEFAULT NULL,
  `moderation_reason` varchar(255) DEFAULT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `last_login_at` timestamp NULL DEFAULT NULL,
  `remember_token` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `password`, `avatar_url`, `role`, `status`, `muted_until`, `suspended_until`, `banned_at`, `moderation_reason`, `email_verified_at`, `last_login_at`, `remember_token`, `created_at`, `updated_at`) VALUES
(1, 'Admin User', 'admin@habitquest.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', NULL, 'super_admin', 'active', NULL, NULL, NULL, NULL, '2026-05-21 21:22:13', '2026-05-27 18:16:31', NULL, '2026-05-21 21:22:13', '2026-05-27 18:16:31'),
(2, 'Beginner User', 'beginner@habitquest.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'storage/profile-avatars/ckUGrhxLhZ2gOX8g3m0DKEPMoSQ3iCjCcGFac8rY.jpg', 'user', 'active', NULL, NULL, NULL, NULL, '2026-05-21 21:22:13', '2026-05-27 18:17:31', NULL, '2026-05-21 21:22:13', '2026-05-27 18:17:31'),
(3, 'Active Habit User', 'active@habitquest.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', NULL, 'admin', 'active', NULL, NULL, NULL, NULL, '2026-05-21 21:22:13', '2026-05-26 07:20:38', NULL, '2026-05-21 21:22:13', '2026-05-26 07:20:38'),
(4, 'High Level User', 'highlevel@habitquest.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', NULL, 'user', 'active', NULL, NULL, NULL, NULL, '2026-05-21 21:22:13', '2026-05-21 21:22:13', NULL, '2026-05-21 21:22:13', '2026-05-21 21:22:13'),
(5, 'Reward Demo User', 'rewards@habitquest.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', NULL, 'user', 'active', NULL, NULL, NULL, NULL, '2026-05-21 21:22:13', '2026-05-21 21:22:13', NULL, '2026-05-21 21:22:13', '2026-05-21 21:22:13'),
(6, 'Muted Demo User', 'muted@habitquest.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', NULL, 'user', 'muted', NULL, NULL, NULL, NULL, '2026-05-21 21:22:13', '2026-05-21 21:22:13', NULL, '2026-05-21 21:22:13', '2026-05-21 21:22:13'),
(7, 'Banned Demo User', 'banned@habitquest.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', NULL, 'user', 'banned', NULL, NULL, NULL, NULL, '2026-05-21 21:22:13', '2026-05-21 21:22:13', NULL, '2026-05-21 21:22:13', '2026-05-21 21:22:13'),
(8, 'Challenge Creator User', 'creator@habitquest.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', NULL, 'moderator', 'active', NULL, NULL, NULL, NULL, '2026-05-21 21:22:13', '2026-05-27 16:08:00', NULL, '2026-05-21 21:22:13', '2026-05-27 16:08:00'),
(9, 'Jack', 'Jack@habitquest.com', '$2y$12$dX2bQFce67vtjZ5sI91lYOqZnkLI2AtvfvdjPqQc/KtnK7Ha/JLu2', NULL, 'user', 'active', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-05-26 07:24:10', '2026-05-26 07:24:10');

-- --------------------------------------------------------

--
-- Table structure for table `user_active_xp_boosters`
--

CREATE TABLE `user_active_xp_boosters` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `inventory_item_id` bigint(20) UNSIGNED DEFAULT NULL,
  `multiplier` decimal(4,2) NOT NULL,
  `starts_at` datetime NOT NULL,
  `expires_at` datetime NOT NULL,
  `source_type` varchar(100) DEFAULT NULL,
  `source_id` bigint(20) UNSIGNED DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `user_active_xp_boosters`
--

INSERT INTO `user_active_xp_boosters` (`id`, `user_id`, `inventory_item_id`, `multiplier`, `starts_at`, `expires_at`, `source_type`, `source_id`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 2, 7, 2.00, '2026-05-24 15:16:41', '2026-05-25 15:16:41', 'inventory_item', 7, 0, '2026-05-24 08:46:41', '2026-05-24 12:53:14'),
(2, 2, 7, 2.00, '2026-05-24 19:18:32', '2026-05-25 19:18:32', 'inventory_item', 7, 0, '2026-05-24 12:48:32', '2026-05-24 12:53:14'),
(3, 2, 7, 2.00, '2026-05-24 19:18:42', '2026-05-25 19:18:42', 'inventory_item', 7, 0, '2026-05-24 12:48:42', '2026-05-24 12:53:14'),
(4, 2, 7, 2.00, '2026-05-24 19:20:23', '2026-05-25 19:20:23', 'inventory_item', 7, 0, '2026-05-24 12:50:23', '2026-05-24 12:53:14'),
(5, 2, 7, 2.00, '2026-05-24 19:20:24', '2026-05-25 19:20:24', 'inventory_item', 7, 0, '2026-05-24 12:50:24', '2026-05-24 12:53:14'),
(6, 2, 7, 2.00, '2026-05-24 19:20:25', '2026-05-25 19:20:25', 'inventory_item', 7, 0, '2026-05-24 12:50:25', '2026-05-24 12:53:14'),
(7, 2, 13, 2.00, '2026-05-24 19:25:30', '2026-05-31 19:25:30', 'inventory_item', 13, 1, '2026-05-24 12:55:30', '2026-05-24 12:55:30'),
(8, 2, 14, 2.00, '2026-05-24 19:25:40', '2026-05-26 19:25:40', 'inventory_item', 14, 0, '2026-05-24 12:55:40', '2026-05-27 12:05:35'),
(9, 2, 15, 1.50, '2026-05-24 19:25:48', '2026-05-26 19:25:48', 'inventory_item', 15, 0, '2026-05-24 12:55:48', '2026-05-27 12:05:35');

-- --------------------------------------------------------

--
-- Table structure for table `user_badges`
--

CREATE TABLE `user_badges` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `badge_id` bigint(20) UNSIGNED NOT NULL,
  `earned_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `user_coupons`
--

CREATE TABLE `user_coupons` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `coupon_id` bigint(20) UNSIGNED NOT NULL,
  `status` enum('claimed','used','expired','cancelled') NOT NULL DEFAULT 'claimed',
  `claimed_at` timestamp NULL DEFAULT current_timestamp(),
  `used_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `user_daily_habits`
--

CREATE TABLE `user_daily_habits` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `habit_id` bigint(20) UNSIGNED NOT NULL,
  `category_id` bigint(20) UNSIGNED NOT NULL,
  `habit_date` date NOT NULL,
  `duration_minutes` int(10) UNSIGNED NOT NULL,
  `status` enum('pending','completed','incomplete') NOT NULL DEFAULT 'pending',
  `notes` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ;

--
-- Dumping data for table `user_daily_habits`
--

INSERT INTO `user_daily_habits` (`id`, `user_id`, `habit_id`, `category_id`, `habit_date`, `duration_minutes`, `status`, `notes`, `created_at`, `updated_at`) VALUES
(1, 2, 2, 1, '2026-05-22', 60, 'pending', 'Beginner user selected walking today.', '2026-05-21 21:33:14', '2026-05-21 21:33:14'),
(2, 2, 22, 2, '2026-05-22', 90, 'pending', 'Beginner user selected studying today.', '2026-05-21 21:33:25', '2026-05-21 21:33:25'),
(3, 2, 35, 3, '2026-05-22', 45, 'pending', 'Beginner user selected drawing today.', '2026-05-21 21:33:32', '2026-05-21 21:33:32'),
(4, 3, 3, 1, '2026-05-21', 60, 'completed', 'Active user completed running yesterday.', '2026-05-21 21:33:39', '2026-05-21 21:33:39'),
(5, 3, 19, 2, '2026-05-21', 120, 'completed', 'Active user completed coding practice yesterday.', '2026-05-21 21:33:39', '2026-05-21 21:33:39'),
(6, 3, 24, 3, '2026-05-21', 60, 'completed', 'Active user completed guitar practice yesterday.', '2026-05-21 21:33:39', '2026-05-21 21:33:39'),
(8, 2, 33, 3, '2026-05-23', 90, 'pending', NULL, '2026-05-23 07:57:48', '2026-05-23 07:57:48'),
(9, 2, 13, 1, '2026-05-23', 90, 'pending', NULL, '2026-05-23 07:58:18', '2026-05-23 07:58:18');

-- --------------------------------------------------------

--
-- Table structure for table `user_habit_plans`
--

CREATE TABLE `user_habit_plans` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `habit_id` bigint(20) UNSIGNED NOT NULL,
  `category_id` bigint(20) UNSIGNED NOT NULL,
  `selected_days` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`selected_days`)),
  `selected_icon` varchar(50) DEFAULT NULL,
  `duration_minutes` int(10) UNSIGNED NOT NULL,
  `plan_months` int(10) UNSIGNED NOT NULL,
  `starts_at` date NOT NULL,
  `ends_at` date NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `removed_at` datetime DEFAULT NULL,
  `removed_reason` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `user_habit_plans`
--

INSERT INTO `user_habit_plans` (`id`, `user_id`, `habit_id`, `category_id`, `selected_days`, `selected_icon`, `duration_minutes`, `plan_months`, `starts_at`, `ends_at`, `is_active`, `removed_at`, `removed_reason`, `created_at`, `updated_at`) VALUES
(1, 2, 1, 1, '[\"monday\",\"wednesday\",\"friday\"]', NULL, 60, 1, '2026-05-23', '2026-06-22', 1, NULL, NULL, '2026-05-23 11:08:04', '2026-05-23 11:08:04'),
(2, 2, 1, 1, '[\"sunday\",\"monday\",\"wednesday\",\"friday\"]', NULL, 60, 1, '2026-05-23', '2026-06-22', 1, NULL, NULL, '2026-05-23 11:13:17', '2026-05-23 11:13:17'),
(3, 2, 21, 2, '[\"sunday\"]', NULL, 30, 1, '2026-05-23', '2026-06-22', 1, NULL, NULL, '2026-05-23 11:35:28', '2026-05-23 11:35:28'),
(4, 2, 29, 3, '[\"sunday\",\"tuesday\",\"monday\",\"wednesday\",\"thursday\",\"saturday\",\"friday\"]', NULL, 30, 1, '2026-05-23', '2026-06-22', 1, NULL, NULL, '2026-05-23 11:35:52', '2026-05-23 11:35:52'),
(5, 2, 17, 2, '[\"monday\",\"tuesday\",\"wednesday\",\"thursday\",\"friday\",\"saturday\",\"sunday\"]', NULL, 30, 1, '2026-05-24', '2026-06-23', 1, NULL, NULL, '2026-05-23 18:10:40', '2026-05-23 18:10:40'),
(6, 2, 40, 1, '[\"tuesday\"]', 'Activity', 30, 1, '2026-05-24', '2026-06-23', 1, NULL, NULL, '2026-05-23 18:46:23', '2026-05-23 18:46:23'),
(7, 2, 41, 1, '[\"sunday\"]', 'Target', 60, 1, '2026-05-24', '2026-06-23', 1, NULL, NULL, '2026-05-23 19:02:25', '2026-05-23 19:02:25'),
(8, 2, 27, 3, '[\"saturday\"]', 'Palette', 120, 3, '2026-05-24', '2026-08-23', 1, NULL, NULL, '2026-05-24 11:47:41', '2026-05-24 11:47:41');

-- --------------------------------------------------------

--
-- Table structure for table `user_habit_schedule_items`
--

CREATE TABLE `user_habit_schedule_items` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `user_habit_plan_id` bigint(20) UNSIGNED NOT NULL,
  `habit_id` bigint(20) UNSIGNED NOT NULL,
  `category_id` bigint(20) UNSIGNED NOT NULL,
  `scheduled_date` date NOT NULL,
  `duration_minutes` int(10) UNSIGNED NOT NULL,
  `selected_icon` varchar(50) DEFAULT NULL,
  `status` enum('pending','completed','missed','forgone','removed') NOT NULL DEFAULT 'pending',
  `completed_at` timestamp NULL DEFAULT NULL,
  `removed_at` datetime DEFAULT NULL,
  `removed_reason` varchar(255) DEFAULT NULL,
  `xp_earned` int(10) UNSIGNED DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `user_habit_schedule_items`
--

INSERT INTO `user_habit_schedule_items` (`id`, `user_id`, `user_habit_plan_id`, `habit_id`, `category_id`, `scheduled_date`, `duration_minutes`, `selected_icon`, `status`, `completed_at`, `removed_at`, `removed_reason`, `xp_earned`, `created_at`, `updated_at`) VALUES
(1, 2, 1, 1, 1, '2026-05-25', 60, NULL, 'removed', NULL, '2026-05-24 21:10:00', 'Removed by user from dashboard.', NULL, '2026-05-23 11:08:04', '2026-05-24 14:40:00'),
(2, 2, 1, 1, 1, '2026-05-27', 60, NULL, 'completed', '2026-05-27 15:05:36', NULL, NULL, 60, '2026-05-23 11:08:04', '2026-05-27 15:05:36'),
(3, 2, 1, 1, 1, '2026-05-29', 60, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:08:04', '2026-05-23 11:08:04'),
(4, 2, 1, 1, 1, '2026-06-01', 60, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:08:04', '2026-05-23 11:08:04'),
(5, 2, 1, 1, 1, '2026-06-03', 60, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:08:04', '2026-05-23 11:08:04'),
(6, 2, 1, 1, 1, '2026-06-05', 60, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:08:04', '2026-05-23 11:08:04'),
(7, 2, 1, 1, 1, '2026-06-08', 60, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:08:04', '2026-05-23 11:08:04'),
(8, 2, 1, 1, 1, '2026-06-10', 60, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:08:04', '2026-05-23 11:08:04'),
(9, 2, 1, 1, 1, '2026-06-12', 60, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:08:04', '2026-05-23 11:08:04'),
(10, 2, 1, 1, 1, '2026-06-15', 60, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:08:04', '2026-05-23 11:08:04'),
(11, 2, 1, 1, 1, '2026-06-17', 60, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:08:04', '2026-05-23 11:08:04'),
(12, 2, 1, 1, 1, '2026-06-19', 60, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:08:04', '2026-05-23 11:08:04'),
(13, 2, 1, 1, 1, '2026-06-22', 60, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:08:04', '2026-05-23 11:08:04'),
(14, 2, 2, 1, 1, '2026-05-24', 60, NULL, 'completed', '2026-05-23 18:17:50', NULL, NULL, 60, '2026-05-23 11:13:17', '2026-05-23 18:17:50'),
(15, 2, 2, 1, 1, '2026-05-25', 60, NULL, 'completed', '2026-05-25 00:00:15', NULL, NULL, 165, '2026-05-23 11:13:17', '2026-05-25 00:00:15'),
(16, 2, 2, 1, 1, '2026-05-27', 60, NULL, 'completed', '2026-05-27 15:05:37', NULL, NULL, 60, '2026-05-23 11:13:17', '2026-05-27 15:05:37'),
(17, 2, 2, 1, 1, '2026-05-29', 60, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:13:17', '2026-05-23 11:13:17'),
(18, 2, 2, 1, 1, '2026-05-31', 60, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:13:17', '2026-05-23 11:13:17'),
(19, 2, 2, 1, 1, '2026-06-01', 60, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:13:17', '2026-05-23 11:13:17'),
(20, 2, 2, 1, 1, '2026-06-03', 60, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:13:17', '2026-05-23 11:13:17'),
(21, 2, 2, 1, 1, '2026-06-05', 60, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:13:17', '2026-05-23 11:13:17'),
(22, 2, 2, 1, 1, '2026-06-07', 60, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:13:17', '2026-05-23 11:13:17'),
(23, 2, 2, 1, 1, '2026-06-08', 60, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:13:17', '2026-05-23 11:13:17'),
(24, 2, 2, 1, 1, '2026-06-10', 60, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:13:17', '2026-05-23 11:13:17'),
(25, 2, 2, 1, 1, '2026-06-12', 60, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:13:17', '2026-05-23 11:13:17'),
(26, 2, 2, 1, 1, '2026-06-14', 60, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:13:17', '2026-05-23 11:13:17'),
(27, 2, 2, 1, 1, '2026-06-15', 60, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:13:17', '2026-05-23 11:13:17'),
(28, 2, 2, 1, 1, '2026-06-17', 60, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:13:17', '2026-05-23 11:13:17'),
(29, 2, 2, 1, 1, '2026-06-19', 60, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:13:17', '2026-05-23 11:13:17'),
(30, 2, 2, 1, 1, '2026-06-21', 60, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:13:17', '2026-05-23 11:13:17'),
(31, 2, 2, 1, 1, '2026-06-22', 60, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:13:17', '2026-05-23 11:13:17'),
(32, 2, 2, 1, 1, '2026-05-23', 60, NULL, 'completed', '2026-05-23 11:29:56', NULL, NULL, 60, '2026-05-23 17:49:19', '2026-05-23 11:29:56'),
(33, 2, 3, 21, 2, '2026-05-24', 30, NULL, 'completed', '2026-05-23 18:17:57', NULL, NULL, 30, '2026-05-23 11:35:28', '2026-05-23 18:17:57'),
(34, 2, 3, 21, 2, '2026-05-31', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:35:28', '2026-05-23 11:35:28'),
(35, 2, 3, 21, 2, '2026-06-07', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:35:28', '2026-05-23 11:35:28'),
(36, 2, 3, 21, 2, '2026-06-14', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:35:28', '2026-05-23 11:35:28'),
(37, 2, 3, 21, 2, '2026-06-21', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:35:28', '2026-05-23 11:35:28'),
(38, 2, 4, 29, 3, '2026-05-23', 30, NULL, 'missed', NULL, NULL, NULL, NULL, '2026-05-23 11:35:52', '2026-05-23 18:09:21'),
(39, 2, 4, 29, 3, '2026-05-24', 30, NULL, 'completed', '2026-05-23 18:18:06', NULL, NULL, 30, '2026-05-23 11:35:52', '2026-05-23 18:18:06'),
(40, 2, 4, 29, 3, '2026-05-25', 30, NULL, 'removed', NULL, '2026-05-24 20:56:19', 'Removed by user from dashboard.', NULL, '2026-05-23 11:35:52', '2026-05-24 14:26:19'),
(41, 2, 4, 29, 3, '2026-05-26', 30, NULL, 'missed', NULL, NULL, NULL, NULL, '2026-05-23 11:35:52', '2026-05-27 12:05:36'),
(42, 2, 4, 29, 3, '2026-05-27', 30, NULL, 'completed', '2026-05-27 15:05:36', NULL, NULL, 60, '2026-05-23 11:35:52', '2026-05-27 15:05:36'),
(43, 2, 4, 29, 3, '2026-05-28', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:35:52', '2026-05-23 11:35:52'),
(44, 2, 4, 29, 3, '2026-05-29', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:35:52', '2026-05-23 11:35:52'),
(45, 2, 4, 29, 3, '2026-05-30', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:35:52', '2026-05-23 11:35:52'),
(46, 2, 4, 29, 3, '2026-05-31', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:35:52', '2026-05-23 11:35:52'),
(47, 2, 4, 29, 3, '2026-06-01', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:35:52', '2026-05-23 11:35:52'),
(48, 2, 4, 29, 3, '2026-06-02', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:35:52', '2026-05-23 11:35:52'),
(49, 2, 4, 29, 3, '2026-06-03', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:35:52', '2026-05-23 11:35:52'),
(50, 2, 4, 29, 3, '2026-06-04', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:35:52', '2026-05-23 11:35:52'),
(51, 2, 4, 29, 3, '2026-06-05', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:35:52', '2026-05-23 11:35:52'),
(52, 2, 4, 29, 3, '2026-06-06', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:35:52', '2026-05-23 11:35:52'),
(53, 2, 4, 29, 3, '2026-06-07', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:35:52', '2026-05-23 11:35:52'),
(54, 2, 4, 29, 3, '2026-06-08', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:35:52', '2026-05-23 11:35:52'),
(55, 2, 4, 29, 3, '2026-06-09', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:35:52', '2026-05-23 11:35:52'),
(56, 2, 4, 29, 3, '2026-06-10', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:35:52', '2026-05-23 11:35:52'),
(57, 2, 4, 29, 3, '2026-06-11', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:35:52', '2026-05-23 11:35:52'),
(58, 2, 4, 29, 3, '2026-06-12', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:35:52', '2026-05-23 11:35:52'),
(59, 2, 4, 29, 3, '2026-06-13', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:35:52', '2026-05-23 11:35:52'),
(60, 2, 4, 29, 3, '2026-06-14', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:35:52', '2026-05-23 11:35:52'),
(61, 2, 4, 29, 3, '2026-06-15', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:35:52', '2026-05-23 11:35:52'),
(62, 2, 4, 29, 3, '2026-06-16', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:35:52', '2026-05-23 11:35:52'),
(63, 2, 4, 29, 3, '2026-06-17', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:35:52', '2026-05-23 11:35:52'),
(64, 2, 4, 29, 3, '2026-06-18', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:35:52', '2026-05-23 11:35:52'),
(65, 2, 4, 29, 3, '2026-06-19', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:35:52', '2026-05-23 11:35:52'),
(66, 2, 4, 29, 3, '2026-06-20', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:35:52', '2026-05-23 11:35:52'),
(67, 2, 4, 29, 3, '2026-06-21', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:35:52', '2026-05-23 11:35:52'),
(68, 2, 4, 29, 3, '2026-06-22', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 11:35:52', '2026-05-23 11:35:52'),
(69, 2, 5, 17, 2, '2026-05-24', 30, NULL, 'completed', '2026-05-24 13:14:34', NULL, NULL, 165, '2026-05-23 18:10:40', '2026-05-24 13:14:34'),
(70, 2, 5, 17, 2, '2026-05-25', 30, NULL, 'completed', '2026-05-25 00:00:17', NULL, NULL, 165, '2026-05-23 18:10:40', '2026-05-25 00:00:17'),
(71, 2, 5, 17, 2, '2026-05-26', 30, NULL, 'missed', NULL, NULL, NULL, NULL, '2026-05-23 18:10:40', '2026-05-27 12:05:36'),
(72, 2, 5, 17, 2, '2026-05-27', 30, NULL, 'completed', '2026-05-27 15:05:38', NULL, NULL, 60, '2026-05-23 18:10:40', '2026-05-27 15:05:38'),
(73, 2, 5, 17, 2, '2026-05-28', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 18:10:40', '2026-05-23 18:10:40'),
(74, 2, 5, 17, 2, '2026-05-29', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 18:10:40', '2026-05-23 18:10:40'),
(75, 2, 5, 17, 2, '2026-05-30', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 18:10:40', '2026-05-23 18:10:40'),
(76, 2, 5, 17, 2, '2026-05-31', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 18:10:40', '2026-05-23 18:10:40'),
(77, 2, 5, 17, 2, '2026-06-01', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 18:10:40', '2026-05-23 18:10:40'),
(78, 2, 5, 17, 2, '2026-06-02', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 18:10:40', '2026-05-23 18:10:40'),
(79, 2, 5, 17, 2, '2026-06-03', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 18:10:40', '2026-05-23 18:10:40'),
(80, 2, 5, 17, 2, '2026-06-04', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 18:10:40', '2026-05-23 18:10:40'),
(81, 2, 5, 17, 2, '2026-06-05', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 18:10:40', '2026-05-23 18:10:40'),
(82, 2, 5, 17, 2, '2026-06-06', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 18:10:40', '2026-05-23 18:10:40'),
(83, 2, 5, 17, 2, '2026-06-07', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 18:10:40', '2026-05-23 18:10:40'),
(84, 2, 5, 17, 2, '2026-06-08', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 18:10:40', '2026-05-23 18:10:40'),
(85, 2, 5, 17, 2, '2026-06-09', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 18:10:40', '2026-05-23 18:10:40'),
(86, 2, 5, 17, 2, '2026-06-10', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 18:10:40', '2026-05-23 18:10:40'),
(87, 2, 5, 17, 2, '2026-06-11', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 18:10:40', '2026-05-23 18:10:40'),
(88, 2, 5, 17, 2, '2026-06-12', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 18:10:40', '2026-05-23 18:10:40'),
(89, 2, 5, 17, 2, '2026-06-13', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 18:10:40', '2026-05-23 18:10:40'),
(90, 2, 5, 17, 2, '2026-06-14', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 18:10:40', '2026-05-23 18:10:40'),
(91, 2, 5, 17, 2, '2026-06-15', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 18:10:40', '2026-05-23 18:10:40'),
(92, 2, 5, 17, 2, '2026-06-16', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 18:10:40', '2026-05-23 18:10:40'),
(93, 2, 5, 17, 2, '2026-06-17', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 18:10:40', '2026-05-23 18:10:40'),
(94, 2, 5, 17, 2, '2026-06-18', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 18:10:40', '2026-05-23 18:10:40'),
(95, 2, 5, 17, 2, '2026-06-19', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 18:10:40', '2026-05-23 18:10:40'),
(96, 2, 5, 17, 2, '2026-06-20', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 18:10:40', '2026-05-23 18:10:40'),
(97, 2, 5, 17, 2, '2026-06-21', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 18:10:40', '2026-05-23 18:10:40'),
(98, 2, 5, 17, 2, '2026-06-22', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 18:10:40', '2026-05-23 18:10:40'),
(99, 2, 5, 17, 2, '2026-06-23', 30, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-23 18:10:40', '2026-05-23 18:10:40'),
(100, 2, 6, 40, 1, '2026-05-26', 30, 'Activity', 'missed', NULL, NULL, NULL, NULL, '2026-05-23 18:46:23', '2026-05-27 12:05:36'),
(101, 2, 6, 40, 1, '2026-06-02', 30, 'Activity', 'pending', NULL, NULL, NULL, NULL, '2026-05-23 18:46:23', '2026-05-23 18:46:23'),
(102, 2, 6, 40, 1, '2026-06-09', 30, 'Activity', 'pending', NULL, NULL, NULL, NULL, '2026-05-23 18:46:23', '2026-05-23 18:46:23'),
(103, 2, 6, 40, 1, '2026-06-16', 30, 'Activity', 'pending', NULL, NULL, NULL, NULL, '2026-05-23 18:46:23', '2026-05-23 18:46:23'),
(104, 2, 6, 40, 1, '2026-06-23', 30, 'Activity', 'pending', NULL, NULL, NULL, NULL, '2026-05-23 18:46:23', '2026-05-23 18:46:23'),
(105, 2, 7, 41, 1, '2026-05-24', 60, 'Target', 'removed', NULL, '2026-05-24 21:04:29', 'Removed by user from dashboard.', NULL, '2026-05-23 19:02:25', '2026-05-24 14:34:29'),
(106, 2, 7, 41, 1, '2026-05-31', 60, 'Target', 'pending', NULL, NULL, NULL, NULL, '2026-05-23 19:02:25', '2026-05-23 19:02:25'),
(107, 2, 7, 41, 1, '2026-06-07', 60, 'Target', 'pending', NULL, NULL, NULL, NULL, '2026-05-23 19:02:25', '2026-05-23 19:02:25'),
(108, 2, 7, 41, 1, '2026-06-14', 60, 'Target', 'pending', NULL, NULL, NULL, NULL, '2026-05-23 19:02:25', '2026-05-23 19:02:25'),
(109, 2, 7, 41, 1, '2026-06-21', 60, 'Target', 'pending', NULL, NULL, NULL, NULL, '2026-05-23 19:02:25', '2026-05-23 19:02:25'),
(110, 2, 8, 27, 3, '2026-05-30', 120, 'Palette', 'pending', NULL, NULL, NULL, NULL, '2026-05-24 11:47:41', '2026-05-24 11:47:41'),
(111, 2, 8, 27, 3, '2026-06-06', 120, 'Palette', 'pending', NULL, NULL, NULL, NULL, '2026-05-24 11:47:41', '2026-05-24 11:47:41'),
(112, 2, 8, 27, 3, '2026-06-13', 120, 'Palette', 'pending', NULL, NULL, NULL, NULL, '2026-05-24 11:47:41', '2026-05-24 11:47:41'),
(113, 2, 8, 27, 3, '2026-06-20', 120, 'Palette', 'pending', NULL, NULL, NULL, NULL, '2026-05-24 11:47:41', '2026-05-24 11:47:41'),
(114, 2, 8, 27, 3, '2026-06-27', 120, 'Palette', 'pending', NULL, NULL, NULL, NULL, '2026-05-24 11:47:41', '2026-05-24 11:47:41'),
(115, 2, 8, 27, 3, '2026-07-04', 120, 'Palette', 'pending', NULL, NULL, NULL, NULL, '2026-05-24 11:47:41', '2026-05-24 11:47:41'),
(116, 2, 8, 27, 3, '2026-07-11', 120, 'Palette', 'pending', NULL, NULL, NULL, NULL, '2026-05-24 11:47:41', '2026-05-24 11:47:41'),
(117, 2, 8, 27, 3, '2026-07-18', 120, 'Palette', 'pending', NULL, NULL, NULL, NULL, '2026-05-24 11:47:41', '2026-05-24 11:47:41'),
(118, 2, 8, 27, 3, '2026-07-25', 120, 'Palette', 'pending', NULL, NULL, NULL, NULL, '2026-05-24 11:47:41', '2026-05-24 11:47:41'),
(119, 2, 8, 27, 3, '2026-08-01', 120, 'Palette', 'pending', NULL, NULL, NULL, NULL, '2026-05-24 11:47:41', '2026-05-24 11:47:41'),
(120, 2, 8, 27, 3, '2026-08-08', 120, 'Palette', 'pending', NULL, NULL, NULL, NULL, '2026-05-24 11:47:41', '2026-05-24 11:47:41'),
(121, 2, 8, 27, 3, '2026-08-15', 120, 'Palette', 'pending', NULL, NULL, NULL, NULL, '2026-05-24 11:47:41', '2026-05-24 11:47:41'),
(122, 2, 8, 27, 3, '2026-08-22', 120, 'Palette', 'pending', NULL, NULL, NULL, NULL, '2026-05-24 11:47:41', '2026-05-24 11:47:41');

-- --------------------------------------------------------

--
-- Table structure for table `user_inventory`
--

CREATE TABLE `user_inventory` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `inventory_item_id` bigint(20) UNSIGNED NOT NULL,
  `quantity` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `user_inventory`
--

INSERT INTO `user_inventory` (`id`, `user_id`, `inventory_item_id`, `quantity`, `expires_at`, `created_at`, `updated_at`) VALUES
(1, 2, 7, 0, NULL, '2026-05-24 08:44:57', '2026-05-24 12:48:42'),
(2, 2, 8, 0, NULL, '2026-05-24 08:52:44', '2026-05-24 13:12:12'),
(3, 2, 7, 0, NULL, '2026-05-24 12:47:56', '2026-05-24 12:50:25'),
(4, 2, 15, 0, NULL, '2026-05-24 12:54:34', '2026-05-24 12:55:48'),
(5, 2, 14, 0, NULL, '2026-05-24 12:54:34', '2026-05-24 12:55:40'),
(6, 2, 16, 1, NULL, '2026-05-24 12:54:34', '2026-05-24 12:54:34'),
(7, 2, 13, 0, NULL, '2026-05-24 12:54:34', '2026-05-24 12:55:30'),
(11, 2, 8, 0, NULL, '2026-05-24 14:18:59', '2026-05-24 14:19:16'),
(12, 2, 18, 1, NULL, '2026-05-27 12:20:00', '2026-05-27 12:20:00');

-- --------------------------------------------------------

--
-- Table structure for table `user_milestone_claims`
--

CREATE TABLE `user_milestone_claims` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `reward_milestone_id` bigint(20) UNSIGNED NOT NULL,
  `claimed_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `user_milestone_claims`
--

INSERT INTO `user_milestone_claims` (`id`, `user_id`, `reward_milestone_id`, `claimed_at`) VALUES
(1, 2, 1, '2026-05-24 07:40:10');

-- --------------------------------------------------------

--
-- Table structure for table `user_mutes`
--

CREATE TABLE `user_mutes` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `muted_by` bigint(20) UNSIGNED NOT NULL,
  `reason` text NOT NULL,
  `starts_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `ends_at` timestamp NULL DEFAULT NULL,
  `status` enum('active','expired','removed') NOT NULL DEFAULT 'active',
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `user_mutes`
--

INSERT INTO `user_mutes` (`id`, `user_id`, `muted_by`, `reason`, `starts_at`, `ends_at`, `status`, `created_at`, `updated_at`) VALUES
(1, 6, 1, 'Muted for posting repeated spam comments in the community feed.', '2026-05-21 21:24:12', '2026-05-28 21:24:12', 'active', '2026-05-21 21:24:12', '2026-05-21 21:24:12');

-- --------------------------------------------------------

--
-- Table structure for table `user_profiles`
--

CREATE TABLE `user_profiles` (
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `total_xp` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `current_level` int(10) UNSIGNED NOT NULL DEFAULT 1,
  `coins` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `gems` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `active_profile_frame_id` bigint(20) UNSIGNED DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `user_profiles`
--

INSERT INTO `user_profiles` (`user_id`, `total_xp`, `current_level`, `coins`, `gems`, `active_profile_frame_id`, `created_at`, `updated_at`) VALUES
(1, 0, 1, 0, 0, NULL, '2026-05-21 21:22:39', '2026-05-21 21:22:39'),
(2, 11735, 12, 850, 110, 18, '2026-05-21 21:22:39', '2026-05-27 15:05:38'),
(3, 320, 3, 60, 10, NULL, '2026-05-21 21:22:39', '2026-05-21 21:36:26'),
(4, 12000, 13, 360, 80, NULL, '2026-05-21 21:22:39', '2026-05-21 21:22:39'),
(5, 6500, 7, 180, 50, NULL, '2026-05-21 21:22:39', '2026-05-21 21:22:39'),
(6, 1500, 2, 30, 5, NULL, '2026-05-21 21:22:39', '2026-05-21 21:22:39'),
(7, 3000, 4, 90, 20, NULL, '2026-05-21 21:22:39', '2026-05-21 21:22:39'),
(8, 8500, 9, 240, 150, NULL, '2026-05-21 21:22:39', '2026-05-21 21:22:39'),
(9, 0, 1, 0, 0, NULL, '2026-05-26 07:24:10', '2026-05-26 07:24:10');

-- --------------------------------------------------------

--
-- Table structure for table `user_reward_claims`
--

CREATE TABLE `user_reward_claims` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `level_reward_id` bigint(20) UNSIGNED NOT NULL,
  `claimed_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `user_streaks`
--

CREATE TABLE `user_streaks` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `streak_type` enum('global','category','habit') NOT NULL,
  `category_id` bigint(20) UNSIGNED DEFAULT NULL,
  `habit_id` bigint(20) UNSIGNED DEFAULT NULL,
  `current_streak` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `longest_streak` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `previous_streak` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `last_completed_date` date DEFAULT NULL,
  `broken_at` datetime DEFAULT NULL,
  `restore_expires_at` datetime DEFAULT NULL,
  `streak_status` enum('active','broken','restored') NOT NULL DEFAULT 'active',
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `user_streaks`
--

INSERT INTO `user_streaks` (`id`, `user_id`, `streak_type`, `category_id`, `habit_id`, `current_streak`, `longest_streak`, `previous_streak`, `last_completed_date`, `broken_at`, `restore_expires_at`, `streak_status`, `created_at`, `updated_at`) VALUES
(1, 2, 'global', NULL, NULL, 1, 5, 0, '2026-05-27', NULL, NULL, 'active', '2026-05-23 11:29:56', '2026-05-27 15:05:36'),
(2, 2, 'category', 1, NULL, 2, 101, 101, '2026-05-27', NULL, NULL, 'active', '2026-05-24 14:18:22', '2026-05-27 15:05:37'),
(3, 2, 'category', 2, NULL, 1, 1, 1, '2026-05-27', NULL, NULL, 'active', '2026-05-25 00:00:17', '2026-05-27 15:05:38'),
(4, 2, 'category', 3, NULL, 1, 1, 0, '2026-05-27', NULL, NULL, 'active', '2026-05-27 12:05:36', '2026-05-27 15:05:36');

-- --------------------------------------------------------

--
-- Table structure for table `wallet_transactions`
--

CREATE TABLE `wallet_transactions` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `currency_type` enum('coins','gems') NOT NULL,
  `amount` int(11) NOT NULL,
  `transaction_type` enum('earned','spent','admin_adjustment','refund','reward_claim','challenge_join','challenge_create') NOT NULL,
  `source_type` varchar(100) DEFAULT NULL,
  `source_id` bigint(20) UNSIGNED DEFAULT NULL,
  `description` varchar(255) DEFAULT NULL,
  `created_by` bigint(20) UNSIGNED DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `wallet_transactions`
--

INSERT INTO `wallet_transactions` (`id`, `user_id`, `currency_type`, `amount`, `transaction_type`, `source_type`, `source_id`, `description`, `created_by`, `created_at`) VALUES
(1, 2, 'coins', 100, 'reward_claim', 'milestone_reward', 1, 'Milestone coin reward', NULL, '2026-05-24 07:40:10'),
(2, 2, 'gems', 10, 'reward_claim', 'milestone_reward', 1, 'Milestone gem reward', NULL, '2026-05-24 07:40:10'),
(3, 2, 'coins', -150, 'spent', 'store_item', 8, 'Bought store item: Streak Restore +1', NULL, '2026-05-24 08:52:44'),
(4, 2, 'coins', -300, 'spent', 'store_bundle', 1, 'Bought bundle: Starter Power Bundle', NULL, '2026-05-24 08:53:16'),
(5, 2, 'gems', -50, 'spent', 'store_bundle', 1, 'Bought bundle: Starter Power Bundle', NULL, '2026-05-24 08:53:16'),
(6, 2, 'gems', -200, 'challenge_create', 'challenge_create', NULL, 'Created a challenge', NULL, '2026-05-24 08:58:49'),
(7, 2, 'coins', 50, 'earned', 'level_up', 1, 'Level up reward: 50 coins per level', NULL, '2026-05-24 08:59:20'),
(8, 2, 'coins', -100, 'spent', 'currency_trade', 1, 'Currency trade spent: 100 coins', NULL, '2026-05-24 20:16:17'),
(9, 2, 'gems', 10, 'earned', 'currency_trade', 1, 'Currency trade received: 10 gems', NULL, '2026-05-24 20:16:17'),
(10, 2, 'coins', -50, 'spent', 'store_item', 18, 'Bought store item: Wood Painting Frame', NULL, '2026-05-27 12:20:00');

-- --------------------------------------------------------

--
-- Table structure for table `xp_transactions`
--

CREATE TABLE `xp_transactions` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `amount` int(11) NOT NULL,
  `source_type` enum('habit_completion','challenge_completion','admin_adjustment','reward_bonus','xp_booster','system_correction') NOT NULL,
  `source_id` bigint(20) UNSIGNED DEFAULT NULL,
  `description` varchar(255) DEFAULT NULL,
  `created_by` bigint(20) UNSIGNED DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `xp_transactions`
--

INSERT INTO `xp_transactions` (`id`, `user_id`, `amount`, `source_type`, `source_id`, `description`, `created_by`, `created_at`) VALUES
(1, 3, 100, 'habit_completion', 1, 'XP earned from completing habit ID 3', NULL, '2026-05-21 21:36:18'),
(2, 3, 120, 'habit_completion', 2, 'XP earned from completing habit ID 19', NULL, '2026-05-21 21:36:18'),
(3, 3, 100, 'habit_completion', 3, 'XP earned from completing habit ID 24', NULL, '2026-05-21 21:36:18'),
(4, 2, 60, 'habit_completion', 32, 'Completed scheduled habit', NULL, '2026-05-23 11:29:56'),
(5, 2, 60, 'habit_completion', 14, 'Completed scheduled habit', NULL, '2026-05-23 18:17:50'),
(6, 2, 30, 'habit_completion', 33, 'Completed scheduled habit', NULL, '2026-05-23 18:17:57'),
(7, 2, 30, 'habit_completion', 39, 'Completed scheduled habit', NULL, '2026-05-23 18:18:06'),
(8, 2, 1000, 'challenge_completion', 1, 'Challenge completion reward', NULL, '2026-05-24 08:59:20'),
(9, 2, 165, 'habit_completion', 69, 'Completed scheduled habit', NULL, '2026-05-24 13:14:34'),
(10, 2, 165, 'habit_completion', 15, 'Completed scheduled habit', NULL, '2026-05-25 00:00:15'),
(11, 2, 165, 'habit_completion', 70, 'Completed scheduled habit', NULL, '2026-05-25 00:00:17'),
(12, 2, 60, 'habit_completion', 2, 'Completed scheduled habit', NULL, '2026-05-27 15:05:36'),
(13, 2, 60, 'habit_completion', 42, 'Completed scheduled habit', NULL, '2026-05-27 15:05:36'),
(14, 2, 60, 'habit_completion', 16, 'Completed scheduled habit', NULL, '2026-05-27 15:05:37'),
(15, 2, 60, 'habit_completion', 72, 'Completed scheduled habit', NULL, '2026-05-27 15:05:38');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `admin_audit_logs`
--
ALTER TABLE `admin_audit_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_admin_audit_logs_admin_id` (`admin_id`),
  ADD KEY `idx_admin_audit_logs_action` (`action`),
  ADD KEY `idx_admin_audit_logs_target` (`target_type`,`target_id`),
  ADD KEY `idx_admin_audit_logs_created_at` (`created_at`);

--
-- Indexes for table `audit_logs`
--
ALTER TABLE `audit_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_audit_logs_actor` (`actor_id`),
  ADD KEY `idx_audit_logs_actor_role` (`actor_role`),
  ADD KEY `idx_audit_logs_action` (`action`),
  ADD KEY `idx_audit_logs_target` (`target_type`,`target_id`),
  ADD KEY `idx_audit_logs_created_at` (`created_at`);

--
-- Indexes for table `badges`
--
ALTER TABLE `badges`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `slug` (`slug`),
  ADD KEY `fk_badges_created_by` (`created_by`),
  ADD KEY `fk_badges_updated_by` (`updated_by`),
  ADD KEY `idx_badges_badge_type` (`badge_type`),
  ADD KEY `idx_badges_condition_key` (`condition_key`),
  ADD KEY `idx_badges_is_active` (`is_active`),
  ADD KEY `idx_badges_display_order` (`display_order`);

--
-- Indexes for table `badge_reward_items`
--
ALTER TABLE `badge_reward_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_badge_reward_badge_id` (`badge_id`),
  ADD KEY `idx_badge_reward_type` (`reward_type`);

--
-- Indexes for table `ban_appeals`
--
ALTER TABLE `ban_appeals`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_ban_appeals_user_id` (`user_id`),
  ADD KEY `idx_ban_appeals_status` (`status`),
  ADD KEY `idx_ban_appeals_reviewed_by` (`reviewed_by`),
  ADD KEY `idx_ban_appeals_email` (`email`);

--
-- Indexes for table `billboard_images`
--
ALTER TABLE `billboard_images`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_billboard_images_updated_by` (`updated_by`),
  ADD KEY `idx_billboard_images_status` (`status`),
  ADD KEY `idx_billboard_images_display_order` (`display_order`),
  ADD KEY `idx_billboard_images_starts_at` (`starts_at`),
  ADD KEY `idx_billboard_images_ends_at` (`ends_at`),
  ADD KEY `idx_billboard_images_created_by` (`created_by`);

--
-- Indexes for table `challenges`
--
ALTER TABLE `challenges`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_challenges_created_by` (`created_by`),
  ADD KEY `fk_challenges_updated_by` (`updated_by`),
  ADD KEY `fk_challenges_reviewed_by` (`reviewed_by`),
  ADD KEY `idx_challenges_creator_id` (`creator_id`),
  ADD KEY `idx_challenges_category_id` (`category_id`),
  ADD KEY `idx_challenges_minimum_level` (`minimum_level`),
  ADD KEY `idx_challenges_status` (`status`),
  ADD KEY `idx_challenges_start_date` (`start_date`),
  ADD KEY `idx_challenges_end_date` (`end_date`);

--
-- Indexes for table `challenge_participants`
--
ALTER TABLE `challenge_participants`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_challenge_user` (`challenge_id`,`user_id`),
  ADD KEY `idx_challenge_participants_challenge_id` (`challenge_id`),
  ADD KEY `idx_challenge_participants_user_id` (`user_id`),
  ADD KEY `idx_challenge_participants_status` (`status`);

--
-- Indexes for table `challenge_rewards`
--
ALTER TABLE `challenge_rewards`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_challenge_rewards_created_by` (`created_by`),
  ADD KEY `fk_challenge_rewards_updated_by` (`updated_by`),
  ADD KEY `idx_challenge_rewards_challenge_id` (`challenge_id`),
  ADD KEY `idx_challenge_rewards_reward_target` (`reward_target`),
  ADD KEY `idx_challenge_rewards_reward_type` (`reward_type`),
  ADD KEY `idx_challenge_rewards_is_active` (`is_active`);

--
-- Indexes for table `comment_votes`
--
ALTER TABLE `comment_votes`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_comment_vote` (`comment_id`,`user_id`),
  ADD KEY `idx_comment_votes_comment_id` (`comment_id`),
  ADD KEY `idx_comment_votes_user_id` (`user_id`);

--
-- Indexes for table `coupons`
--
ALTER TABLE `coupons`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `code` (`code`),
  ADD KEY `fk_coupons_created_by` (`created_by`),
  ADD KEY `fk_coupons_updated_by` (`updated_by`),
  ADD KEY `idx_coupons_partner_offer_id` (`partner_offer_id`),
  ADD KEY `idx_coupons_status` (`status`),
  ADD KEY `idx_coupons_expires_at` (`expires_at`);

--
-- Indexes for table `forums`
--
ALTER TABLE `forums`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `slug` (`slug`),
  ADD KEY `fk_forums_created_by` (`created_by`),
  ADD KEY `fk_forums_updated_by` (`updated_by`),
  ADD KEY `idx_forums_forum_type` (`forum_type`),
  ADD KEY `idx_forums_is_active` (`is_active`),
  ADD KEY `idx_forums_display_order` (`display_order`);

--
-- Indexes for table `forum_replies`
--
ALTER TABLE `forum_replies`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_forum_replies_thread_id` (`thread_id`),
  ADD KEY `idx_forum_replies_user_id` (`user_id`),
  ADD KEY `idx_forum_replies_parent_reply_id` (`parent_reply_id`),
  ADD KEY `idx_forum_replies_status` (`status`);

--
-- Indexes for table `forum_reply_votes`
--
ALTER TABLE `forum_reply_votes`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_forum_reply_vote` (`reply_id`,`user_id`),
  ADD KEY `idx_forum_reply_votes_reply_id` (`reply_id`),
  ADD KEY `idx_forum_reply_votes_user_id` (`user_id`);

--
-- Indexes for table `forum_threads`
--
ALTER TABLE `forum_threads`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_forum_threads_forum_id` (`forum_id`),
  ADD KEY `idx_forum_threads_user_id` (`user_id`),
  ADD KEY `idx_forum_threads_status` (`status`),
  ADD KEY `idx_forum_threads_is_pinned` (`is_pinned`),
  ADD KEY `idx_forum_threads_created_at` (`created_at`);

--
-- Indexes for table `habits`
--
ALTER TABLE `habits`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_habits_category_id` (`category_id`),
  ADD KEY `idx_habits_created_by_user_id` (`created_by_user_id`),
  ADD KEY `idx_habits_slug` (`slug`),
  ADD KEY `idx_habits_habit_type` (`habit_type`),
  ADD KEY `idx_habits_status` (`status`),
  ADD KEY `idx_habits_is_active` (`is_active`);

--
-- Indexes for table `habit_categories`
--
ALTER TABLE `habit_categories`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `name` (`name`),
  ADD UNIQUE KEY `slug` (`slug`),
  ADD KEY `idx_habit_categories_is_active` (`is_active`);

--
-- Indexes for table `habit_completions`
--
ALTER TABLE `habit_completions`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_daily_habit_completion` (`user_daily_habit_id`),
  ADD KEY `idx_habit_completions_user_id` (`user_id`),
  ADD KEY `idx_habit_completions_habit_id` (`habit_id`),
  ADD KEY `idx_habit_completions_completed_at` (`completed_at`);

--
-- Indexes for table `inventory_items`
--
ALTER TABLE `inventory_items`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `slug` (`slug`),
  ADD KEY `fk_inventory_items_created_by` (`created_by`),
  ADD KEY `fk_inventory_items_updated_by` (`updated_by`),
  ADD KEY `idx_inventory_items_item_type` (`item_type`),
  ADD KEY `idx_inventory_items_effect_type` (`effect_type`),
  ADD KEY `idx_inventory_items_is_active` (`is_active`);

--
-- Indexes for table `inventory_usage_logs`
--
ALTER TABLE `inventory_usage_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_inventory_usage_logs_user_id` (`user_id`),
  ADD KEY `idx_inventory_usage_logs_item_id` (`inventory_item_id`),
  ADD KEY `idx_inventory_usage_logs_used_at` (`used_at`);

--
-- Indexes for table `level_definitions`
--
ALTER TABLE `level_definitions`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `level_number` (`level_number`),
  ADD UNIQUE KEY `required_total_xp` (`required_total_xp`),
  ADD KEY `idx_level_definitions_level_number` (`level_number`);

--
-- Indexes for table `level_rewards`
--
ALTER TABLE `level_rewards`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_level_rewards_level_definition_id` (`level_definition_id`),
  ADD KEY `idx_level_rewards_reward_type` (`reward_type`),
  ADD KEY `idx_level_rewards_is_active` (`is_active`),
  ADD KEY `idx_level_rewards_created_by` (`created_by`),
  ADD KEY `idx_level_rewards_updated_by` (`updated_by`);

--
-- Indexes for table `migrations`
--
ALTER TABLE `migrations`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `milestone_reward_items`
--
ALTER TABLE `milestone_reward_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_milestone_reward_items_milestone` (`reward_milestone_id`),
  ADD KEY `idx_milestone_reward_items_type` (`reward_type`),
  ADD KEY `idx_milestone_reward_items_inventory` (`inventory_item_id`);

--
-- Indexes for table `moderator_applications`
--
ALTER TABLE `moderator_applications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `moderator_applications_user_id_foreign` (`user_id`),
  ADD KEY `moderator_applications_reviewed_by_foreign` (`reviewed_by_user_id`);

--
-- Indexes for table `partners`
--
ALTER TABLE `partners`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_partners_created_by` (`created_by`),
  ADD KEY `fk_partners_updated_by` (`updated_by`),
  ADD KEY `idx_partners_partner_type` (`partner_type`),
  ADD KEY `idx_partners_status` (`status`);

--
-- Indexes for table `partnership_requests`
--
ALTER TABLE `partnership_requests`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_partnership_requests_partner_type` (`partner_type`),
  ADD KEY `idx_partnership_requests_status` (`status`),
  ADD KEY `idx_partnership_requests_reviewed_by` (`reviewed_by`);

--
-- Indexes for table `partner_offers`
--
ALTER TABLE `partner_offers`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_partner_offers_created_by` (`created_by`),
  ADD KEY `fk_partner_offers_updated_by` (`updated_by`),
  ADD KEY `idx_partner_offers_partner_id` (`partner_id`),
  ADD KEY `idx_partner_offers_offer_type` (`offer_type`),
  ADD KEY `idx_partner_offers_status` (`status`),
  ADD KEY `idx_partner_offers_starts_at` (`starts_at`),
  ADD KEY `idx_partner_offers_ends_at` (`ends_at`);

--
-- Indexes for table `permissions`
--
ALTER TABLE `permissions`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `name` (`name`);

--
-- Indexes for table `permission_role`
--
ALTER TABLE `permission_role`
  ADD PRIMARY KEY (`role_id`,`permission_id`),
  ADD KEY `fk_permission_role_permission` (`permission_id`);

--
-- Indexes for table `personal_access_tokens`
--
ALTER TABLE `personal_access_tokens`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `token` (`token`),
  ADD KEY `personal_access_tokens_tokenable_type_tokenable_id_index` (`tokenable_type`,`tokenable_id`);

--
-- Indexes for table `posts`
--
ALTER TABLE `posts`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_posts_user_id` (`user_id`),
  ADD KEY `idx_posts_post_type` (`post_type`),
  ADD KEY `idx_posts_status` (`status`),
  ADD KEY `idx_posts_created_at` (`created_at`);

--
-- Indexes for table `post_comments`
--
ALTER TABLE `post_comments`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_post_comments_post_id` (`post_id`),
  ADD KEY `idx_post_comments_user_id` (`user_id`),
  ADD KEY `idx_post_comments_parent_comment_id` (`parent_comment_id`),
  ADD KEY `idx_post_comments_status` (`status`);

--
-- Indexes for table `post_votes`
--
ALTER TABLE `post_votes`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_post_vote` (`post_id`,`user_id`),
  ADD KEY `idx_post_votes_post_id` (`post_id`),
  ADD KEY `idx_post_votes_user_id` (`user_id`);

--
-- Indexes for table `reports`
--
ALTER TABLE `reports`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_reports_reporter_id` (`reporter_id`),
  ADD KEY `idx_reports_reportable` (`reportable_type`,`reportable_id`),
  ADD KEY `idx_reports_status` (`status`),
  ADD KEY `idx_reports_reviewed_by` (`reviewed_by`);

--
-- Indexes for table `reward_milestones`
--
ALTER TABLE `reward_milestones`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `slug` (`slug`),
  ADD KEY `idx_reward_milestones_type` (`milestone_type`),
  ADD KEY `idx_reward_milestones_requirement` (`requirement_value`),
  ADD KEY `idx_reward_milestones_active` (`is_active`);

--
-- Indexes for table `roles`
--
ALTER TABLE `roles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `name` (`name`);

--
-- Indexes for table `role_user`
--
ALTER TABLE `role_user`
  ADD PRIMARY KEY (`user_id`,`role_id`),
  ADD KEY `fk_role_user_role` (`role_id`);

--
-- Indexes for table `store_bundles`
--
ALTER TABLE `store_bundles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `slug` (`slug`),
  ADD KEY `idx_store_bundles_active` (`is_active`),
  ADD KEY `idx_store_bundles_price` (`coin_price`,`gem_price`);

--
-- Indexes for table `store_bundle_items`
--
ALTER TABLE `store_bundle_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_store_bundle_items_bundle` (`store_bundle_id`),
  ADD KEY `idx_store_bundle_items_item` (`inventory_item_id`);

--
-- Indexes for table `store_currency_trades`
--
ALTER TABLE `store_currency_trades`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `slug` (`slug`),
  ADD KEY `idx_currency_trades_active` (`is_active`),
  ADD KEY `idx_currency_trades_from_currency` (`from_currency`),
  ADD KEY `idx_currency_trades_to_currency` (`to_currency`),
  ADD KEY `idx_currency_trades_created_by` (`created_by`);

--
-- Indexes for table `store_purchase_history`
--
ALTER TABLE `store_purchase_history`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_store_purchase_user` (`user_id`),
  ADD KEY `idx_store_purchase_target` (`purchasable_type`,`purchasable_id`),
  ADD KEY `idx_store_purchase_date` (`purchased_at`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `idx_users_role` (`role`),
  ADD KEY `idx_users_status` (`status`),
  ADD KEY `idx_users_muted_until` (`muted_until`),
  ADD KEY `idx_users_suspended_until` (`suspended_until`);

--
-- Indexes for table `user_active_xp_boosters`
--
ALTER TABLE `user_active_xp_boosters`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_user_active_booster_user` (`user_id`),
  ADD KEY `idx_user_active_booster_active` (`is_active`),
  ADD KEY `idx_user_active_booster_expires` (`expires_at`),
  ADD KEY `idx_user_active_booster_item` (`inventory_item_id`);

--
-- Indexes for table `user_badges`
--
ALTER TABLE `user_badges`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_user_badge` (`user_id`,`badge_id`),
  ADD KEY `idx_user_badges_user_id` (`user_id`),
  ADD KEY `idx_user_badges_badge_id` (`badge_id`),
  ADD KEY `idx_user_badges_earned_at` (`earned_at`);

--
-- Indexes for table `user_coupons`
--
ALTER TABLE `user_coupons`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_user_coupon` (`user_id`,`coupon_id`),
  ADD KEY `idx_user_coupons_user_id` (`user_id`),
  ADD KEY `idx_user_coupons_coupon_id` (`coupon_id`),
  ADD KEY `idx_user_coupons_status` (`status`);

--
-- Indexes for table `user_daily_habits`
--
ALTER TABLE `user_daily_habits`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_user_category_date` (`user_id`,`category_id`,`habit_date`),
  ADD KEY `idx_user_daily_habits_user_id` (`user_id`),
  ADD KEY `idx_user_daily_habits_habit_id` (`habit_id`),
  ADD KEY `idx_user_daily_habits_category_id` (`category_id`),
  ADD KEY `idx_user_daily_habits_habit_date` (`habit_date`),
  ADD KEY `idx_user_daily_habits_status` (`status`);

--
-- Indexes for table `user_habit_plans`
--
ALTER TABLE `user_habit_plans`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_habit_plans_habit_id_foreign` (`habit_id`),
  ADD KEY `user_habit_plans_category_id_foreign` (`category_id`),
  ADD KEY `idx_user_habit_plans_active_removed` (`user_id`,`is_active`,`removed_at`);

--
-- Indexes for table `user_habit_schedule_items`
--
ALTER TABLE `user_habit_schedule_items`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_user_plan_date` (`user_id`,`user_habit_plan_id`,`scheduled_date`),
  ADD KEY `idx_user_schedule_date` (`user_id`,`scheduled_date`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `user_habit_schedule_items_plan_id_foreign` (`user_habit_plan_id`),
  ADD KEY `user_habit_schedule_items_habit_id_foreign` (`habit_id`),
  ADD KEY `user_habit_schedule_items_category_id_foreign` (`category_id`),
  ADD KEY `idx_schedule_user_status_date` (`user_id`,`status`,`scheduled_date`);

--
-- Indexes for table `user_inventory`
--
ALTER TABLE `user_inventory`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_user_inventory_item_expiry` (`user_id`,`inventory_item_id`,`expires_at`),
  ADD KEY `idx_user_inventory_user_id` (`user_id`),
  ADD KEY `idx_user_inventory_item_id` (`inventory_item_id`),
  ADD KEY `idx_user_inventory_expires_at` (`expires_at`);

--
-- Indexes for table `user_milestone_claims`
--
ALTER TABLE `user_milestone_claims`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uniq_user_milestone_claim` (`user_id`,`reward_milestone_id`),
  ADD KEY `idx_user_milestone_claims_user` (`user_id`),
  ADD KEY `idx_user_milestone_claims_milestone` (`reward_milestone_id`);

--
-- Indexes for table `user_mutes`
--
ALTER TABLE `user_mutes`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_user_mutes_user_id` (`user_id`),
  ADD KEY `idx_user_mutes_muted_by` (`muted_by`),
  ADD KEY `idx_user_mutes_status` (`status`),
  ADD KEY `idx_user_mutes_ends_at` (`ends_at`);

--
-- Indexes for table `user_profiles`
--
ALTER TABLE `user_profiles`
  ADD PRIMARY KEY (`user_id`),
  ADD KEY `fk_user_profiles_active_profile_frame` (`active_profile_frame_id`);

--
-- Indexes for table `user_reward_claims`
--
ALTER TABLE `user_reward_claims`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_user_level_reward` (`user_id`,`level_reward_id`),
  ADD KEY `fk_user_reward_claims_level_reward` (`level_reward_id`),
  ADD KEY `idx_user_reward_claims_user_id` (`user_id`);

--
-- Indexes for table `user_streaks`
--
ALTER TABLE `user_streaks`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_user_global_streak` (`user_id`,`streak_type`,`category_id`,`habit_id`),
  ADD KEY `idx_user_streaks_user_id` (`user_id`),
  ADD KEY `idx_user_streaks_streak_type` (`streak_type`),
  ADD KEY `idx_user_streaks_category_id` (`category_id`),
  ADD KEY `idx_user_streaks_habit_id` (`habit_id`),
  ADD KEY `idx_user_streaks_last_completed_date` (`last_completed_date`),
  ADD KEY `idx_user_streaks_status` (`streak_status`),
  ADD KEY `idx_user_streaks_restore_expires` (`restore_expires_at`);

--
-- Indexes for table `wallet_transactions`
--
ALTER TABLE `wallet_transactions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_wallet_transactions_created_by` (`created_by`),
  ADD KEY `idx_wallet_transactions_user_id` (`user_id`),
  ADD KEY `idx_wallet_transactions_currency_type` (`currency_type`),
  ADD KEY `idx_wallet_transactions_transaction_type` (`transaction_type`),
  ADD KEY `idx_wallet_transactions_created_at` (`created_at`);

--
-- Indexes for table `xp_transactions`
--
ALTER TABLE `xp_transactions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_xp_transactions_created_by` (`created_by`),
  ADD KEY `idx_xp_transactions_user_id` (`user_id`),
  ADD KEY `idx_xp_transactions_source_type` (`source_type`),
  ADD KEY `idx_xp_transactions_source_id` (`source_id`),
  ADD KEY `idx_xp_transactions_created_at` (`created_at`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `admin_audit_logs`
--
ALTER TABLE `admin_audit_logs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `audit_logs`
--
ALTER TABLE `audit_logs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=15;

--
-- AUTO_INCREMENT for table `badges`
--
ALTER TABLE `badges`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `badge_reward_items`
--
ALTER TABLE `badge_reward_items`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `ban_appeals`
--
ALTER TABLE `ban_appeals`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `billboard_images`
--
ALTER TABLE `billboard_images`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `challenges`
--
ALTER TABLE `challenges`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `challenge_participants`
--
ALTER TABLE `challenge_participants`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `challenge_rewards`
--
ALTER TABLE `challenge_rewards`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `comment_votes`
--
ALTER TABLE `comment_votes`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `coupons`
--
ALTER TABLE `coupons`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `forums`
--
ALTER TABLE `forums`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `forum_replies`
--
ALTER TABLE `forum_replies`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `forum_reply_votes`
--
ALTER TABLE `forum_reply_votes`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `forum_threads`
--
ALTER TABLE `forum_threads`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `habits`
--
ALTER TABLE `habits`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=42;

--
-- AUTO_INCREMENT for table `habit_categories`
--
ALTER TABLE `habit_categories`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `habit_completions`
--
ALTER TABLE `habit_completions`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `inventory_items`
--
ALTER TABLE `inventory_items`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=19;

--
-- AUTO_INCREMENT for table `inventory_usage_logs`
--
ALTER TABLE `inventory_usage_logs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- AUTO_INCREMENT for table `level_definitions`
--
ALTER TABLE `level_definitions`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `level_rewards`
--
ALTER TABLE `level_rewards`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `migrations`
--
ALTER TABLE `migrations`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `milestone_reward_items`
--
ALTER TABLE `milestone_reward_items`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `moderator_applications`
--
ALTER TABLE `moderator_applications`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `partners`
--
ALTER TABLE `partners`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `partnership_requests`
--
ALTER TABLE `partnership_requests`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `partner_offers`
--
ALTER TABLE `partner_offers`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `permissions`
--
ALTER TABLE `permissions`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=26;

--
-- AUTO_INCREMENT for table `personal_access_tokens`
--
ALTER TABLE `personal_access_tokens`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=106;

--
-- AUTO_INCREMENT for table `posts`
--
ALTER TABLE `posts`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `post_comments`
--
ALTER TABLE `post_comments`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `post_votes`
--
ALTER TABLE `post_votes`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `reports`
--
ALTER TABLE `reports`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `reward_milestones`
--
ALTER TABLE `reward_milestones`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `roles`
--
ALTER TABLE `roles`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `store_bundles`
--
ALTER TABLE `store_bundles`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `store_bundle_items`
--
ALTER TABLE `store_bundle_items`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `store_currency_trades`
--
ALTER TABLE `store_currency_trades`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `store_purchase_history`
--
ALTER TABLE `store_purchase_history`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `user_active_xp_boosters`
--
ALTER TABLE `user_active_xp_boosters`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `user_badges`
--
ALTER TABLE `user_badges`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `user_coupons`
--
ALTER TABLE `user_coupons`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `user_daily_habits`
--
ALTER TABLE `user_daily_habits`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `user_habit_plans`
--
ALTER TABLE `user_habit_plans`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `user_habit_schedule_items`
--
ALTER TABLE `user_habit_schedule_items`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=123;

--
-- AUTO_INCREMENT for table `user_inventory`
--
ALTER TABLE `user_inventory`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT for table `user_milestone_claims`
--
ALTER TABLE `user_milestone_claims`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `user_mutes`
--
ALTER TABLE `user_mutes`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `user_reward_claims`
--
ALTER TABLE `user_reward_claims`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `user_streaks`
--
ALTER TABLE `user_streaks`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `wallet_transactions`
--
ALTER TABLE `wallet_transactions`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `xp_transactions`
--
ALTER TABLE `xp_transactions`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `admin_audit_logs`
--
ALTER TABLE `admin_audit_logs`
  ADD CONSTRAINT `fk_admin_audit_logs_admin` FOREIGN KEY (`admin_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `badges`
--
ALTER TABLE `badges`
  ADD CONSTRAINT `fk_badges_created_by` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_badges_updated_by` FOREIGN KEY (`updated_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `ban_appeals`
--
ALTER TABLE `ban_appeals`
  ADD CONSTRAINT `fk_ban_appeals_reviewed_by` FOREIGN KEY (`reviewed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_ban_appeals_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `billboard_images`
--
ALTER TABLE `billboard_images`
  ADD CONSTRAINT `fk_billboard_images_created_by` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_billboard_images_updated_by` FOREIGN KEY (`updated_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `challenges`
--
ALTER TABLE `challenges`
  ADD CONSTRAINT `fk_challenges_category` FOREIGN KEY (`category_id`) REFERENCES `habit_categories` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_challenges_created_by` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_challenges_creator` FOREIGN KEY (`creator_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_challenges_reviewed_by` FOREIGN KEY (`reviewed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_challenges_updated_by` FOREIGN KEY (`updated_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `challenge_participants`
--
ALTER TABLE `challenge_participants`
  ADD CONSTRAINT `fk_challenge_participants_challenge` FOREIGN KEY (`challenge_id`) REFERENCES `challenges` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_challenge_participants_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `challenge_rewards`
--
ALTER TABLE `challenge_rewards`
  ADD CONSTRAINT `fk_challenge_rewards_challenge` FOREIGN KEY (`challenge_id`) REFERENCES `challenges` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_challenge_rewards_created_by` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_challenge_rewards_updated_by` FOREIGN KEY (`updated_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `comment_votes`
--
ALTER TABLE `comment_votes`
  ADD CONSTRAINT `fk_comment_votes_comment` FOREIGN KEY (`comment_id`) REFERENCES `post_comments` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_comment_votes_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `coupons`
--
ALTER TABLE `coupons`
  ADD CONSTRAINT `fk_coupons_created_by` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_coupons_partner_offer` FOREIGN KEY (`partner_offer_id`) REFERENCES `partner_offers` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_coupons_updated_by` FOREIGN KEY (`updated_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `forums`
--
ALTER TABLE `forums`
  ADD CONSTRAINT `fk_forums_created_by` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_forums_updated_by` FOREIGN KEY (`updated_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `forum_replies`
--
ALTER TABLE `forum_replies`
  ADD CONSTRAINT `fk_forum_replies_parent` FOREIGN KEY (`parent_reply_id`) REFERENCES `forum_replies` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_forum_replies_thread` FOREIGN KEY (`thread_id`) REFERENCES `forum_threads` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_forum_replies_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `forum_reply_votes`
--
ALTER TABLE `forum_reply_votes`
  ADD CONSTRAINT `fk_forum_reply_votes_reply` FOREIGN KEY (`reply_id`) REFERENCES `forum_replies` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_forum_reply_votes_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `forum_threads`
--
ALTER TABLE `forum_threads`
  ADD CONSTRAINT `fk_forum_threads_forum` FOREIGN KEY (`forum_id`) REFERENCES `forums` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_forum_threads_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `habits`
--
ALTER TABLE `habits`
  ADD CONSTRAINT `fk_habits_category` FOREIGN KEY (`category_id`) REFERENCES `habit_categories` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_habits_created_by_user` FOREIGN KEY (`created_by_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `habit_completions`
--
ALTER TABLE `habit_completions`
  ADD CONSTRAINT `fk_habit_completions_daily_habit` FOREIGN KEY (`user_daily_habit_id`) REFERENCES `user_daily_habits` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_habit_completions_habit` FOREIGN KEY (`habit_id`) REFERENCES `habits` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_habit_completions_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `inventory_items`
--
ALTER TABLE `inventory_items`
  ADD CONSTRAINT `fk_inventory_items_created_by` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_inventory_items_updated_by` FOREIGN KEY (`updated_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `inventory_usage_logs`
--
ALTER TABLE `inventory_usage_logs`
  ADD CONSTRAINT `fk_inventory_usage_logs_item` FOREIGN KEY (`inventory_item_id`) REFERENCES `inventory_items` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_inventory_usage_logs_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `level_rewards`
--
ALTER TABLE `level_rewards`
  ADD CONSTRAINT `fk_level_rewards_created_by` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_level_rewards_level` FOREIGN KEY (`level_definition_id`) REFERENCES `level_definitions` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_level_rewards_updated_by` FOREIGN KEY (`updated_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `moderator_applications`
--
ALTER TABLE `moderator_applications`
  ADD CONSTRAINT `moderator_applications_reviewed_by_foreign` FOREIGN KEY (`reviewed_by_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `moderator_applications_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `partners`
--
ALTER TABLE `partners`
  ADD CONSTRAINT `fk_partners_created_by` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_partners_updated_by` FOREIGN KEY (`updated_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `partnership_requests`
--
ALTER TABLE `partnership_requests`
  ADD CONSTRAINT `fk_partnership_requests_reviewed_by` FOREIGN KEY (`reviewed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `partner_offers`
--
ALTER TABLE `partner_offers`
  ADD CONSTRAINT `fk_partner_offers_created_by` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_partner_offers_partner` FOREIGN KEY (`partner_id`) REFERENCES `partners` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_partner_offers_updated_by` FOREIGN KEY (`updated_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `permission_role`
--
ALTER TABLE `permission_role`
  ADD CONSTRAINT `fk_permission_role_permission` FOREIGN KEY (`permission_id`) REFERENCES `permissions` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_permission_role_role` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `posts`
--
ALTER TABLE `posts`
  ADD CONSTRAINT `fk_posts_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `post_comments`
--
ALTER TABLE `post_comments`
  ADD CONSTRAINT `fk_post_comments_parent` FOREIGN KEY (`parent_comment_id`) REFERENCES `post_comments` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_post_comments_post` FOREIGN KEY (`post_id`) REFERENCES `posts` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_post_comments_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `post_votes`
--
ALTER TABLE `post_votes`
  ADD CONSTRAINT `fk_post_votes_post` FOREIGN KEY (`post_id`) REFERENCES `posts` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_post_votes_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `reports`
--
ALTER TABLE `reports`
  ADD CONSTRAINT `fk_reports_reporter` FOREIGN KEY (`reporter_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_reports_reviewed_by` FOREIGN KEY (`reviewed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `role_user`
--
ALTER TABLE `role_user`
  ADD CONSTRAINT `fk_role_user_role` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_role_user_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `user_badges`
--
ALTER TABLE `user_badges`
  ADD CONSTRAINT `fk_user_badges_badge` FOREIGN KEY (`badge_id`) REFERENCES `badges` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_user_badges_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `user_coupons`
--
ALTER TABLE `user_coupons`
  ADD CONSTRAINT `fk_user_coupons_coupon` FOREIGN KEY (`coupon_id`) REFERENCES `coupons` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_user_coupons_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `user_daily_habits`
--
ALTER TABLE `user_daily_habits`
  ADD CONSTRAINT `fk_user_daily_habits_category` FOREIGN KEY (`category_id`) REFERENCES `habit_categories` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_user_daily_habits_habit` FOREIGN KEY (`habit_id`) REFERENCES `habits` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_user_daily_habits_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `user_habit_plans`
--
ALTER TABLE `user_habit_plans`
  ADD CONSTRAINT `user_habit_plans_category_id_foreign` FOREIGN KEY (`category_id`) REFERENCES `habit_categories` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `user_habit_plans_habit_id_foreign` FOREIGN KEY (`habit_id`) REFERENCES `habits` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `user_habit_plans_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `user_habit_schedule_items`
--
ALTER TABLE `user_habit_schedule_items`
  ADD CONSTRAINT `user_habit_schedule_items_category_id_foreign` FOREIGN KEY (`category_id`) REFERENCES `habit_categories` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `user_habit_schedule_items_habit_id_foreign` FOREIGN KEY (`habit_id`) REFERENCES `habits` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `user_habit_schedule_items_plan_id_foreign` FOREIGN KEY (`user_habit_plan_id`) REFERENCES `user_habit_plans` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `user_habit_schedule_items_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `user_inventory`
--
ALTER TABLE `user_inventory`
  ADD CONSTRAINT `fk_user_inventory_item` FOREIGN KEY (`inventory_item_id`) REFERENCES `inventory_items` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_user_inventory_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `user_mutes`
--
ALTER TABLE `user_mutes`
  ADD CONSTRAINT `fk_user_mutes_muted_by` FOREIGN KEY (`muted_by`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_user_mutes_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `user_profiles`
--
ALTER TABLE `user_profiles`
  ADD CONSTRAINT `fk_user_profiles_active_profile_frame` FOREIGN KEY (`active_profile_frame_id`) REFERENCES `inventory_items` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_user_profiles_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `user_reward_claims`
--
ALTER TABLE `user_reward_claims`
  ADD CONSTRAINT `fk_user_reward_claims_level_reward` FOREIGN KEY (`level_reward_id`) REFERENCES `level_rewards` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_user_reward_claims_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `user_streaks`
--
ALTER TABLE `user_streaks`
  ADD CONSTRAINT `fk_user_streaks_category` FOREIGN KEY (`category_id`) REFERENCES `habit_categories` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_user_streaks_habit` FOREIGN KEY (`habit_id`) REFERENCES `habits` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_user_streaks_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `wallet_transactions`
--
ALTER TABLE `wallet_transactions`
  ADD CONSTRAINT `fk_wallet_transactions_created_by` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_wallet_transactions_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `xp_transactions`
--
ALTER TABLE `xp_transactions`
  ADD CONSTRAINT `fk_xp_transactions_created_by` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_xp_transactions_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
