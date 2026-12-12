'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState, useEffect, useRef, useId, type FormEvent } from 'react';
import Link from 'next/link';
import { Search, BookOpen, FlaskConical, Video } from 'lucide-react';
import { cn } from '@eduotaga/ui/web';
import type { SearchResultItem } from '@eduotaga/types';
import { ChristmasHolly, ChristmasSnowCap, useChristmasTheme } from '@/components/dashboard/christmas-theme';

export function SearchBar({ className, variant = 'header' }: { className?: string; variant?: 'header' | 'page' }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const routeQuery = searchParams.get('q') ?? '';
  const [value, setValue] = useState(routeQuery);
  const page = variant === 'page';
  const [suggestions, setSuggestions] = useState<SearchResultItem[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const containerRef = useRef<HTMLFormElement>(null);
  const searchInputId = useId();
  const christmas = useChristmasTheme();

  useEffect(() => {
    setValue(routeQuery);
    setShowSuggestions(false);
    setSuggestions([]);
  }, [routeQuery]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = value.trim();
    setSuggestions([]);
    if (!trimmed || !showSuggestions) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch('/api/search?q=' + encodeURIComponent(trimmed), { signal: controller.signal });
        if (res.ok) {
          const data = await res.json();
          if (!controller.signal.aborted) setSuggestions(Array.isArray(data.data) ? data.data.slice(0, 8) : []);
        }
      } catch {
        // Full search remains available if suggestions fail.
      }
    }, 250);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [value, showSuggestions]);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setShowSuggestions(false);
    const trimmed = value.trim();
    router.push(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search');
  }

  const getIcon = (type: string) => {
    if (type === 'experiment') return <FlaskConical className="h-4 w-4" />;
    if (type === 'subject') return <BookOpen className="h-4 w-4" />;
    if (type === 'video') return <Video className="h-4 w-4" />;
    return <Search className="h-4 w-4" />;
  };

  return (
    <form ref={containerRef} onSubmit={handleSubmit} action="/search" method="get" role="search" className={cn('relative w-full', className)}>
      <label htmlFor={searchInputId} className="sr-only">
        Search experiments, subjects, and videos
      </label>
      <div className={cn("relative flex items-center", page && "gap-2")}>
        {christmas && !page && <><ChristmasSnowCap /><ChristmasHolly className="-left-2.5 -top-3 h-5 w-7 -rotate-12" /></>}
        <Search className={cn('absolute left-4 h-5 w-5', christmas ? 'text-[#b91c33]' : 'text-muted-foreground')} strokeWidth={2.5} />
        <input
          id={searchInputId}
          type="search"
          name="q"
          maxLength={200}
          enterKeyHint="search"
          onKeyDown={(event) => { if (event.key === 'Escape') setShowSuggestions(false); }}
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            setShowSuggestions(true);
          }}
          onFocus={() => setShowSuggestions(true)}
          placeholder="Search experiments, topics..."
          className={cn(
            'appearance-none h-12 w-full rounded-xl border-2 border-black bg-white dark:border-white dark:bg-zinc-900 pl-11 pr-12 text-sm font-semibold text-foreground placeholder:text-muted-foreground focus:outline-none focus:-translate-y-0.5 focus:-translate-x-0.5 transition-all',
            page && 'min-w-0 flex-1 pr-3 text-base focus:translate-x-0 focus:translate-y-0',
            christmas && !page
              ? 'shadow-[3px_3px_0px_0px_#b91c33] focus:shadow-[5px_5px_0px_0px_#b91c33]'
              : 'shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,1)] focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:focus:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]',
          )}
        />
        <button
          type="submit"
          aria-label="Search"
          className={cn(
            page ? 'min-h-12 shrink-0 rounded-xl border-2 border-black bg-[#ffde59] px-3 font-bold text-black dark:border-white' : 'absolute right-1 flex h-10 w-10 items-center justify-center text-foreground hover:opacity-70',
          )}
        >
          {page ? 'Search' : <Search className="h-5 w-5" strokeWidth={2.5} />}
        </button>
      </div>

      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute top-full left-0 z-50 mt-2 w-full rounded-xl border-2 border-black bg-white dark:border-white dark:bg-zinc-900 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)] overflow-hidden">
          <ul className="max-h-80 overflow-y-auto p-2">
            {suggestions.map((item) => (
              <li key={`${item.type}-${item.id}`}>
                <Link
                  href={item.url}
                  onClick={() => setShowSuggestions(false)}
                  className="flex items-start gap-3 rounded-lg p-2 hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                >
                  <div className="mt-0.5 shrink-0 text-muted-foreground">
                    {getIcon(item.type)}
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="truncate text-sm font-bold text-foreground">
                      {item.title}
                    </span>
                    {item.subjectName && (
                      <span className="truncate text-xs font-medium text-muted-foreground">
                        {item.subjectName}
                      </span>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </form>
  );
}
