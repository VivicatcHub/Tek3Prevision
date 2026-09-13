"use client";

import { useProgress, useForecast } from "@/lib/storage";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";
import { RotateCcw } from "lucide-react";

export function ResetPanel() {
  const { resetProgress } = useProgress();
  const { resetForecast } = useForecast();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Progression</CardTitle>
        <CardDescription>
          Les crédits réellement obtenus et les crédits prévus que tu as saisis
          pour chaque projet. Le planning lui-même (roadblocks, projets, dates,
          crédits) n&apos;est pas modifiable depuis le site : c&apos;est un
          fichier versionné dans le repo.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            resetProgress();
            toast("Crédits obtenus réinitialisés");
          }}
        >
          <RotateCcw className="size-4" />
          Effacer mes crédits obtenus
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            resetForecast();
            toast("Prévision réinitialisée");
          }}
        >
          <RotateCcw className="size-4" />
          Effacer ma prévision
        </Button>
      </CardContent>
    </Card>
  );
}
