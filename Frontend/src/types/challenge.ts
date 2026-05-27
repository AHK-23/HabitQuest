export type ChallengeStatus = "draft" | "active" | "completed" | "cancelled";

export type ChallengeParticipantStatus =
  | "joined"
  | "completed"
  | "failed"
  | "left";

export type ChallengeRewardType = "xp" | "coins" | "gems" | "inventory_item";

export interface Challenge {
  id: number;
  created_by_user_id: number;
  title: string;
  description: string;
  category_id?: number | null;
  minimum_level: number;
  gem_cost: number;
  xp_reward: number;
  start_date: string;
  end_date: string;
  status: ChallengeStatus;
  max_participants?: number | null;
  participants_count?: number;
  user_participation_status?: ChallengeParticipantStatus | null;
  user_progress?: number;
  created_at?: string;
  updated_at?: string;
}

export interface ChallengeParticipant {
  id: number;
  challenge_id: number;
  user_id: number;
  status: ChallengeParticipantStatus;
  progress: number;
  joined_at: string;
  completed_at?: string | null;
  created_at?: string;
  updated_at?: string;
  challenge?: Challenge;
}

export interface ChallengeReward {
  id: number;
  challenge_id: number;
  reward_type: ChallengeRewardType;
  amount?: number | null;
  inventory_item_id?: number | null;
  created_at?: string;
  updated_at?: string;
}

export interface CreateChallengeRequest {
  title: string;
  description: string;
  category_id?: number | null;
  minimum_level: number;
  gem_cost: number;
  xp_reward?: number;
  start_date: string;
  end_date: string;
  max_participants?: number | null;
}

export interface JoinChallengeResponse {
  message: string;
  participant: ChallengeParticipant;
}