"use client";

import * as React from "react";
import type { AppConfig, ProjectData, RoadblockData } from "@/types/config";
import type { Progress } from "@/lib/storage";
import {
  generateWeeks,
  formatShort,
  weekIndexOf,
  mondayOfWeek,
} from "@/lib/dates";
import { layoutLanes, isDatedProject } from "@/lib/lanes";
import { contrastText, mix } from "@/lib/color";
import { earnedFor, isPlanned as isProjectPlanned } from "@/lib/credits";
import { cn } from "@/lib/utils";
import { Flag } from "lucide-react";

const ROW_H = 28; // px, hauteur d'une ligne "semaine"
const LANE_W = 44; // px, largeur d'une lane (colonne projet) dans un roadblock
const COL_MOIS = 44;
const COL_SEM = 36;
const COL_LUNDI = 76;

interface GanttChartProps {
  config: AppConfig;
  progress: Progress;
  forecast: Progress;
  hidePast: boolean;
  /** N'afficher que les projets pour lesquels un objectif de crédits a été prévu. */
  onlyPlanned: boolean;
  onSelectProject: (project: ProjectData, roadblock: RoadblockData) => void;
}

export function GanttChart({
  config,
  progress,
  forecast,
  hidePast,
  onlyPlanned,
  onSelectProject,
}: GanttChartProps) {
  // La date du jour n'est connue que côté client
  const [mounted, setMounted] = React.useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- montage différé requis : la date du jour n'existe pas côté serveur
  React.useEffect(() => setMounted(true), []);
  const currentWeekMonday = mounted ? mondayOfWeek(new Date()) : null;

  const weeks = React.useMemo(
    () => generateWeeks(config.timelineStart, config.timelineEnd),
    [config.timelineStart, config.timelineEnd],
  );

  const cutoffMonday = hidePast ? currentWeekMonday : null;
  const visibleWeeks = React.useMemo(() => {
    if (!cutoffMonday) return weeks;
    return weeks.filter((w) => w.monday.getTime() >= cutoffMonday.getTime());
  }, [weeks, cutoffMonday]);
  const hiddenWeeksCount = weeks.length - visibleWeeks.length;

  const roadblockLayouts = React.useMemo(() => {
    let cursor = 4; // colonnes 1-3 = mois/semaine/lundi
    const result: {
      roadblock: RoadblockData;
      layout: ReturnType<typeof layoutLanes>;
      startCol: number;
    }[] = [];
    for (const r of config.roadblocks) {
      const projects = onlyPlanned
        ? r.projects.filter((p) => isProjectPlanned(p, forecast))
        : r.projects;
      const datedProjects = projects.filter(isDatedProject);
      if (datedProjects.length === 0) continue; // aucun événement daté : colonne masquée
      const layout = layoutLanes(datedProjects);
      result.push({ roadblock: r, layout, startCol: cursor });
      cursor += layout.laneCount;
    }
    return result;
  }, [config.roadblocks, onlyPlanned, forecast]);

  const totalLanes = roadblockLayouts.reduce(
    (sum, r) => sum + r.layout.laneCount,
    0,
  );

  // Groupes de mois consécutifs (parmi les semaines visibles), pour fusionner la colonne "mois".
  const monthGroups = React.useMemo(() => {
    const groups: { month: string; start: number; count: number }[] = [];
    visibleWeeks.forEach((w, i) => {
      const last = groups[groups.length - 1];
      if (last && last.month === w.month) {
        last.count += 1;
      } else {
        groups.push({ month: w.month, start: i, count: 1 });
      }
    });
    return groups;
  }, [visibleWeeks]);

  const gridTemplateColumns = `${COL_MOIS}px ${COL_SEM}px ${COL_LUNDI}px repeat(${totalLanes}, minmax(${LANE_W}px, 1fr))`;

  return (
    <div className="relative min-w-0 overflow-x-auto rounded-lg border bg-card sm:max-h-[75vh] sm:overflow-auto">
      <div
        className="grid w-full text-xs"
        style={{
          gridTemplateColumns,
          gridTemplateRows: `${ROW_H}px repeat(${visibleWeeks.length}, ${ROW_H}px)`,
        }}
      >
        {/* Coin haut-gauche (au-dessus des colonnes mois/semaine/lundi) */}
        <div
          className="sticky left-0 z-30 border-b border-r bg-muted sm:top-0"
          style={{ gridColumn: "1 / span 3", gridRow: 1 }}
        />

        {/* En-têtes des roadblocks */}
        {roadblockLayouts.map(({ roadblock, layout, startCol }) => (
          <div
            key={roadblock.id}
            className="sticky z-20 flex items-center justify-center overflow-hidden border-b border-r px-1 text-center font-semibold sm:top-0"
            style={{
              gridColumn: `${startCol} / span ${layout.laneCount}`,
              gridRow: 1,
              backgroundColor: roadblock.color,
              color: contrastText(roadblock.color),
            }}
            title={`${roadblock.name} — min. ${roadblock.minCredits} crédits`}
          >
            <span className="truncate">{roadblock.name}</span>
          </div>
        ))}

        {/* Colonne "mois" (fusionnée par groupe de semaines consécutives) */}
        {monthGroups.map((g) => (
          <div
            key={`month-${g.start}`}
            className="sticky left-0 z-10 flex items-center justify-center border-r border-b bg-muted/60 text-[11px] font-medium text-muted-foreground"
            style={{
              gridColumn: 1,
              gridRow: `${g.start + 2} / span ${g.count}`,
              writingMode: "vertical-rl",
            }}
          >
            {g.month}
          </div>
        ))}

        {/* Colonnes "semaine" et "lundi" */}
        {visibleWeeks.map((w, i) => {
          const isCurrentWeek =
            currentWeekMonday?.getTime() === w.monday.getTime();
          return (
            <React.Fragment key={`week-${w.index}`}>
              <div
                className={cn(
                  "sticky z-10 flex items-center justify-center border-r border-b text-muted-foreground",
                  isCurrentWeek
                    ? "bg-primary/15 font-semibold text-foreground"
                    : "bg-muted/30",
                )}
                style={{ gridColumn: 2, gridRow: i + 2, left: COL_MOIS }}
              >
                {w.isoWeek}
              </div>
              <div
                className={cn(
                  "sticky z-10 flex items-center border-r border-b pl-1.5 text-muted-foreground",
                  isCurrentWeek
                    ? "bg-primary/15 font-semibold text-foreground"
                    : "bg-muted/30",
                )}
                style={{
                  gridColumn: 3,
                  gridRow: i + 2,
                  left: COL_MOIS + COL_SEM,
                }}
              >
                {formatShort(w.monday)}
              </div>
            </React.Fragment>
          );
        })}

        {/* Grille de fond (une cellule par semaine x lane), pour les lignes de la grille */}
        {Array.from({ length: totalLanes }).map((_, laneCol) =>
          visibleWeeks.map((w, i) => (
            <div
              key={`bg-${laneCol}-${w.index}`}
              className={cn(
                "border-r border-b border-border/60",
                currentWeekMonday?.getTime() === w.monday.getTime() &&
                  "bg-primary/10",
              )}
              style={{ gridColumn: laneCol + 4, gridRow: i + 2 }}
            />
          )),
        )}

        {/* Barres de projets */}
        {roadblockLayouts.map(({ roadblock, layout, startCol }) =>
          layout.items.map(({ project, lane }) => {
            const absStartIdx = weekIndexOf(
              project.startDate,
              config.timelineStart,
            );
            const absEndIdx = weekIndexOf(
              project.endDate,
              config.timelineStart,
            );
            const startIdx = Math.max(0, absStartIdx - hiddenWeeksCount);
            const endIdx = Math.min(
              visibleWeeks.length - 1,
              absEndIdx - hiddenWeeksCount,
            );
            if (endIdx < startIdx) return null; // entièrement dans le passé masqué

            const rowSpan = Math.max(1, endIdx - startIdx + 1);
            const earned = earnedFor(project, progress);
            const planned = Math.min(
              Math.max(forecast[project.id] ?? 0, 0),
              project.credits,
            );
            const done = earned >= project.credits && project.credits > 0;
            const partial = earned > 0 && !done;
            const isPlanned = isProjectPlanned(project, forecast) && !done;

            return (
              <button
                key={project.id}
                type="button"
                onClick={() => onSelectProject(project, roadblock)}
                className={cn(
                  "group relative z-0 m-[2px] flex items-center justify-center overflow-hidden rounded-md border px-0.5 text-[11px] font-medium shadow-sm transition-transform hover:z-10 hover:scale-[1.03] focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring",
                  partial && "opacity-80",
                )}
                style={{
                  gridColumn: startCol + lane,
                  gridRow: `${startIdx + 2} / span ${rowSpan}`,
                  backgroundColor: done
                    ? mix(roadblock.color, "black", 0.15)
                    : roadblock.color,
                  color: contrastText(roadblock.color),
                  writingMode: rowSpan > 2 ? "vertical-rl" : "horizontal-tb",
                }}
                title={`${project.name} — ${earned}/${project.credits} crédits obtenus, ${
                  project.credits > 0
                    ? `${planned}/${project.credits} prévus`
                    : isPlanned
                      ? "prévu"
                      : "non prévu"
                }${project.mandatory ? " (obligatoire)" : ""}`}
              >
                {project.mandatory && (
                  <span className="absolute right-0.5 top-0.5 rounded bg-black/30 px-0.5 text-[9px] leading-tight">
                    M
                  </span>
                )}
                {done && (
                  <span className="absolute left-0.5 top-0.5 text-[10px] leading-none">
                    ✓
                  </span>
                )}
                {isPlanned && (
                  <Flag className="absolute bottom-0.5 left-0.5 size-2.5 fill-current opacity-90" />
                )}
                <span className="truncate px-1">{project.name}</span>
              </button>
            );
          }),
        )}
      </div>
    </div>
  );
}
