import api from "./axios";

export type ChallengeStatus =
  | "active"
  | "completed"
  | "draft"
  | "pending_review"
  | "cancelled"
  | "rejected";

export type ChallengeParticipationStatus =
  | "joined"
  | "completed"
  | "failed"
  | "left"
  | "disqualified"
  | null;

export interface Challenge {
  id: number;
  creator_id: number;
  creator_name?: string | null;

  category_id?: number | null;
  category_name?: string | null;
  category_slug?: string | null;

  title: string;
  description: string;

  minimum_level: number;

  join_gem_cost: number;
  creator_gem_cost: number;
  gem_cost: number;

  xp_reward: number;
  creator_bonus_joiner_count: number;
  creator_bonus_xp_reward: number;

  max_participants?: number | null;

  joined_count: number;
  participants_count: number;
  completed_count: number;

  user_participation_status: ChallengeParticipationStatus;
  user_progress: number;
  can_join: boolean;
  is_creator: boolean;

  start_date: string;
  end_date: string;
  status: ChallengeStatus;

  created_at?: string;
  updated_at?: string;
}

export interface CreateChallengeRequest {
  category_id?: number | null;
  title: string;
  description: string;
  max_participants?: number | null;
  start_date: string;
  end_date: string;
}

export interface ChallengeRewardResponse {
  message: string;
  challenge_id: number;

  xp_earned?: number;
  base_xp?: number;
  xp_multiplier?: number;
  coins_earned?: number;
  gems_earned?: number;
  old_level?: number;
  new_level?: number;
  levels_gained?: number;

  creator_bonus?: {
    creator_id: number;
    joined_count: number;
    required_joiners: number;
    xp_earned: number;
    base_xp: number;
    xp_multiplier: number;
  } | null;

  profile?: {
    total_xp?: number;
    current_level?: number;
    coins: number;
    gems: number;
  };
}

export async function getChallenges(): Promise<Challenge[]> {
  const response = await api.get<Challenge[]>("/challenges");
  return response.data;
}

export async function createChallenge(
  data: CreateChallengeRequest
): Promise<ChallengeRewardResponse> {
  const response = await api.post<ChallengeRewardResponse>("/challenges", data);
  return response.data;
}

export async function joinChallenge(
  challengeId: number
): Promise<ChallengeRewardResponse> {
  const response = await api.post<ChallengeRewardResponse>(
    `/challenges/${challengeId}/join`
  );

  return response.data;
}

export async function completeChallenge(
  challengeId: number
): Promise<ChallengeRewardResponse> {
  const response = await api.post<ChallengeRewardResponse>(
    `/challenges/${challengeId}/complete`
  );

  return response.data;
}

export async function leaveChallenge(
  challengeId: number
): Promise<{ message: string; challenge_id: number }> {
  const response = await api.post<{ message: string; challenge_id: number }>(
    `/challenges/${challengeId}/leave`
  );

  return response.data;
}