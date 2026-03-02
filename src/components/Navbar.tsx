"use client";

import Link from "next/link";
import { BookOpen, Brain, BarChart3, GraduationCap } from "lucide-react";
import { useLessonProgress } from "./ProgressTracker";
import { getTotalStats } from "@/lib/content";
import { usePathname } from "next/navigation";

export function Navbar() {
  const { mounted, getOverallProgress } = useLessonProgress();
  const stats = getTotalStats();
  const overall = getOverallProgress(stats.totalLessons);
  const pathname = usePathname();

  const links = [
    { href: "/", label: "Home", icon: BookOpen },
    { href: "/quiz", label: "Quiz", icon: Brain },
    { href: "/progress", label: "Progress", icon: BarChart3 },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:shadow-blue-500/40 transition-shadow">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight hidden sm:block">
              SIE Exam Prep
            </span>
          </Link>

          {/* Nav links */}
          <div className="flex items-center gap-1">
            {links.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-blue-500/10 text-blue-400"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:block">{link.label}</span>
                </Link>
              );
            })}

            {/* Progress indicator */}
            {mounted && overall.completed > 0 && (
              <div className="ml-3 pl-3 border-l border-border/50 flex items-center gap-2">
                <div className="w-24 h-2 bg-secondary rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-500 to-blue-400 rounded-full transition-all duration-500"
                    style={{ width: `${overall.percentage}%` }}
                  />
                </div>
                <span className="text-xs text-muted-foreground font-medium">
                  {overall.percentage}%
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
