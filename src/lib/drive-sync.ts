"use client";

import { useSyncExternalStore } from "react";
import { onCreditsChange, readCredits, replaceCredits } from "@/lib/storage";

// Stockage des crédits : soit « local » (ce navigateur seulement), soit « drive ». En mode Drive, le
// localStorage sert de cache et un fichier JSON sur Google Drive fait foi (le plus récent gagne), même
// principe que ToDoCharts. Le Vivi Dashboard le lit avec le même client Google (drive.file).

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "";
const SCOPE = "https://www.googleapis.com/auth/drive.file";
const FILE_NAME = "Tek3Prevision data.json";
const TOKEN_KEY = "tek3:google-token";
const UPDATED_KEY = "tek3:updatedAt";
const FILE_ID_KEY = "tek3:drive-file";
const MODE_KEY = "tek3:storage-mode";
const PUSH_DELAY_MS = 2000;

export type StorageMode = "local" | "drive";

/** "local" : stockage navigateur choisi ; "off" : mode Drive mais pas (ou plus) connecté. */
export type SyncStatus = "unconfigured" | "local" | "off" | "syncing" | "synced" | "error";

interface SyncState {
  status: SyncStatus;
  lastSync: number | null;
  error: string | null;
}

let state: SyncState = { status: CLIENT_ID ? "local" : "unconfigured", lastSync: null, error: null };
const listeners = new Set<() => void>();

function setState(patch: Partial<SyncState>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

export function useDriveSync(): SyncState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
    () => state,
  );
}

export function getStorageMode(): StorageMode {
  try {
    return CLIENT_ID && localStorage.getItem(MODE_KEY) === "drive" ? "drive" : "local";
  } catch {
    return "local";
  }
}

/** Choix du stockage dans les réglages. Passer sur Drive ouvre la fenêtre Google. */
export async function setStorageMode(mode: StorageMode) {
  if (!CLIENT_ID) return;
  if (mode === "drive") {
    localStorage.setItem(MODE_KEY, "drive");
    setState({ status: "off", error: null });
    return connectDrive();
  }
  localStorage.setItem(MODE_KEY, "local");
  const token = savedToken();
  if (token) window.google?.accounts.oauth2.revoke(token, () => {});
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(FILE_ID_KEY);
  setState({ status: "local", error: null, lastSync: null });
}

// --- Jeton Google (Google Identity Services) ----------------------------------

interface TokenClient {
  requestAccessToken(overrides?: { prompt?: string }): void;
}

declare global {
  interface Window {
    google?: {
      accounts: {
        oauth2: {
          initTokenClient(config: {
            client_id: string;
            scope: string;
            callback: (r: { access_token?: string; expires_in?: number; error?: string }) => void;
          }): TokenClient;
          revoke(token: string, done: () => void): void;
        };
      };
    };
  }
}

let client: TokenClient | null = null;

function savedToken(): string | null {
  try {
    const t = JSON.parse(localStorage.getItem(TOKEN_KEY) ?? "null") as { value: string; expiresAt: number } | null;
    return t && t.expiresAt - Date.now() > 60_000 ? t.value : null;
  } catch {
    return null;
  }
}

function loadGis(): Promise<void> {
  if (window.google?.accounts) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Google indisponible"));
    document.head.appendChild(script);
  });
}

/** Clic sur « Drive » : demande l'accès (une fenêtre Google), puis synchronise. */
export async function connectDrive() {
  if (getStorageMode() !== "drive") return;
  await loadGis();
  client ??= window.google!.accounts.oauth2.initTokenClient({
    client_id: CLIENT_ID,
    scope: SCOPE,
    callback: (r) => {
      if (!r.access_token) return setState({ status: "error", error: r.error ?? "Accès refusé" });
      localStorage.setItem(TOKEN_KEY, JSON.stringify({ value: r.access_token, expiresAt: Date.now() + (r.expires_in ?? 3600) * 1000 }));
      void syncDrive();
    },
  });
  client.requestAccessToken({ prompt: "" });
}

// --- Drive ----------------------------------------------------------------------

interface Envelope {
  schemaVersion: number;
  updatedAt: string;
  data: ReturnType<typeof readCredits>;
}

async function drive(token: string, url: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);
  const r = await fetch(url, { ...init, headers });
  if (r.status === 401) {
    localStorage.removeItem(TOKEN_KEY);
    throw new Error("Session Google expirée : clique sur Drive");
  }
  if (!r.ok) throw new Error(`Drive ${r.status}`);
  return r;
}

async function findFile(token: string): Promise<string | null> {
  const cached = localStorage.getItem(FILE_ID_KEY);
  if (cached) return cached;
  const q = encodeURIComponent(`name = '${FILE_NAME}' and trashed = false`);
  const r = await drive(token, `https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id)&spaces=drive`);
  const id = ((await r.json()).files?.[0]?.id as string | undefined) ?? null;
  if (id) localStorage.setItem(FILE_ID_KEY, id);
  return id;
}

async function upload(token: string, fileId: string | null, body: Envelope): Promise<string> {
  const boundary = "tek3sync";
  const multipart = [
    `--${boundary}`,
    "Content-Type: application/json; charset=UTF-8",
    "",
    JSON.stringify(fileId ? {} : { name: FILE_NAME, mimeType: "application/json" }),
    `--${boundary}`,
    "Content-Type: application/json",
    "",
    JSON.stringify(body),
    `--${boundary}--`,
  ].join("\r\n");
  const url = fileId
    ? `https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=multipart&fields=id`
    : "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id";
  const r = await drive(token, url, {
    method: fileId ? "PATCH" : "POST",
    headers: { "Content-Type": `multipart/related; boundary=${boundary}` },
    body: multipart,
  });
  const id = (await r.json()).id as string;
  localStorage.setItem(FILE_ID_KEY, id);
  return id;
}

let running = false;

/** Le plus récent gagne : le Drive remplace le local, ou le local part sur le Drive. */
export async function syncDrive() {
  if (getStorageMode() !== "drive") return;
  const token = savedToken();
  if (!token || running) {
    if (!token) setState({ status: "off" });
    return;
  }
  running = true;
  setState({ status: "syncing", error: null });
  try {
    let fileId = await findFile(token);
    let remote: Envelope | null = null;
    if (fileId) {
      try {
        remote = (await (await drive(token, `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`)).json()) as Envelope;
      } catch {
        // Fichier supprimé entre-temps : on le recrée.
        localStorage.removeItem(FILE_ID_KEY);
        fileId = null;
      }
    }
    const local = localStorage.getItem(UPDATED_KEY) ?? "";
    if (remote && remote.updatedAt > local) {
      replaceCredits(remote.data);
      localStorage.setItem(UPDATED_KEY, remote.updatedAt);
    } else if (!remote || local > remote.updatedAt) {
      const updatedAt = local || new Date().toISOString();
      localStorage.setItem(UPDATED_KEY, updatedAt);
      await upload(token, fileId, { schemaVersion: 1, updatedAt, data: readCredits() });
    }
    setState({ status: "synced", lastSync: Date.now(), error: null });
  } catch (e) {
    setState({ status: savedToken() ? "error" : "off", error: (e as Error).message });
  } finally {
    running = false;
  }
}

let pushTimer: ReturnType<typeof setTimeout> | null = null;
let started = false;

/** À lancer une fois côté client : synchro au démarrage, au retour sur l'onglet et après chaque changement. */
export function startDriveSync(): () => void {
  if (started || !CLIENT_ID) return () => {};
  started = true;
  if (getStorageMode() === "drive") setState({ status: "off" });
  // Préchargé pour que la fenêtre Google s'ouvre directement au clic (sinon bloquée comme popup).
  void loadGis().catch(() => {});
  const stopChanges = onCreditsChange(() => {
    // Daté même en local : en passant sur Drive, le plus récent (local ou Drive) gagne.
    localStorage.setItem(UPDATED_KEY, new Date().toISOString());
    if (getStorageMode() !== "drive") return;
    if (pushTimer) clearTimeout(pushTimer);
    pushTimer = setTimeout(() => void syncDrive(), PUSH_DELAY_MS);
  });
  const onVisible = () => {
    if (document.visibilityState === "visible") void syncDrive();
  };
  document.addEventListener("visibilitychange", onVisible);
  void syncDrive();
  return () => {
    stopChanges();
    document.removeEventListener("visibilitychange", onVisible);
    started = false;
  };
}
