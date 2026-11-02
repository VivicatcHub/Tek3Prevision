"use client";

import { appConfig } from "@/data/config";
import { NavBar } from "@/components/nav-bar";
import { ResetPanel } from "@/components/settings/reset-panel";
import { StoragePanel } from "@/components/settings/storage-panel";

export default function ReglagesPage() {
  return (
    <>
      <NavBar title={appConfig.title} />
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
        <StoragePanel />
        <ResetPanel />
      </main>
    </>
  );
}
