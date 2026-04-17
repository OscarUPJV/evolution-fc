import { calculateAverageOverall, clampStat, globalDefaults, SavedPlayer } from "@/lib/stats";

export type PlayerPayload = {
  firstName: string;
  lastName: string;
  customOverall: number;
  stats: Record<string, number>;
};

export function normalizePlayerPayload(payload: PlayerPayload) {
  const firstName = payload.firstName.trim();
  const lastName = payload.lastName.trim();
  const customOverall = clampStat(Number(payload.customOverall));

  const stats = Object.fromEntries(
    Object.keys(globalDefaults).map((key) => [key, clampStat(Number(payload.stats[key] ?? globalDefaults[key]))])
  );

  if (!firstName || !lastName) {
    throw new Error("Le prénom et le nom sont obligatoires.");
  }

  return {
    firstName,
    lastName,
    customOverall,
    calculatedAverage: Number(calculateAverageOverall(stats).toFixed(2)),
    stats
  };
}

export function mapPlayerRow(row: {
  id: string;
  first_name: string;
  last_name: string;
  custom_overall: number;
  calculated_average: number;
  stats: Record<string, number>;
  created_at: string;
  created_by: string | null;
}): SavedPlayer {
  return {
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    customOverall: row.custom_overall,
    calculatedAverage: row.calculated_average,
    stats: row.stats,
    createdAt: row.created_at,
    createdBy: row.created_by
  };
}
