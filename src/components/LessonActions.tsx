"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  CheckCircle2,
  Circle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useLessonProgress } from "./ProgressTracker";

interface LessonActionsProps {
  chapterNum: number;
  slug: string;
  color: string;
  prev: { chapterNum: number; slug: string; title: string } | null;
  next: { chapterNum: number; slug: string; title: string } | null;
}

export function LessonActions({
  chapterNum,
  slug,
  color,
  prev,
  next,
}: LessonActionsProps) {
  const { mounted, isLessonComplete, markLessonComplete, markLessonIncomplete } =
    useLessonProgress();

  const completed = mounted && isLessonComplete(chapterNum, slug);

  const handleToggle = () => {
    if (completed) {
      markLessonIncomplete(chapterNum, slug);
    } else {
      markLessonComplete(chapterNum, slug);
    }
  };

  return (
    <div className="mt-12 space-y-6">
      {/* Mark as Complete */}
      <div className="flex justify-center">
        <Button
          onClick={handleToggle}
          size="lg"
          className={`rounded-xl px-8 py-6 text-base font-semibold transition-all ${
            completed
              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/20"
              : "text-white shadow-lg hover:opacity-90"
          }`}
          style={
            !completed
              ? {
                  backgroundColor: color,
                  boxShadow: `0 4px 14px ${color}33`,
                }
              : undefined
          }
          variant={completed ? "outline" : "default"}
        >
          {completed ? (
            <>
              <CheckCircle2 className="w-5 h-5 mr-2" />
              Completed
            </>
          ) : (
            <>
              <Circle className="w-5 h-5 mr-2" />
              Mark as Complete
            </>
          )}
        </Button>
      </div>

      {/* Navigation */}
      <div className="flex items-stretch gap-3 pt-6 border-t border-border/30">
        {prev ? (
          <Link
            href={`/chapter/${prev.chapterNum}/${prev.slug}`}
            className="flex-1 group"
          >
            <div className="h-full flex items-center gap-3 p-4 rounded-xl border border-border/50 bg-card/50 hover:bg-card transition-colors">
              <ChevronLeft className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors shrink-0" />
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">Previous</p>
                <p className="text-sm font-medium text-foreground truncate group-hover:text-white transition-colors">
                  {prev.title}
                </p>
              </div>
            </div>
          </Link>
        ) : (
          <div className="flex-1" />
        )}

        {next ? (
          <Link
            href={`/chapter/${next.chapterNum}/${next.slug}`}
            className="flex-1 group"
          >
            <div className="h-full flex items-center justify-end gap-3 p-4 rounded-xl border border-border/50 bg-card/50 hover:bg-card transition-colors text-right">
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">Next</p>
                <p className="text-sm font-medium text-foreground truncate group-hover:text-white transition-colors">
                  {next.title}
                </p>
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors shrink-0" />
            </div>
          </Link>
        ) : (
          <div className="flex-1" />
        )}
      </div>
    </div>
  );
}
