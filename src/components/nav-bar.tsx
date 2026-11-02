"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Settings } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { DriveButton } from "@/components/drive-button";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function NavBar({ title }: { title: string }) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 flex items-center justify-between gap-3 border-b bg-background/95 px-4 py-3 backdrop-blur supports-[backdrop-filter]:bg-background/75 sm:px-6">
      <Link href="/" className="min-w-0 truncate font-semibold tracking-tight">
        {title}
      </Link>
      <nav className="flex items-center gap-2">
        <DriveButton />
        <Button
          render={<Link href="/reglages" />}
          nativeButton={false}
          variant={pathname === "/reglages" ? "secondary" : "ghost"}
          size="sm"
        >
          <Settings
            className={cn(
              "size-4",
              pathname === "/reglages" && "text-foreground",
            )}
          />
          <span className="hidden sm:inline">Réglages</span>
        </Button>
        <ThemeToggle />
      </nav>
    </header>
  );
}
