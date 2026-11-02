"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

const PROGRESS_KEY = "tek3:progress";
const FORECAST_KEY = "tek3:forecast";

/** Crédits (obtenus ou prévus) par projet, indexés par id de projet. Absent = 0. */
export type Progress = Record<string, number>;

const listeners = new Map<string, Set<() => void>>();

/** Appelé quand les crédits (obtenus ou prévus) changent localement : sert à la synchro Drive. */
const creditListeners = new Set<() => void>();
export function onCreditsChange(listener: () => void): () => void {
  creditListeners.add(listener);
  return () => creditListeners.delete(listener);
}

function subscribe(key: string) {
  return (onStoreChange: () => void) => {
    let set = listeners.get(key);
    if (!set) {
      set = new Set();
      listeners.set(key, set);
    }
    set.add(onStoreChange);
    return () => set!.delete(onStoreChange);
  };
}

function emit(key: string) {
  listeners.get(key)?.forEach((l) => l());
}

function readRaw(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function getServerSnapshot(): string | null {
  return null;
}

function writeRaw(key: string, value: string | null, fromSync = false) {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    // stockage indisponible (navigation privée, quota...) : on ignore silencieusement
  }
  emit(key);
  if (!fromSync && (key === PROGRESS_KEY || key === FORECAST_KEY)) creditListeners.forEach((l) => l());
}

function readRecord(key: string): Progress {
  try {
    const parsed = JSON.parse(readRaw(key) ?? "{}") as unknown;
    return parsed && typeof parsed === "object" ? (parsed as Progress) : {};
  } catch {
    return {};
  }
}

/** Crédits obtenus et prévus, pour les envoyer sur le Drive. */
export function readCredits(): { progress: Progress; forecast: Progress } {
  return { progress: readRecord(PROGRESS_KEY), forecast: readRecord(FORECAST_KEY) };
}

/** Remplace les crédits par ceux du Drive (sans les renvoyer). */
export function replaceCredits(credits: { progress?: Progress; forecast?: Progress }) {
  writeRaw(PROGRESS_KEY, JSON.stringify(credits.progress ?? {}), true);
  writeRaw(FORECAST_KEY, JSON.stringify(credits.forecast ?? {}), true);
}

/** Petit magasin générique {projectId: crédits}, partagé par "obtenus" et "prévus". */
function useCreditRecord(key: string) {
  const subscribeKey = useMemo(() => subscribe(key), [key]);
  const raw = useSyncExternalStore(
    subscribeKey,
    () => readRaw(key),
    getServerSnapshot,
  );

  const record = useMemo<Progress>(() => {
    if (!raw) return {};
    try {
      const parsed = JSON.parse(raw) as unknown;
      if (parsed && typeof parsed === "object") return parsed as Progress;
      return {};
    } catch {
      return {};
    }
  }, [raw]);

  const setProjectValue = useCallback(
    (projectId: string, credits: number) => {
      writeRaw(key, JSON.stringify({ ...record, [projectId]: credits }));
    },
    [key, record],
  );

  const reset = useCallback(() => writeRaw(key, null), [key]);

  return { record, setProjectValue, reset };
}

/** Crédits réellement obtenus par l'utilisateur, par projet. */
export function useProgress() {
  const { record, setProjectValue, reset } = useCreditRecord(PROGRESS_KEY);
  return {
    progress: record,
    setProjectCredits: setProjectValue,
    resetProgress: reset,
  };
}

/** Crédits prévus (objectif que l'utilisateur compte atteindre) par projet. */
export function useForecast() {
  const { record, setProjectValue, reset } = useCreditRecord(FORECAST_KEY);
  return {
    forecast: record,
    setForecastCredits: setProjectValue,
    resetForecast: reset,
  };
}

/** Préférence booléenne persistée (ex: masquer les semaines passées). */
export function useBooleanPreference(key: string, defaultValue: boolean) {
  const subscribeKey = useMemo(() => subscribe(key), [key]);
  const raw = useSyncExternalStore(
    subscribeKey,
    () => readRaw(key),
    getServerSnapshot,
  );
  const value = raw === null ? defaultValue : raw === "1";
  const setValue = useCallback(
    (v: boolean) => writeRaw(key, v ? "1" : "0"),
    [key],
  );
  return [value, setValue] as const;
}
