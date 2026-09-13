"use client";

import * as React from "react";
import { appConfig } from "@/data/config";
import { useProgress, useForecast, useBooleanPreference } from "@/lib/storage";
import { computeOverallStatus } from "@/lib/credits";
import { NavBar } from "@/components/nav-bar";
import { GanttChart } from "@/components/gantt/gantt-chart";
import { ProjectDetailDialog } from "@/components/gantt/project-detail-dialog";
import { ValidationBanner } from "@/components/summary/validation-banner";
import { RoadblockProgress } from "@/components/summary/roadblock-progress";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import type { ProjectData, RoadblockData } from "@/types/config";

export default function Home() {
  const { progress, setProjectCredits } = useProgress();
  const { forecast, setForecastCredits } = useForecast();
  const [hidePast, setHidePast] = useBooleanPreference("tek3:hide-past", false);
  const [onlyPlanned, setOnlyPlanned] = useBooleanPreference(
    "tek3:only-planned",
    false,
  );
  const [selected, setSelected] = React.useState<{
    project: ProjectData;
    roadblock: RoadblockData;
  } | null>(null);

  const realStatus = React.useMemo(
    () => computeOverallStatus(appConfig, progress),
    [progress],
  );
  const forecastStatus = React.useMemo(
    () => computeOverallStatus(appConfig, forecast),
    [forecast],
  );

  return (
    <>
      <NavBar title={appConfig.title} />
      <main className="mx-auto flex w-full min-w-0 max-w-6xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
        <Tabs defaultValue="real">
          <TabsList>
            <TabsTrigger value="real">Réel</TabsTrigger>
            <TabsTrigger value="forecast">Prévision</TabsTrigger>
          </TabsList>
          <TabsContent value="real" className="flex flex-col gap-4">
            <ValidationBanner status={realStatus} mode="real" />
            <RoadblockProgress
              statuses={realStatus.roadblockStatuses}
              progress={progress}
              forecast={forecast}
              onSelectProject={(project, roadblock) =>
                setSelected({ project, roadblock })
              }
            />
          </TabsContent>
          <TabsContent value="forecast" className="flex flex-col gap-4">
            <ValidationBanner status={forecastStatus} mode="forecast" />
            <p className="text-sm text-muted-foreground">
              Définis ce que tu comptes obtenir sur chaque projet (clique dessus
              dans le planning) pour savoir si ta prévision suffit à valider
              l&apos;année.
            </p>
            <RoadblockProgress
              statuses={forecastStatus.roadblockStatuses}
              progress={forecast}
              forecast={forecast}
              onSelectProject={(project, roadblock) =>
                setSelected({ project, roadblock })
              }
            />
          </TabsContent>
        </Tabs>

        <section className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <h2 className="text-sm font-medium text-muted-foreground">
              Planning — clique sur un projet pour saisir tes crédits
            </h2>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <div className="flex items-center gap-2">
                <Switch
                  id="hide-past"
                  checked={hidePast}
                  onCheckedChange={setHidePast}
                />
                <Label
                  htmlFor="hide-past"
                  className="text-sm text-muted-foreground"
                >
                  Masquer les semaines passées
                </Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  id="only-planned"
                  checked={onlyPlanned}
                  onCheckedChange={setOnlyPlanned}
                />
                <Label
                  htmlFor="only-planned"
                  className="text-sm text-muted-foreground"
                >
                  N&apos;afficher que ma prévision
                </Label>
              </div>
            </div>
          </div>
          <GanttChart
            config={appConfig}
            progress={progress}
            forecast={forecast}
            hidePast={hidePast}
            onlyPlanned={onlyPlanned}
            onSelectProject={(project, roadblock) =>
              setSelected({ project, roadblock })
            }
          />
        </section>
      </main>

      <ProjectDetailDialog
        project={selected?.project ?? null}
        roadblock={selected?.roadblock ?? null}
        progress={progress}
        forecast={forecast}
        onOpenChange={(open) => !open && setSelected(null)}
        onChangeCredits={setProjectCredits}
        onChangeForecast={setForecastCredits}
      />
    </>
  );
}
