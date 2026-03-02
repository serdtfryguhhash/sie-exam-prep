"use client";

import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Clock, CheckCircle2, ChevronRight } from "lucide-react";
import { useLessonProgress } from "./ProgressTracker";

interface LessonItem {
  title: string;
  slug: string;
  readingTime: number;
}

interface ChapterLessonListProps {
  chapterNum: number;
  lessons: LessonItem[];
  color: string;
}

export function ChapterLessonList({
  chapterNum,
  lessons,
  color,
}: ChapterLessonListProps) {
  const { mounted, isLessonComplete } = useLessonProgress();

  return (
    <div className="space-y-2">
      {lessons.map((lesson, index) => {
        const completed = mounted && isLessonComplete(chapterNum, lesson.slug);
        return (
          <Link
            key={lesson.slug}
            href={`/chapter/${chapterNum}/${lesson.slug}`}
          >
            <Card
              className={`group border-border/50 transition-all duration-200 hover:shadow-md hover:shadow-black/20 hover:-translate-y-px cursor-pointer ${
                completed ? "bg-card/60" : "bg-card hover:bg-card/80"
              }`}
            >
              <div className="flex items-center gap-4 p-4">
                {/* Index/check */}
                <div className="shrink-0">
                  {completed ? (
                    <CheckCircle2
                      className="w-6 h-6"
                      style={{ color }}
                    />
                  ) : (
                    <div
                      className="w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-medium"
                      style={{ borderColor: `${color}40`, color: `${color}90` }}
                    >
                      {index + 1}
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <h3
                    className={`font-medium transition-colors ${
                      completed
                        ? "text-muted-foreground"
                        : "text-foreground group-hover:text-white"
                    }`}
                  >
                    {lesson.title}
                  </h3>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      {lesson.readingTime} min read
                    </span>
                    {completed && (
                      <span className="text-xs font-medium" style={{ color }}>
                        Completed
                      </span>
                    )}
                  </div>
                </div>

                {/* Arrow */}
                <ChevronRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
              </div>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}
