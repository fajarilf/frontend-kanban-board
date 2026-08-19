"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { segment: "board", label: "Board" },
  { segment: "backlog", label: "Backlog" },
  { segment: "sprints", label: "Sprints" },
  { segment: "dashboard", label: "Dashboard" },
];

export function ProjectTabs({ projectId }: { projectId: string }) {
  const pathname = usePathname();

  return (
    <nav className="flex gap-6 border-b border-hairline px-6">
      {TABS.map((tab) => {
        const href = `/projects/${projectId}/${tab.segment}`;
        const active = pathname?.startsWith(href);
        return (
          <Link
            key={tab.segment}
            href={href}
            className={`text-sm py-3 border-b-2 -mb-px transition-colors ${
              active ? "border-ink-black text-ink" : "border-transparent text-muted hover:text-ink"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
