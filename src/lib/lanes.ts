import type { ProjectData } from "@/types/config";

/** Un projet dont les dates sont garanties définies. */
export type DatedProject = ProjectData & { startDate: string; endDate: string };

export function isDatedProject(project: ProjectData): project is DatedProject {
  return !!project.startDate && !!project.endDate;
}

export interface LaidOutProject<T extends ProjectData = DatedProject> {
  project: T;
  lane: number;
}

export interface LaneLayout<T extends ProjectData = DatedProject> {
  laneCount: number;
  items: LaidOutProject<T>[];
}

export function layoutLanes<T extends DatedProject>(
  projects: T[],
): LaneLayout<T> {
  const sorted = [...projects].sort((a, b) =>
    a.startDate < b.startDate ? -1 : a.startDate > b.startDate ? 1 : 0,
  );
  const laneEnds: string[] = []; // endDate (ISO) de la dernière tâche de chaque lane
  const items: LaidOutProject<T>[] = [];

  for (const project of sorted) {
    let laneIndex = laneEnds.findIndex((end) => end < project.startDate);
    if (laneIndex === -1) {
      laneIndex = laneEnds.length;
      laneEnds.push(project.endDate);
    } else {
      laneEnds[laneIndex] = project.endDate;
    }
    items.push({ project, lane: laneIndex });
  }

  return { laneCount: Math.max(1, laneEnds.length), items };
}
