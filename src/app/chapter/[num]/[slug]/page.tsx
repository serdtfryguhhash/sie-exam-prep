import { notFound } from "next/navigation";
import Link from "next/link";
import {
  getAllChapters,
  getLesson,
  getReadingTime,
  getAdjacentLessons,
  CHAPTER_COLORS,
} from "@/lib/content";
import { ContentRenderer } from "@/components/ContentRenderer";
import { LessonActions } from "@/components/LessonActions";
import { Clock, BookOpen } from "lucide-react";

interface LessonPageProps {
  params: { num: string; slug: string };
}

export function generateStaticParams() {
  const chapters = getAllChapters();
  const params: { num: string; slug: string }[] = [];
  for (const chapter of chapters) {
    for (const lesson of chapter.lessons) {
      params.push({ num: String(chapter.num), slug: lesson.slug });
    }
  }
  return params;
}

export function generateMetadata({ params }: LessonPageProps) {
  const result = getLesson(Number(params.num), params.slug);
  if (!result) return { title: "Lesson Not Found" };
  return {
    title: `${result.lesson.title} | Ch. ${result.chapter.num}: ${result.chapter.name} | SIE Exam Prep`,
    description: result.lesson.content.slice(0, 160),
  };
}

export default function LessonPage({ params }: LessonPageProps) {
  const chapterNum = Number(params.num);
  const result = getLesson(chapterNum, params.slug);
  if (!result) notFound();

  const { chapter, lesson, lessonIndex } = result;
  const color = CHAPTER_COLORS[chapter.num] || "#3B82F6";
  const readingTime = getReadingTime(lesson.content);
  const adjacent = getAdjacentLessons(chapterNum, params.slug);

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="border-b border-border/30 bg-card/30">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4 flex-wrap">
            <Link
              href="/"
              className="hover:text-foreground transition-colors"
            >
              Home
            </Link>
            <span>/</span>
            <Link
              href={`/chapter/${chapter.num}`}
              className="hover:text-foreground transition-colors"
              style={{ color: `${color}99` }}
            >
              Ch. {chapter.num}: {chapter.name}
            </Link>
            <span>/</span>
            <span className="text-foreground/70 truncate">{lesson.title}</span>
          </div>

          {/* Title */}
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-3">
            {lesson.title}
          </h1>

          {/* Meta */}
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              {readingTime} min read
            </span>
            <span className="flex items-center gap-1.5">
              <BookOpen className="w-4 h-4" />
              Lesson {lessonIndex + 1} of {chapter.lessons.length}
            </span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <ContentRenderer content={lesson.content} />

        {/* Actions and Navigation */}
        <LessonActions
          chapterNum={chapter.num}
          slug={lesson.slug}
          color={color}
          prev={adjacent.prev}
          next={adjacent.next}
        />
      </div>
    </div>
  );
}
