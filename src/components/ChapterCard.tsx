"use client";

import Link from "next/link";
import { BookOpen, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { CHAPTER_COLORS } from "@/lib/content";
import { useLessonProgress } from "./ProgressTracker";

interface ChapterCardProps {
  num: number;
  name: string;
  lessonCount: number;
}

export function ChapterCard({ num, name, lessonCount }: ChapterCardProps) {
  const { mounted, getChapterProgress } = useLessonProgress();
  const color = CHAPTER_COLORS[num] || "#3B82F6";
  const progress = getChapterProgress(num, lessonCount);

  return (
    <Link href={`/chapter/${num}`}>
      <Card className="group relative overflow-hidden border-border/50 bg-card hover:bg-card/80 transition-all duration-300 hover:shadow-lg hover:shadow-black/20 hover:-translate-y-0.5 cursor-pointer">
        {/* Color accent top bar */}
        <div
          className="absolute top-0 left-0 right-0 h-1 opacity-80 group-hover:opacity-100 transition-opacity"
          style={{ backgroundColor: color }}
        />

        <div className="p-5 pt-6">
          <div className="flex items-start justify-between mb-3">
            {/* Chapter number circle */}
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white shadow-lg shrink-0"
              style={{
                backgroundColor: color,
                boxShadow: `0 4px 14px ${color}33`,
              }}
            >
              {num}
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity mt-2" />
          </div>

          {/* Chapter name */}
          <h3 className="font-semibold text-foreground mb-2 leading-tight group-hover:text-white transition-colors">
            {name}
          </h3>

          {/* Lesson count */}
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground mb-4">
            <BookOpen className="w-3.5 h-3.5" />
            <span>
              {lessonCount} {lessonCount === 1 ? "lesson" : "lessons"}
            </span>
          </div>

          {/* Progress bar */}
          <div className="space-y-1.5">
            <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700 ease-out"
                style={{
                  width: mounted ? `${progress.percentage}%` : "0%",
                  backgroundColor: color,
                  opacity: 0.85,
                }}
              />
            </div>
            {mounted && progress.completed > 0 && (
              <p className="text-xs text-muted-foreground">
                {progress.completed}/{progress.total} completed
              </p>
            )}
          </div>
        </div>
      </Card>
    </Link>
  );
}
