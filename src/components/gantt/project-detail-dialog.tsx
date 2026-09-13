"use client";

import * as React from "react";
import type { ProjectData, RoadblockData } from "@/types/config";
import { parseISO, formatShort } from "@/lib/dates";
import { earnedFor, isPlanned } from "@/lib/credits";
import type { Progress } from "@/lib/storage";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Flag } from "lucide-react";

interface ProjectDetailDialogProps {
  project: ProjectData | null;
  roadblock: RoadblockData | null;
  progress: Progress;
  forecast: Progress;
  onOpenChange: (open: boolean) => void;
  onChangeCredits: (projectId: string, credits: number) => void;
  onChangeForecast: (projectId: string, credits: number) => void;
}

export function ProjectDetailDialog({
  project,
  roadblock,
  progress,
  forecast,
  onOpenChange,
  onChangeCredits,
  onChangeForecast,
}: ProjectDetailDialogProps) {
  const open = !!project && !!roadblock;
  const earned = project ? earnedFor(project, progress) : 0;
  const planned = project ? earnedFor(project, forecast) : 0;
  const planFlag = project ? isPlanned(project, forecast) : false;
  const hasCredits = !!project && project.credits > 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        {project && roadblock && (
          <>
            <DialogHeader>
              <div className="flex items-center gap-2">
                <span
                  className="inline-block size-3 rounded-full"
                  style={{ backgroundColor: roadblock.color }}
                />
                <DialogTitle>{project.name}</DialogTitle>
                {project.mandatory && (
                  <Badge variant="destructive">Obligatoire</Badge>
                )}
              </div>
              {project.subtitle && (
                <DialogDescription>{project.subtitle}</DialogDescription>
              )}
            </DialogHeader>

            <div className="grid gap-3 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Roadblock</span>
                <span className="font-medium text-foreground">
                  {roadblock.name}
                </span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Dates</span>
                <span className="font-medium text-foreground">
                  {project.startDate && project.endDate
                    ? `${formatShort(parseISO(project.startDate))} → ${formatShort(parseISO(project.endDate))}`
                    : "Non planifié"}
                </span>
              </div>
              {typeof project.people === "number" && (
                <div className="flex justify-between text-muted-foreground">
                  <span>Personnes</span>
                  <span className="font-medium text-foreground">
                    {project.people}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-muted-foreground">
                <span>Crédits max.</span>
                <span className="font-medium text-foreground">
                  {project.credits}
                </span>
              </div>

              <div className="mt-1 flex items-center justify-between gap-3 border-t pt-3">
                <Label htmlFor="earned-credits">Crédits obtenus (réel)</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="earned-credits"
                    type="number"
                    min={0}
                    max={project.credits}
                    step={1}
                    value={earned}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      onChangeCredits(project.id, Number.isFinite(v) ? v : 0);
                    }}
                    className="w-20"
                  />
                  <span className="text-muted-foreground">
                    / {project.credits}
                  </span>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="flex-1"
                  onClick={() => onChangeCredits(project.id, 0)}
                >
                  Pas commencé
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="flex-1"
                  onClick={() => onChangeCredits(project.id, project.credits)}
                >
                  Résolu ({project.credits})
                </Button>
              </div>

              <div className="mt-1 flex items-center justify-between gap-3 border-t pt-3">
                <Label
                  htmlFor={hasCredits ? "planned-credits" : "planned-flag"}
                  className="flex items-center gap-1.5"
                >
                  <Flag className="size-3.5" />
                  {hasCredits
                    ? "Crédits prévus (objectif)"
                    : "Mettre en prévision"}
                </Label>
                {hasCredits ? (
                  <div className="flex items-center gap-2">
                    <Input
                      id="planned-credits"
                      type="number"
                      min={0}
                      max={project.credits}
                      step={1}
                      value={planned}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        onChangeForecast(
                          project.id,
                          Number.isFinite(v) ? v : 0,
                        );
                      }}
                      className="w-20"
                    />
                    <span className="text-muted-foreground">
                      / {project.credits}
                    </span>
                  </div>
                ) : (
                  <Switch
                    id="planned-flag"
                    checked={planFlag}
                    onCheckedChange={(checked) =>
                      onChangeForecast(project.id, checked ? 1 : 0)
                    }
                  />
                )}
              </div>
              {hasCredits && (
                <div className="flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="flex-1"
                    onClick={() => onChangeForecast(project.id, 0)}
                  >
                    Je compte le rater
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="flex-1"
                    onClick={() =>
                      onChangeForecast(project.id, project.credits)
                    }
                  >
                    Je compte réussir ({project.credits})
                  </Button>
                </div>
              )}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
