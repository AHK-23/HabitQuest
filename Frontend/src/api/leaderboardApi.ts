import api from "./axios";

export interface LeaderboardUser {
  user_id: number;
  name: string;
  avatar_url?: string | null;
  total_xp: number;
  current_level: number;
  rank: number;
}

export interface LeaderboardResponse {
  top_users: LeaderboardUser[];
  current_user?: LeaderboardUser | null;
}

export async function getLeaderboard(): Promise<LeaderboardResponse> {
  const response = await api.get<LeaderboardResponse>("/leaderboard");
  return response.data;
}