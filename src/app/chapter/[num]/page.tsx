import { notFound } from "next/navigation";
import Link from "next/link";
import {
  getAllChapters,
  getChapter,
  getReadingTime,
  CHAPTER_COLORS,
} from "@/lib/content";
import { ChapterLessonList } from "@/components/ChapterLessonList";
import { ArrowLeft, BookOpen, Clock, Brain } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ChapterPageProps {
  params: { num: string };
}

export function generateStaticParams() {
  const chapters = getAllChapters();
  return chapters.map((ch) => ({ num: String(ch.num) }));
}

export function generateMetadata({ params }: ChapterPageProps) {
  const chapter = getChapter(Number(params.num));
  if (!chapter) return { title: "Chapter Not Found" };
  return {
    title: `Ch. ${chapter.num}: ${chapter.name} | SIE Exam Prep`,
    description: `Study ${chapter.lessons.length} lessons on ${chapter.name} for the SIE exam.`,
  };
}

export default function ChapterPage({ params }: ChapterPageProps) {
  const chapter = getChapter(Number(params.num));
  if (!chapter) notFound();

  const color = CHAPTER_COLORS[chapter.num] || "#3B82F6";
  const totalReadingTime = chapter.lessons.reduce(
    (sum, l) => sum + getReadingTime(l.content),
    0
  );

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-5"
          style={{
            background: `linear-gradient(135deg, ${color} 0%, transparent 50%)`,
          }}
        />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-10">
          {/* Back navigation */}
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            All Chapters
          </Link>

          <div className="flex items-start gap-4 mb-6">
            {/* Chapter number circle */}
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-bold text-white shadow-lg shrink-0"
              style={{
                backgroundColor: color,
                boxShadow: `0 8px 24px ${color}33`,
              }}
            >
              {chapter.num}
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-1">
                Chapter {chapter.num}
              </p>
              <h1 className="text-3xl font-bold text-foreground">
                {chapter.name}
              </h1>
            </div>
          </div>

          {/* Stats row */}
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <BookOpen className="w-4 h-4" style={{ color }} />
              <span>
                {chapter.lessons.length}{" "}
                {chapter.lessons.length === 1 ? "lesson" : "lessons"}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-4 h-4" style={{ color }} />
              <span>~{totalReadingTime} min read</span>
            </div>
            <Link
              href={`/quiz?chapter=${chapter.num}`}
              className="flex items-center gap-1.5 hover:text-foreground transition-colors"
            >
              <Brain className="w-4 h-4" style={{ color }} />
              <span>Take Quiz</span>
            </Link>
          </div>

          {/* Study All button */}
          {chapter.lessons.length > 0 && (
            <div className="mt-6">
              <Link href={`/chapter/${chapter.num}/${chapter.lessons[0].slug}`}>
                <Button
                  className="text-white shadow-lg"
                  style={{
                    backgroundColor: color,
                    boxShadow: `0 4px 14px ${color}33`,
                  }}
                >
                  <BookOpen className="w-4 h-4 mr-2" />
                  Start Studying
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Lesson List */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <ChapterLessonList
          chapterNum={chapter.num}
          lessons={chapter.lessons.map((l) => ({
            title: l.title,
            slug: l.slug,
            readingTime: getReadingTime(l.content),
          }))}
          color={color}
        />
      </div>
    </div>
  );
}
