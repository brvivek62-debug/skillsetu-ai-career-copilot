"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Briefcase,
  CheckSquare,
  Compass,
  FolderGit2,
  IdCard,
  LayoutDashboard,
  Map,
  MessageSquare,
  RotateCcw,
  Target,
} from "lucide-react";
import { useHasHydrated, useSkillSetu } from "@/lib/store";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";
import { JourneyStepper } from "@/components/layout/JourneyStepper";

const APP_NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/careers", label: "Careers", icon: Compass },
  { href: "/assess", label: "Assess", icon: CheckSquare },
  { href: "/gaps", label: "Skills", icon: Target },
  { href: "/roadmap", label: "Roadmap", icon: Map },
  { href: "/projects", label: "Projects", icon: FolderGit2 },
  { href: "/match", label: "Match", icon: Briefcase },
  { href: "/interview", label: "Interview", icon: MessageSquare },
  { href: "/passport", label: "Passport", icon: IdCard },
];

function getInitials(name?: string): string {
  if (!name) return "ST";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function Navbar({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();

  const hydrated = useHasHydrated();
  const profile = useSkillSetu((s) => s.profile);
  const selectedRole = useSkillSetu((s) => s.selectedRole);
  const isDemo = useSkillSetu((s) => s.isDemo);
  const resetAll = useSkillSetu((s) => s.resetAll);

  const isLanding = pathname === "/";
  const isOnboarding = pathname === "/onboarding";

  const handleReset = () => {
    resetAll();
    toast("Progress cleared.", "info");
    router.push("/");
  };

  // Landing page: clean white header + white full-width canvas
  if (isLanding) {
    return (
      <div className="min-h-screen flex flex-col bg-[var(--bg)]">
        <header className="border-b border-[var(--border)] bg-[var(--bg)]">
          <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:px-8 lg:px-[100px]">
            <Link href="/" className="text-[18px] font-semibold tracking-tight text-[var(--ink)]">
              SkillSetu
            </Link>
            <div className="flex items-center gap-4">
              {hydrated && profile ? (
                <Link
                  href="/dashboard"
                  className="text-[14px] font-medium text-[var(--secondary)] hover:underline"
                >
                  Open dashboard →
                </Link>
              ) : (
                <Link
                  href="/onboarding"
                  className="text-[14px] font-medium text-[var(--ink)] hover:text-[var(--secondary)] transition-colors"
                >
                  Start plan
                </Link>
              )}
            </div>
          </div>
        </header>
        <main className="flex-1">{children}</main>
      </div>
    );
  }

  // Onboarding: minimal top bar on subtle-bg
  if (isOnboarding) {
    return (
      <div className="min-h-screen flex flex-col bg-[var(--subtle-bg)]">
        <header className="border-b border-[var(--border)] bg-[var(--surface)]">
          <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-8">
            <Link href="/" className="text-[18px] font-semibold tracking-tight text-[var(--ink)]">
              SkillSetu
            </Link>
            <Link
              href="/"
              className="text-[14px] font-medium text-[var(--muted)] hover:text-[var(--ink)] transition-colors"
            >
              Back to home
            </Link>
          </div>
        </header>
        <main className="flex-1 px-4 sm:px-8 py-8">{children}</main>
      </div>
    );
  }

  // App shell: 240px left sidebar on desktop, bottom tab bar on mobile, subtle-bg content
  const displayName = hydrated && profile ? profile.name : "Student";
  const displayRole =
    hydrated && (selectedRole || profile?.goal)
      ? selectedRole ?? profile?.goal
      : "No role selected";

  return (
    <div className="min-h-screen flex bg-[var(--subtle-bg)]">
      {/* Desktop 240px Left Sidebar */}
      <aside className="hidden md:flex md:w-[240px] md:shrink-0 md:flex-col md:sticky md:top-0 md:h-screen bg-[var(--surface)] border-r border-[var(--border)]">
        <div className="flex h-16 items-center justify-between px-5 border-b border-[var(--border)]">
          <Link href="/" className="text-[18px] font-semibold tracking-tight text-[var(--ink)]">
            SkillSetu
          </Link>
          {hydrated && isDemo && <Badge variant="accent">Demo</Badge>}
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="App navigation">
          {APP_NAV.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[14px] font-medium transition-colors duration-200 ${
                  active
                    ? "bg-[var(--primary-soft)] text-[var(--ink)]"
                    : "text-[var(--muted)] hover:bg-[var(--subtle-bg)] hover:text-[var(--ink)]"
                }`}
              >
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 ${
                    active ? "text-[var(--ink)]" : "text-[var(--muted)]"
                  }`}
                  strokeWidth={1.75}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom user profile + reset */}
        <div className="border-t border-[var(--border)] p-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--primary-soft)] text-[13px] font-semibold text-[var(--ink)] border border-[#BEEBFB]">
              {getInitials(hydrated && profile ? profile.name : undefined)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[14px] font-medium text-[var(--ink)]">{displayName}</p>
              <p className="truncate text-[12px] text-[var(--muted)]">{displayRole}</p>
            </div>
          </div>

          {hydrated && profile && (
            <button
              type="button"
              onClick={handleReset}
              className="flex w-full items-center justify-center gap-1.5 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[13px] font-medium text-[var(--muted)] hover:bg-[var(--subtle-bg)] hover:text-[var(--ink)] transition-colors cursor-pointer"
            >
              <RotateCcw className="h-[15px] w-[15px]" strokeWidth={1.75} />
              Reset progress
            </button>
          )}
        </div>
      </aside>

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile top header */}
        <header className="md:hidden flex h-14 items-center justify-between border-b border-[var(--border)] bg-[var(--surface)] px-4">
          <Link href="/" className="text-[17px] font-semibold tracking-tight text-[var(--ink)]">
            SkillSetu
          </Link>
          <div className="flex items-center gap-2">
            {hydrated && isDemo && <Badge variant="accent">Demo</Badge>}
            {hydrated && profile && (
              <button
                type="button"
                onClick={handleReset}
                aria-label="Reset progress"
                className="rounded-[10px] border border-[var(--border)] p-1.5 text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                <RotateCcw className="h-[16px] w-[16px]" strokeWidth={1.75} />
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8 pb-24 md:pb-8 max-w-6xl w-full mx-auto">
          <JourneyStepper />
          {children}
        </main>
      </div>

      {/* Mobile bottom tab bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[var(--border)] bg-[var(--surface)] px-2 py-1.5 flex items-center gap-1 overflow-x-auto"
      >
        {APP_NAV.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`shrink-0 flex flex-col items-center gap-0.5 rounded-[10px] px-2.5 py-1.5 text-[11px] font-medium ${
                active
                  ? "bg-[var(--primary-soft)] text-[var(--ink)]"
                  : "text-[var(--muted)]"
              }`}
            >
              <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
