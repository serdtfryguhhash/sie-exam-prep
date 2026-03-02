"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getAllChapters, CHAPTER_COLORS, getTotalStats } from "@/lib/content";
import { useLessonProgress, useQuizResults } from "@/components/ProgressTracker";
import {
  BarChart3,
  BookOpen,
  Brain,
  Trophy,
  CheckCircle2,
  Target,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function ProgressPage() {
  const { mounted, getChapterProgress, getOverallProgress } = useLessonProgress();
  const { mounted: quizMounted, results: quizResults, getBestScore } = useQuizResults();

  const chapters = getAllChapters();
  const stats = getTotalStats();
  const overall = mounted
    ? getOverallProgress(stats.totalLessons)
    : { completed: 0, total: stats.totalLessons, percentage: 0 };

  const totalQuizzesTaken = quizMounted ? quizResults.length : 0;
  const avgQuizScore =
    quizMounted && quizResults.length > 0
      ? Math.round(
          quizResults.reduce((sum, r) => sum + r.percentage, 0) /
            quizResults.length
        )
      : 0;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium mb-4">
          <BarChart3 className="w-4 h-4" />
          Your Progress
        </div>
        <h1 className="text-3xl font-bold text-foreground mb-2">
          Study Dashboard
        </h1>
        <p className="text-muted-foreground">
          Track your SIE exam preparation progress
        </p>
      </div>

      {/* Overview stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        <Card className="border-border/50 bg-card p-4 text-center">
          <BookOpen className="w-5 h-5 text-blue-400 mx-auto mb-2" />
          <div className="text-2xl font-bold text-foreground">
            {mounted ? overall.completed : "--"}
          </div>
          <div className="text-xs text-muted-foreground">Lessons Done</div>
        </Card>
        <Card className="border-border/50 bg-card p-4 text-center">
          <Target className="w-5 h-5 text-emerald-400 mx-auto mb-2" />
          <div className="text-2xl font-bold text-foreground">
            {mounted ? `${overall.percentage}%` : "--"}
          </div>
          <div className="text-xs text-muted-foreground">Complete</div>
        </Card>
        <Card className="border-border/50 bg-card p-4 text-center">
          <Brain className="w-5 h-5 text-purple-400 mx-auto mb-2" />
          <div className="text-2xl font-bold text-foreground">
            {quizMounted ? totalQuizzesTaken : "--"}
          </div>
          <div className="text-xs text-muted-foreground">Quizzes Taken</div>
        </Card>
        <Card className="border-border/50 bg-card p-4 text-center">
          <Trophy className="w-5 h-5 text-amber-400 mx-auto mb-2" />
          <div className="text-2xl font-bold text-foreground">
            {quizMounted && totalQuizzesTaken > 0 ? `${avgQuizScore}%` : "--"}
          </div>
          <div className="text-xs text-muted-foreground">Avg Quiz Score</div>
        </Card>
      </div>

      {/* Overall progress bar */}
      <Card className="border-border/50 bg-card p-6 mb-8">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-foreground">Overall Progress</h2>
          <span className="text-sm text-muted-foreground">
            {mounted ? `${overall.completed} / ${overall.total} lessons` : "Loading..."}
          </span>
        </div>
        <div className="h-4 bg-secondary rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-emerald-500 rounded-full transition-all duration-700"
            style={{ width: mounted ? `${overall.percentage}%` : "0%" }}
          />
        </div>
        {mounted && overall.percentage >= 70 && (
          <p className="text-sm text-emerald-400 mt-2 flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4" />
            You&apos;re on track to pass! Keep going.
          </p>
        )}
      </Card>

      {/* Chapter breakdown */}
      <h2 className="text-lg font-semibold text-foreground mb-4">
        Chapter Breakdown
      </h2>
      <div className="space-y-2 mb-10">
        {chapters.map((ch) => {
          const color = CHAPTER_COLORS[ch.num] || "#3B82F6";
          const progress = mounted
            ? getChapterProgress(ch.num, ch.lessons.length)
            : { completed: 0, total: ch.lessons.length, percentage: 0 };
          const best = quizMounted ? getBestScore(ch.num) : null;
          const isComplete = progress.percentage === 100;

          return (
            <Link key={ch.num} href={`/chapter/${ch.num}`}>
              <Card className="border-border/50 bg-card hover:bg-card/80 transition-all cursor-pointer">
                <div className="p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold text-white shrink-0"
                      style={{ backgroundColor: color }}
                    >
                      {ch.num}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium text-foreground text-sm truncate">
                          {ch.name}
                        </h3>
                        {isComplete && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        )}
                      </div>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="text-xs text-muted-foreground">
                          {progress.completed}/{progress.total} lessons
                        </span>
                        {best !== null && (
                          <Badge
                            variant="secondary"
                            className={`text-xs py-0 ${
                              best >= 70
                                ? "bg-emerald-500/10 text-emerald-400"
                                : "bg-amber-500/10 text-amber-400"
                            }`}
                          >
                            Quiz: {best}%
                          </Badge>
                        )}
                      </div>
                    </div>
                    <span className="text-sm font-medium text-muted-foreground">
                      {progress.percentage}%
                    </span>
                  </div>
                  <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${progress.percentage}%`,
                        backgroundColor: color,
                      }}
                    />
                  </div>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Quiz history */}
      {quizMounted && quizResults.length > 0 && (
        <>
          <h2 className="text-lg font-semibold text-foreground mb-4">
            Recent Quiz Results
          </h2>
          <div className="space-y-2 mb-8">
            {quizResults
              .slice(-10)
              .reverse()
              .map((result, i) => {
                const passed = result.percentage >= 70;
                const chapterLabel =
                  String(result.chapterNum) === "all"
                    ? "All Chapters"
                    : `Ch. ${result.chapterNum}: ${
                        chapters.find(
                          (c) => c.num === Number(result.chapterNum)
                        )?.name || ""
                      }`;
                return (
                  <Card key={i} className="border-border/50 bg-card p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          {chapterLabel}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(result.date).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-lg font-bold ${
                            passed ? "text-emerald-400" : "text-amber-400"
                          }`}
                        >
                          {result.percentage}%
                        </span>
                        <span className="text-xs text-muted-foreground">
                          ({result.score}/{result.total})
                        </span>
                      </div>
                    </div>
                  </Card>
                );
              })}
          </div>
        </>
      )}

      {/* Action buttons */}
      <div className="flex flex-wrap gap-3 justify-center">
        <Link href="/quiz">
          <Button className="bg-blue-500 hover:bg-blue-600 text-white">
            <Brain className="w-4 h-4 mr-2" />
            Take a Quiz
          </Button>
        </Link>
        <Link href="/">
          <Button variant="outline">
            <BookOpen className="w-4 h-4 mr-2" />
            Continue Studying
          </Button>
        </Link>
      </div>
    </div>
  );
}
