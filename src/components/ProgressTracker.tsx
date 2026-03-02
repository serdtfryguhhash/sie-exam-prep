"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "sie-exam-progress";
const QUIZ_STORAGE_KEY = "sie-exam-quiz-results";

interface ProgressData {
  completedLessons: string[]; // format: "chapterNum-slug"
  lastVisited?: string;
  startedAt?: string;
}

interface QuizResultData {
  date: string;
  chapterNum: number | string;
  score: number;
  total: number;
  percentage: number;
}

function getProgressData(): ProgressData {
  if (typeof window === "undefined") return { completedLessons: [] };
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch {
    // ignore
  }
  return { completedLessons: [], startedAt: new Date().toISOString() };
}

function saveProgressData(data: ProgressData) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function useLessonProgress() {
  const [progress, setProgress] = useState<ProgressData>({
    completedLessons: [],
  });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setProgress(getProgressData());
    setMounted(true);
  }, []);

  const markLessonComplete = useCallback(
    (chapterNum: number, slug: string) => {
      const key = `${chapterNum}-${slug}`;
      setProgress((prev) => {
        if (prev.completedLessons.includes(key)) return prev;
        const updated = {
          ...prev,
          completedLessons: [...prev.completedLessons, key],
        };
        saveProgressData(updated);
        return updated;
      });
    },
    []
  );

  const markLessonIncomplete = useCallback(
    (chapterNum: number, slug: string) => {
      const key = `${chapterNum}-${slug}`;
      setProgress((prev) => {
        const updated = {
          ...prev,
          completedLessons: prev.completedLessons.filter((k) => k !== key),
        };
        saveProgressData(updated);
        return updated;
      });
    },
    []
  );

  const isLessonComplete = useCallback(
    (chapterNum: number, slug: string) => {
      const key = `${chapterNum}-${slug}`;
      return progress.completedLessons.includes(key);
    },
    [progress.completedLessons]
  );

  const getChapterProgress = useCallback(
    (chapterNum: number, totalLessons: number) => {
      const completed = progress.completedLessons.filter((k) =>
        k.startsWith(`${chapterNum}-`)
      ).length;
      return {
        completed,
        total: totalLessons,
        percentage: totalLessons > 0 ? Math.round((completed / totalLessons) * 100) : 0,
      };
    },
    [progress.completedLessons]
  );

  const getOverallProgress = useCallback(
    (totalLessons: number) => {
      const completed = progress.completedLessons.length;
      return {
        completed,
        total: totalLessons,
        percentage: totalLessons > 0 ? Math.round((completed / totalLessons) * 100) : 0,
      };
    },
    [progress.completedLessons]
  );

  return {
    mounted,
    progress,
    markLessonComplete,
    markLessonIncomplete,
    isLessonComplete,
    getChapterProgress,
    getOverallProgress,
  };
}

export function useQuizResults() {
  const [results, setResults] = useState<QuizResultData[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(QUIZ_STORAGE_KEY);
      if (stored) setResults(JSON.parse(stored));
    } catch {
      // ignore
    }
    setMounted(true);
  }, []);

  const saveQuizResult = useCallback(
    (result: QuizResultData) => {
      const updated = [...results, result];
      setResults(updated);
      localStorage.setItem(QUIZ_STORAGE_KEY, JSON.stringify(updated));
    },
    [results]
  );

  const getBestScore = useCallback(
    (chapterNum: number | "all") => {
      const chapterResults = results.filter(
        (r) => String(r.chapterNum) === String(chapterNum)
      );
      if (chapterResults.length === 0) return null;
      return Math.max(...chapterResults.map((r) => r.percentage));
    },
    [results]
  );

  return { mounted, results, saveQuizResult, getBestScore };
}
