export function calculateLevel(totalXp: number): number {
  return Math.floor(totalXp / 1000) + 1;
}

export function calculateCurrentLevelXp(totalXp: number): number {
  return totalXp % 1000;
}

export function getXpToNextLevel(totalXp: number): number {
  return 1000 - calculateCurrentLevelXp(totalXp);
}

export function getRankTitle(level: number): string {
  if (level >= 500) return "Eternal";
  if (level >= 400) return "Immortal";
  if (level >= 300) return "Grandmaster";
  if (level >= 100) return "Master";
  if (level >= 50) return "Challenger";
  if (level >= 10) return "Intermediate";
  if (level >= 5) return "Beginner";
  return "Novice";
}