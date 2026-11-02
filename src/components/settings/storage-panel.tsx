"use client";

import { Cloud, HardDrive } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { setStorageMode, useDriveSync } from "@/lib/drive-sync";

export function StoragePanel() {
  const sync = useDriveSync();
  const onDrive = sync.status !== "local" && sync.status !== "unconfigured";

  const status =
    sync.status === "unconfigured"
      ? "Google Drive n'est pas configuré sur ce site (NEXT_PUBLIC_GOOGLE_CLIENT_ID manquant) : seul le stockage local est disponible."
      : sync.status === "local"
        ? "Les crédits restent dans ce navigateur uniquement."
        : sync.status === "synced"
          ? "Les crédits sont enregistrés dans « Tek3Prevision data.json » sur ton Google Drive."
          : sync.status === "syncing"
            ? "Synchronisation avec Google Drive…"
            : sync.status === "error"
              ? `Erreur Drive : ${sync.error ?? "inconnue"}`
              : "Google Drive choisi mais pas connecté : clique sur « Google Drive » pour te reconnecter.";

  return (
    <Card>
      <CardHeader>
        <CardTitle>Stockage</CardTitle>
        <CardDescription>
          Où sont gardés tes crédits obtenus et prévus. Avec Google Drive, ils
          te suivent d&apos;un appareil à l&apos;autre (le plus récent gagne).
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          <Button
            variant={onDrive ? "outline" : "default"}
            size="sm"
            onClick={() => void setStorageMode("local")}
            disabled={sync.status === "unconfigured"}
          >
            <HardDrive className="size-4" />
            Ce navigateur
          </Button>
          <Button
            variant={onDrive ? "default" : "outline"}
            size="sm"
            onClick={() => void setStorageMode("drive")}
            disabled={
              sync.status === "unconfigured" || sync.status === "syncing"
            }
          >
            <Cloud className="size-4" />
            Google Drive
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">{status}</p>
      </CardContent>
    </Card>
  );
}
