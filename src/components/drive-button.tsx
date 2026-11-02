"use client";

import { useEffect } from "react";
import { Cloud, CloudAlert, CloudCheck, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { connectDrive, startDriveSync, useDriveSync } from "@/lib/drive-sync";

/** État de la synchro Drive des crédits (lue par le Vivi Dashboard). Caché en stockage local. */
export function DriveButton() {
  const sync = useDriveSync();
  useEffect(() => startDriveSync(), []);
  if (sync.status === "unconfigured" || sync.status === "local") return null;
  const Icon = sync.status === "synced" ? CloudCheck : sync.status === "error" ? CloudAlert : sync.status === "syncing" ? LoaderCircle : Cloud;
  const label =
    sync.status === "synced" ? "Synchronisé avec Drive" : sync.status === "error" ? (sync.error ?? "Erreur Drive") : sync.status === "syncing" ? "Synchronisation…" : "Connecter Google Drive";
  return (
    <Button variant="ghost" size="sm" onClick={() => void connectDrive()} title={label} aria-label={label}>
      <Icon className={sync.status === "syncing" ? "size-4 animate-spin" : sync.status === "error" ? "size-4 text-destructive" : "size-4"} />
      <span className="hidden sm:inline">Drive</span>
    </Button>
  );
}
