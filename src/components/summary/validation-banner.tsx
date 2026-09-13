"use client";

import type { OverallStatus } from "@/lib/credits";
import { CheckCircle2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface ValidationBannerProps {
  status: OverallStatus;
  /** "real" = ce que tu as réellement obtenu. "forecast" = si ta prévision se réalise. */
  mode?: "real" | "forecast";
}

export function ValidationBanner({
  status,
  mode = "real",
}: ValidationBannerProps) {
  const items = [
    {
      label: `${status.totalEarned} / ${status.totalMin} crédits`,
      ok: status.totalReached,
    },
    {
      label: "Tous les roadblocks",
      ok: status.allRoadblocksValidated,
    },
    {
      label: "Tous les obligatoires (M)",
      ok: status.allMandatoryMet,
    },
  ];

  const title =
    mode === "forecast"
      ? status.yearValidated
        ? "Si ta prévision se réalise : année validée"
        : "Si ta prévision se réalise : année non validée"
      : status.yearValidated
        ? "Année validée"
        : "Année non validée (pour l'instant)";

  const subtitle =
    mode === "forecast"
      ? status.yearValidated
        ? "En réalisant tout ce que tu as prévu, toutes les conditions sont réunies."
        : "Même en réalisant tout ce que tu as prévu, il manque au moins une condition."
      : status.yearValidated
        ? "Toutes les conditions sont réunies."
        : "Il manque au moins une condition ci-dessous.";

  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between",
        status.yearValidated
          ? "border-emerald-500/40 bg-emerald-500/10"
          : "border-amber-500/40 bg-amber-500/10",
      )}
    >
      <div className="flex items-center gap-2">
        {status.yearValidated ? (
          <CheckCircle2 className="size-6 shrink-0 text-emerald-600 dark:text-emerald-400" />
        ) : (
          <XCircle className="size-6 shrink-0 text-amber-600 dark:text-amber-400" />
        )}
        <div>
          <p className="font-semibold">{title}</p>
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {items.map((item) => (
          <div key={item.label} className="flex items-center gap-1.5">
            {item.ok ? (
              <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <XCircle className="size-4 text-muted-foreground" />
            )}
            <span className={item.ok ? "" : "text-muted-foreground"}>
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
