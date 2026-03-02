"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import Link from "next/link";
import { Search, X, BookOpen } from "lucide-react";
import { Input } from "@/components/ui/input";
import { searchLessons, CHAPTER_COLORS } from "@/lib/content";

export function SearchBar() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<
    { chapter: { num: number; name: string }; lesson: { title: string; slug: string }; snippet: string }[]
  >([]);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSearch = useCallback((value: string) => {
    setQuery(value);
    if (value.trim().length >= 2) {
      const found = searchLessons(value);
      setResults(found);
      setIsOpen(true);
    } else {
      setResults([]);
      setIsOpen(false);
    }
  }, []);

  const handleClear = useCallback(() => {
    setQuery("");
    setResults([]);
    setIsOpen(false);
    inputRef.current?.focus();
  }, []);

  // Close on click outside
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div ref={containerRef} className="relative w-full max-w-2xl mx-auto">
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <Input
          ref={inputRef}
          type="text"
          placeholder="Search 150 lessons..."
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          onFocus={() => results.length > 0 && setIsOpen(true)}
          className="pl-12 pr-10 h-12 text-base bg-card border-border/50 rounded-xl focus-visible:ring-blue-500/50 focus-visible:border-blue-500/50"
        />
        {query && (
          <button
            onClick={handleClear}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Results dropdown */}
      {isOpen && results.length > 0 && (
        <div className="absolute top-full mt-2 left-0 right-0 bg-card border border-border/50 rounded-xl shadow-xl shadow-black/30 max-h-96 overflow-y-auto z-50">
          <div className="p-2">
            <p className="px-3 py-1.5 text-xs text-muted-foreground font-medium uppercase tracking-wider">
              {results.length} result{results.length !== 1 ? "s" : ""} found
            </p>
            {results.map((r, i) => {
              const color = CHAPTER_COLORS[r.chapter.num] || "#3B82F6";
              return (
                <Link
                  key={`${r.chapter.num}-${r.lesson.slug}-${i}`}
                  href={`/chapter/${r.chapter.num}/${r.lesson.slug}`}
                  onClick={() => setIsOpen(false)}
                  className="flex items-start gap-3 px-3 py-3 rounded-lg hover:bg-secondary/50 transition-colors group"
                >
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                    style={{ backgroundColor: `${color}20` }}
                  >
                    <BookOpen className="w-4 h-4" style={{ color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm text-foreground group-hover:text-white transition-colors truncate">
                      {r.lesson.title}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Ch. {r.chapter.num}: {r.chapter.name}
                    </p>
                    <p className="text-xs text-muted-foreground/70 mt-1 line-clamp-2">
                      {r.snippet}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {isOpen && query.trim().length >= 2 && results.length === 0 && (
        <div className="absolute top-full mt-2 left-0 right-0 bg-card border border-border/50 rounded-xl shadow-xl shadow-black/30 z-50">
          <div className="p-8 text-center">
            <Search className="w-8 h-8 text-muted-foreground/50 mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">
              No results found for &ldquo;{query}&rdquo;
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
