import type { AppConfig, ProjectData, RoadblockData } from "@/types/config";
import type { Progress } from "@/lib/storage";

/** Crédits obtenus pour un projet, bornés entre 0 et le maximum du projet. */
export function earnedFor(project: ProjectData, progress: Progress): number {
  const raw = progress[project.id] ?? 0;
  return Math.min(Math.max(raw, 0), project.credits);
}

export function isPlanned(project: ProjectData, forecast: Progress): boolean {
  if (project.credits <= 0) return (forecast[project.id] ?? 0) > 0;
  return earnedFor(project, forecast) > 0;
}

export interface RoadblockStatus {
  roadblock: RoadblockData;
  earned: number;
  max: number;
  validated: boolean;
  mandatoryProjects: ProjectData[];
  mandatoryMet: boolean;
}

export function computeRoadblockStatus(
  roadblock: RoadblockData,
  progress: Progress,
): RoadblockStatus {
  const earned = roadblock.projects.reduce(
    (sum, p) => sum + earnedFor(p, progress),
    0,
  );
  const max = roadblock.projects.reduce((sum, p) => sum + p.credits, 0);
  const mandatoryProjects = roadblock.projects.filter((p) => p.mandatory);
  const mandatoryMet = mandatoryProjects.every(
    (p) => earnedFor(p, progress) >= p.credits,
  );
  return {
    roadblock,
    earned,
    max,
    validated: earned >= roadblock.minCredits,
    mandatoryProjects,
    mandatoryMet,
  };
}

export interface OverallStatus {
  totalEarned: number;
  totalMin: number;
  totalReached: boolean;
  roadblockStatuses: RoadblockStatus[];
  allRoadblocksValidated: boolean;
  allMandatoryMet: boolean;
  yearValidated: boolean;
}

export function computeOverallStatus(
  config: AppConfig,
  progress: Progress,
): OverallStatus {
  const roadblockStatuses = config.roadblocks.map((r) =>
    computeRoadblockStatus(r, progress),
  );
  const totalEarned = roadblockStatuses.reduce((sum, r) => sum + r.earned, 0);
  const allRoadblocksValidated = roadblockStatuses.every((r) => r.validated);
  const allMandatoryMet = roadblockStatuses.every((r) => r.mandatoryMet);
  const totalReached = totalEarned >= config.minTotalCredits;

  return {
    totalEarned,
    totalMin: config.minTotalCredits,
    totalReached,
    roadblockStatuses,
    allRoadblocksValidated,
    allMandatoryMet,
    yearValidated: totalReached && allRoadblocksValidated && allMandatoryMet,
  };
}
