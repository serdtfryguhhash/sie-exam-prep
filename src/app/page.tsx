import { getAllChapters, getTotalStats } from "@/lib/content";
import { ChapterCard } from "@/components/ChapterCard";
import { SearchBar } from "@/components/SearchBar";
import {
  BookOpen,
  GraduationCap,
  Clock,
  Target,
  Brain,
  Shield,
} from "lucide-react";

export default function HomePage() {
  const chapters = getAllChapters();
  const stats = getTotalStats();

  const examSections = [
    {
      name: "Capital Markets",
      pct: "16%",
      questions: 12,
      icon: Target,
      color: "#3B82F6",
    },
    {
      name: "Products & Risks",
      pct: "44%",
      questions: 33,
      icon: Brain,
      color: "#10B981",
    },
    {
      name: "Trading & Accounts",
      pct: "31%",
      questions: 23,
      icon: BookOpen,
      color: "#8B5CF6",
    },
    {
      name: "Regulatory Framework",
      pct: "9%",
      questions: 7,
      icon: Shield,
      color: "#F59E0B",
    },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-blue-500/5 via-transparent to-transparent" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-blue-500/10 rounded-full blur-3xl -translate-y-1/2" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
          {/* Title */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm font-medium mb-6">
              <GraduationCap className="w-4 h-4" />
              Securities Industry Essentials
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-4">
              <span className="bg-gradient-to-r from-blue-400 via-blue-300 to-cyan-400 bg-clip-text text-transparent">
                SIE Exam Prep
              </span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Master the securities industry with {stats.totalLessons} comprehensive
              lessons across {stats.totalChapters} chapters. Everything you need to
              pass the SIE exam.
            </p>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl mx-auto mb-10">
            <div className="bg-card/60 backdrop-blur border border-border/50 rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-foreground">{stats.totalLessons}</div>
              <div className="text-sm text-muted-foreground">Lessons</div>
            </div>
            <div className="bg-card/60 backdrop-blur border border-border/50 rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-foreground">{stats.totalChapters}</div>
              <div className="text-sm text-muted-foreground">Chapters</div>
            </div>
            <div className="bg-card/60 backdrop-blur border border-border/50 rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-foreground">75</div>
              <div className="text-sm text-muted-foreground">Exam Questions</div>
            </div>
            <div className="bg-card/60 backdrop-blur border border-border/50 rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-foreground">70%</div>
              <div className="text-sm text-muted-foreground">To Pass</div>
            </div>
          </div>

          {/* Search Bar */}
          <div className="mb-12">
            <SearchBar />
          </div>

          {/* Exam Breakdown */}
          <div className="max-w-4xl mx-auto mb-12">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider text-center mb-4">
              Exam Content Breakdown
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {examSections.map((section) => {
                const Icon = section.icon;
                return (
                  <div
                    key={section.name}
                    className="bg-card/40 backdrop-blur border border-border/30 rounded-xl p-4"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: `${section.color}15` }}
                      >
                        <Icon className="w-4 h-4" style={{ color: section.color }} />
                      </div>
                      <span
                        className="text-xl font-bold"
                        style={{ color: section.color }}
                      >
                        {section.pct}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-tight">
                      {section.name}
                    </p>
                    <p className="text-xs text-muted-foreground/60 mt-0.5">
                      ~{section.questions} questions
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Exam Info Banner */}
          <div className="max-w-3xl mx-auto mb-12 bg-card/40 backdrop-blur border border-border/30 rounded-xl p-5">
            <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-400" />
                <span>1 hour 45 minutes</span>
              </div>
              <div className="w-px h-4 bg-border/50 hidden sm:block" />
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-emerald-400" />
                <span>70% passing (53/75 correct)</span>
              </div>
              <div className="w-px h-4 bg-border/50 hidden sm:block" />
              <div className="flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-purple-400" />
                <span>Anyone 18+ eligible</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Chapters Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-foreground">Study Chapters</h2>
          <span className="text-sm text-muted-foreground">
            {stats.totalChapters} chapters
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {chapters.map((chapter) => (
            <ChapterCard
              key={chapter.num}
              num={chapter.num}
              name={chapter.name}
              lessonCount={chapter.lessons.length}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
