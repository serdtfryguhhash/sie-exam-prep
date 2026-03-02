import rawData from "@/data/sie-exam-data.json";

export interface Lesson {
  title: string;
  slug: string;
  content: string;
}

export interface Chapter {
  num: number;
  name: string;
  lessons: Lesson[];
}

const data = rawData as unknown as Chapter[];

export const CHAPTER_COLORS: Record<number, string> = {
  0: "#64748B",  // slate for intro
  1: "#3B82F6",  // blue
  2: "#10B981",  // green
  3: "#8B5CF6",  // purple
  4: "#F59E0B",  // amber
  5: "#EF4444",  // red
  6: "#06B6D4",  // cyan
  7: "#EC4899",  // pink
  8: "#84CC16",  // lime
  9: "#F97316",  // orange
  10: "#6366F1", // indigo
  11: "#14B8A6", // teal
  12: "#A855F7", // violet
  13: "#22C55E", // emerald
  14: "#E11D48", // rose
  15: "#0EA5E9", // sky
  16: "#64748B", // slate for wrap-up
};

export function getAllChapters(): Chapter[] {
  return data;
}

export function getChapter(num: number): Chapter | undefined {
  return data.find((ch) => ch.num === num);
}

export function getLesson(
  chapterNum: number,
  slug: string
): { chapter: Chapter; lesson: Lesson; lessonIndex: number } | undefined {
  const chapter = getChapter(chapterNum);
  if (!chapter) return undefined;
  const lessonIndex = chapter.lessons.findIndex((l) => l.slug === slug);
  if (lessonIndex === -1) return undefined;
  return { chapter, lesson: chapter.lessons[lessonIndex], lessonIndex };
}

export function searchLessons(
  query: string
): { chapter: Chapter; lesson: Lesson; snippet: string }[] {
  if (!query || query.trim().length < 2) return [];
  const q = query.toLowerCase().trim();
  const results: { chapter: Chapter; lesson: Lesson; snippet: string }[] = [];

  for (const chapter of data) {
    for (const lesson of chapter.lessons) {
      const titleMatch = lesson.title.toLowerCase().includes(q);
      const contentLower = lesson.content.toLowerCase();
      const contentIndex = contentLower.indexOf(q);

      if (titleMatch || contentIndex !== -1) {
        let snippet = "";
        if (contentIndex !== -1) {
          const start = Math.max(0, contentIndex - 60);
          const end = Math.min(lesson.content.length, contentIndex + q.length + 60);
          snippet =
            (start > 0 ? "..." : "") +
            lesson.content.slice(start, end) +
            (end < lesson.content.length ? "..." : "");
        } else {
          snippet = lesson.content.slice(0, 120) + "...";
        }
        results.push({ chapter, lesson, snippet });
      }
    }
  }

  return results.slice(0, 20);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function getTotalStats(): {
  totalLessons: number;
  totalChapters: number;
} {
  const totalLessons = data.reduce((sum, ch) => sum + ch.lessons.length, 0);
  return { totalLessons, totalChapters: data.length };
}

export function getReadingTime(content: string): number {
  const words = content.split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 200));
}

export function getAdjacentLessons(
  chapterNum: number,
  slug: string
): {
  prev: { chapterNum: number; slug: string; title: string } | null;
  next: { chapterNum: number; slug: string; title: string } | null;
} {
  // Build a flat list of all lessons with chapter info
  const allLessons: { chapterNum: number; slug: string; title: string }[] = [];
  for (const chapter of data) {
    for (const lesson of chapter.lessons) {
      allLessons.push({
        chapterNum: chapter.num,
        slug: lesson.slug,
        title: lesson.title,
      });
    }
  }

  const currentIndex = allLessons.findIndex(
    (l) => l.chapterNum === chapterNum && l.slug === slug
  );

  return {
    prev: currentIndex > 0 ? allLessons[currentIndex - 1] : null,
    next:
      currentIndex < allLessons.length - 1
        ? allLessons[currentIndex + 1]
        : null,
  };
}
