"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getAllChapters, CHAPTER_COLORS } from "@/lib/content";
import { generateQuiz, type QuizQuestion } from "@/lib/quiz-engine";
import { useQuizResults } from "@/components/ProgressTracker";
import {
  Brain,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Trophy,
  ChevronRight,
  BookOpen,
  Target,
} from "lucide-react";

type QuizState = "select" | "playing" | "review";

function QuizContent() {
  const searchParams = useSearchParams();
  const initialChapter = searchParams.get("chapter");

  const [state, setState] = useState<QuizState>("select");
  const [selectedChapter, setSelectedChapter] = useState<number | "all">(
    initialChapter !== null ? Number(initialChapter) : "all"
  );
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [showAnswer, setShowAnswer] = useState(false);
  const { mounted, saveQuizResult, getBestScore } = useQuizResults();

  const chapters = getAllChapters();

  // Auto-start if chapter param present
  useEffect(() => {
    if (initialChapter !== null && state === "select") {
      const chNum = Number(initialChapter);
      if (!isNaN(chNum)) {
        startQuiz(chNum);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialChapter]);

  const startQuiz = useCallback(
    (chapter: number | "all") => {
      setSelectedChapter(chapter);
      const q = generateQuiz(chapter, 10);
      setQuestions(q);
      setCurrentIndex(0);
      setAnswers(new Array(q.length).fill(null));
      setShowAnswer(false);
      setState("playing");
    },
    []
  );

  const handleAnswer = useCallback(
    (optionIndex: number) => {
      if (showAnswer) return;
      const newAnswers = [...answers];
      newAnswers[currentIndex] = optionIndex;
      setAnswers(newAnswers);
      setShowAnswer(true);
    },
    [showAnswer, answers, currentIndex]
  );

  const handleNext = useCallback(() => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setShowAnswer(false);
    } else {
      // Quiz complete
      const score = answers.filter(
        (a, i) => a === questions[i].correctIndex
      ).length;
      const percentage = Math.round((score / questions.length) * 100);
      saveQuizResult({
        date: new Date().toISOString(),
        chapterNum: selectedChapter,
        score,
        total: questions.length,
        percentage,
      });
      setState("review");
    }
  }, [
    currentIndex,
    questions,
    answers,
    selectedChapter,
    saveQuizResult,
  ]);

  // Selection screen
  if (state === "select") {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-sm font-medium mb-4">
            <Brain className="w-4 h-4" />
            Quiz Mode
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Test Your Knowledge
          </h1>
          <p className="text-muted-foreground">
            Choose a chapter to quiz on, or test across all chapters
          </p>
        </div>

        {/* All Chapters option */}
        <button
          onClick={() => startQuiz("all")}
          className="w-full mb-4"
        >
          <Card className="border-border/50 bg-card hover:bg-card/80 transition-all hover:shadow-lg hover:shadow-black/20 cursor-pointer p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center shadow-lg">
                  <Target className="w-6 h-6 text-white" />
                </div>
                <div className="text-left">
                  <h3 className="font-semibold text-foreground text-lg">
                    All Chapters
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Mixed questions from every chapter
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {mounted && getBestScore("all") !== null && (
                  <Badge variant="secondary" className="text-xs">
                    Best: {getBestScore("all")}%
                  </Badge>
                )}
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </div>
            </div>
          </Card>
        </button>

        {/* Individual chapters */}
        <div className="grid gap-2">
          {chapters
            .filter((ch) => ch.lessons.length > 1)
            .map((ch) => {
              const color = CHAPTER_COLORS[ch.num] || "#3B82F6";
              const best = mounted ? getBestScore(ch.num) : null;
              return (
                <button
                  key={ch.num}
                  onClick={() => startQuiz(ch.num)}
                  className="w-full text-left"
                >
                  <Card className="border-border/50 bg-card hover:bg-card/80 transition-all hover:shadow-md hover:shadow-black/20 cursor-pointer">
                    <div className="flex items-center gap-3 p-4">
                      <div
                        className="w-9 h-9 rounded-lg flex items-center justify-center text-sm font-bold text-white shrink-0"
                        style={{ backgroundColor: color }}
                      >
                        {ch.num}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-foreground truncate">
                          {ch.name}
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          {ch.lessons.length} lessons
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {best !== null && (
                          <Badge
                            variant="secondary"
                            className={`text-xs ${
                              best >= 70
                                ? "bg-emerald-500/10 text-emerald-400"
                                : "bg-amber-500/10 text-amber-400"
                            }`}
                          >
                            Best: {best}%
                          </Badge>
                        )}
                        <ChevronRight className="w-4 h-4 text-muted-foreground" />
                      </div>
                    </div>
                  </Card>
                </button>
              );
            })}
        </div>
      </div>
    );
  }

  // Playing screen
  if (state === "playing" && questions.length > 0) {
    const q = questions[currentIndex];
    const userAnswer = answers[currentIndex];
    const isCorrect = userAnswer === q.correctIndex;

    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
            <span>
              Question {currentIndex + 1} of {questions.length}
            </span>
            <span>
              {answers.filter((a, i) => i < currentIndex && a === questions[i].correctIndex).length}{" "}
              correct
            </span>
          </div>
          <div className="h-2 bg-secondary rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-500"
              style={{
                width: `${((currentIndex + (showAnswer ? 1 : 0)) / questions.length) * 100}%`,
              }}
            />
          </div>
        </div>

        {/* Chapter badge */}
        <Badge variant="secondary" className="mb-4 text-xs">
          Ch. {q.chapterNum}: {q.chapterName}
        </Badge>

        {/* Question */}
        <h2 className="text-xl font-semibold text-foreground mb-6 leading-relaxed">
          {q.question}
        </h2>

        {/* Options */}
        <div className="space-y-3 mb-8">
          {q.options.map((option, oi) => {
            let optionStyle = "border-border/50 bg-card hover:bg-card/80";
            if (showAnswer) {
              if (oi === q.correctIndex) {
                optionStyle =
                  "border-emerald-500/50 bg-emerald-500/10";
              } else if (oi === userAnswer && !isCorrect) {
                optionStyle =
                  "border-red-500/50 bg-red-500/10";
              } else {
                optionStyle = "border-border/30 bg-card/50 opacity-60";
              }
            }

            return (
              <button
                key={oi}
                onClick={() => handleAnswer(oi)}
                disabled={showAnswer}
                className={`w-full text-left p-4 rounded-xl border transition-all ${optionStyle} ${
                  !showAnswer ? "cursor-pointer" : "cursor-default"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-7 h-7 rounded-full border-2 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                      showAnswer && oi === q.correctIndex
                        ? "border-emerald-500 text-emerald-400"
                        : showAnswer && oi === userAnswer && !isCorrect
                        ? "border-red-500 text-red-400"
                        : "border-border text-muted-foreground"
                    }`}
                  >
                    {showAnswer && oi === q.correctIndex ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : showAnswer && oi === userAnswer && !isCorrect ? (
                      <XCircle className="w-5 h-5" />
                    ) : (
                      String.fromCharCode(65 + oi)
                    )}
                  </div>
                  <span
                    className={`text-sm leading-relaxed ${
                      showAnswer && oi === q.correctIndex
                        ? "text-emerald-300 font-medium"
                        : showAnswer && oi === userAnswer && !isCorrect
                        ? "text-red-300"
                        : "text-foreground/85"
                    }`}
                  >
                    {option}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Explanation */}
        {showAnswer && (
          <div
            className={`p-4 rounded-xl border mb-6 ${
              isCorrect
                ? "border-emerald-500/30 bg-emerald-500/5"
                : "border-amber-500/30 bg-amber-500/5"
            }`}
          >
            <p
              className={`text-sm font-medium mb-1 ${
                isCorrect ? "text-emerald-400" : "text-amber-400"
              }`}
            >
              {isCorrect ? "Correct!" : "Incorrect"}
            </p>
            <p className="text-sm text-foreground/80">{q.explanation}</p>
          </div>
        )}

        {/* Next button */}
        {showAnswer && (
          <div className="flex justify-end">
            <Button onClick={handleNext} className="bg-blue-500 hover:bg-blue-600 text-white">
              {currentIndex < questions.length - 1 ? (
                <>
                  Next Question
                  <ChevronRight className="w-4 h-4 ml-1" />
                </>
              ) : (
                <>
                  See Results
                  <Trophy className="w-4 h-4 ml-1" />
                </>
              )}
            </Button>
          </div>
        )}
      </div>
    );
  }

  // Review screen
  if (state === "review") {
    const score = answers.filter(
      (a, i) => a === questions[i].correctIndex
    ).length;
    const percentage = Math.round((score / questions.length) * 100);
    const passed = percentage >= 70;

    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Results header */}
        <div className="text-center mb-10">
          <div
            className={`w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center ${
              passed ? "bg-emerald-500/10" : "bg-amber-500/10"
            }`}
          >
            <Trophy
              className={`w-10 h-10 ${
                passed ? "text-emerald-400" : "text-amber-400"
              }`}
            />
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2">
            {passed ? "Great Job!" : "Keep Studying!"}
          </h1>
          <p className="text-muted-foreground">
            {passed
              ? "You passed! Keep up the momentum."
              : "Review the material and try again."}
          </p>

          {/* Score */}
          <div className="mt-6 inline-flex items-center gap-6">
            <div className="text-center">
              <div
                className={`text-4xl font-bold ${
                  passed ? "text-emerald-400" : "text-amber-400"
                }`}
              >
                {percentage}%
              </div>
              <div className="text-sm text-muted-foreground">Score</div>
            </div>
            <div className="w-px h-12 bg-border/50" />
            <div className="text-center">
              <div className="text-4xl font-bold text-foreground">
                {score}/{questions.length}
              </div>
              <div className="text-sm text-muted-foreground">Correct</div>
            </div>
          </div>
        </div>

        {/* Question review */}
        <div className="space-y-3 mb-8">
          <h2 className="text-lg font-semibold text-foreground mb-4">
            Review Answers
          </h2>
          {questions.map((q, qi) => {
            const userAnswer = answers[qi];
            const isCorrect = userAnswer === q.correctIndex;
            return (
              <Card
                key={qi}
                className={`border-border/50 p-4 ${
                  isCorrect ? "bg-emerald-500/5" : "bg-red-500/5"
                }`}
              >
                <div className="flex items-start gap-3">
                  {isCorrect ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground mb-1">
                      {q.question}
                    </p>
                    {!isCorrect && (
                      <p className="text-xs text-red-400 mb-1">
                        Your answer: {q.options[userAnswer!]}
                      </p>
                    )}
                    <p className="text-xs text-emerald-400">
                      Correct: {q.options[q.correctIndex]}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {q.explanation}
                    </p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-3 justify-center">
          <Button
            onClick={() => startQuiz(selectedChapter)}
            className="bg-blue-500 hover:bg-blue-600 text-white"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Try Again
          </Button>
          <Button
            onClick={() => setState("select")}
            variant="outline"
          >
            <BookOpen className="w-4 h-4 mr-2" />
            Choose Another
          </Button>
          <Link href="/">
            <Button variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Study
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return null;
}

export default function QuizPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-4xl mx-auto px-4 py-8 text-center text-muted-foreground">
          Loading quiz...
        </div>
      }
    >
      <QuizContent />
    </Suspense>
  );
}
