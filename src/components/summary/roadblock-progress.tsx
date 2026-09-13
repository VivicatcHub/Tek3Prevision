"use client";

import type { RoadblockStatus } from "@/lib/credits";
import type { ProjectData, RoadblockData } from "@/types/config";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { earnedFor, isPlanned } from "@/lib/credits";
import type { Progress } from "@/lib/storage";
import { cn } from "@/lib/utils";
import { CheckCircle2, Flag } from "lucide-react";

interface RoadblockProgressProps {
  statuses: RoadblockStatus[];
  progress: Progress;
  forecast: Progress;
  onSelectProject: (project: ProjectData, roadblock: RoadblockData) => void;
}

export function RoadblockProgress({
  statuses,
  progress,
  forecast,
  onSelectProject,
}: RoadblockProgressProps) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {statuses.map(({ roadblock, earned, max, validated, mandatoryMet }) => (
        <Card key={roadblock.id} className="gap-3 py-4">
          <CardHeader className="px-4">
            <CardTitle className="flex items-center justify-between gap-2 text-sm">
              <span className="flex items-center gap-2">
                <span
                  className="inline-block size-2.5 rounded-full"
                  style={{ backgroundColor: roadblock.color }}
                />
                {roadblock.name}
              </span>
              <span className="flex items-center gap-1.5">
                {validated && (
                  <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400" />
                )}
                {!mandatoryMet && (
                  <Badge variant="destructive" className="text-[10px]">
                    M manquant
                  </Badge>
                )}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4">
            <div className="mb-2 flex items-baseline justify-between text-xs text-muted-foreground">
              <span>
                {earned} / min {roadblock.minCredits}
                {max !== roadblock.minCredits ? ` (max ${max})` : ""}
              </span>
            </div>
            <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className={cn(
                  "h-full rounded-full",
                  validated ? "bg-emerald-500" : "",
                )}
                style={{
                  width: `${roadblock.minCredits > 0 ? Math.min(100, (earned / roadblock.minCredits) * 100) : 100}%`,
                  backgroundColor: validated ? undefined : roadblock.color,
                }}
              />
            </div>

            {roadblock.projects.length === 0 ? (
              <p className="text-xs italic text-muted-foreground">
                Aucun projet défini pour l&apos;instant.
              </p>
            ) : (
              <ul className="flex flex-col gap-1">
                {roadblock.projects.map((project) => {
                  const projectEarned = earnedFor(project, progress);
                  const done =
                    projectEarned >= project.credits && project.credits > 0;
                  const planned = isPlanned(project, forecast) && !done;
                  return (
                    <li key={project.id}>
                      <button
                        type="button"
                        onClick={() => onSelectProject(project, roadblock)}
                        className="flex w-full items-center justify-between gap-2 rounded px-1.5 py-1 text-left text-xs hover:bg-muted"
                      >
                        <span className="flex min-w-0 items-center gap-1.5">
                          {done && (
                            <CheckCircle2 className="size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          )}
                          {planned && (
                            <Flag className="size-3 shrink-0 fill-current text-muted-foreground" />
                          )}
                          <span className="truncate">{project.name}</span>
                          {project.mandatory && (
                            <Badge
                              variant="outline"
                              className="h-4 px-1 text-[9px]"
                            >
                              M
                            </Badge>
                          )}
                        </span>
                        <span className="shrink-0 tabular-nums text-muted-foreground">
                          {projectEarned}/{project.credits}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
