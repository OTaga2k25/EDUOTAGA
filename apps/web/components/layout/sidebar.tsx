'use client';

import Link from 'next/link';
import { ChristmasHat, ChristmasHolly, ChristmasLights, ChristmasSidebarArt, ChristmasSnowCap, useChristmasTheme } from '@/components/dashboard/christmas-theme';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { SearchResultItem } from '@eduotaga/types';
import { cn } from '@eduotaga/ui/web';
import { 
  Home, 
  FlaskConical, 
  BookOpen, 
  MonitorPlay, 
  Video, 
  LayoutDashboard, 
  FileText, 
  Bookmark, 
  Trophy, 
  HelpCircle, Search, X, ArrowUpRight, GraduationCap
} from 'lucide-react';


const MAIN_NAV_ITEMS = [
  { href: '/', label: 'Dashboard', icon: Home },
  { href: '/experiments', label: 'Experiments', icon: FlaskConical },
  // Ultralearn is its own full-screen app; it opens in a new tab so the lab session here stays open.
  { href: '/ultralearn/index.html', label: 'Ultralearn', icon: GraduationCap, newTab: true },
  { href: '/search', label: 'Search', icon: Search },
  // { href: '/simulations', label: 'Simulations', icon: MonitorPlay },
  { href: '/videos', label: 'Videos (coming soon)', icon: Video },
  { href: '/my-lab', label: 'My Lab', icon: LayoutDashboard },
  // { href: '/reports', label: 'Reports', icon: FileText },
  // { href: '/bookmarks', label: 'Bookmarks', icon: Bookmark },
  // { href: '/leaderboard', label: 'Leaderboard', icon: Trophy },
] as const;

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();
  const christmas = useChristmasTheme();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [settledQuery, setSettledQuery] = useState('');
  const term = query.trim();

  useEffect(() => {
    if (!term) { setResults([]); setLoading(false); setFailed(false); setSettledQuery(''); return; }
    const controller = new AbortController();
    setResults([]); setLoading(true); setFailed(false);
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch('/api/search?q=' + encodeURIComponent(term), { signal: controller.signal });
        if (!response.ok) throw new Error('Search failed');
        const payload = await response.json();
        if (!controller.signal.aborted) setResults((payload.data ?? []).filter((item: SearchResultItem) => item.type === 'experiment').slice(0, 6));
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      } finally {
        if (!controller.signal.aborted) { setLoading(false); setSettledQuery(term); }
      }
    }, 250);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [term]);

  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k' && (open || window.matchMedia('(min-width: 1024px)').matches)) {
        event.preventDefault(); inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, [open]);

  function submitSearch(event: FormEvent) {
    event.preventDefault();
    router.push(term ? '/search?q=' + encodeURIComponent(term) : '/search');
    onClose();
  }

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close menu"
          onClick={onClose}
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r-2 border-black dark:border-white bg-background transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className={`relative flex shrink-0 items-center gap-3 border-b-2 border-black dark:border-white px-5 ${christmas ? 'h-20 pt-4' : 'h-16'}`}>
          <ChristmasLights />
          <div className="relative shrink-0"><ChristmasHat />
          <img src="/logo-light.png" alt="edUOtaga Logo" width="150" height="48" className="block dark:hidden h-12 w-auto object-contain" />
          <img src="/logo-dark.png" alt="edUOtaga Logo" width="150" height="48" className="hidden dark:block h-12 w-auto object-contain" />
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-black uppercase leading-tight tracking-tight text-foreground">edUOtaga</span>
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Virtual Labs</span>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 py-6 font-semibold">
          <form role="search" onSubmit={submitSearch} className="mb-5">
            <label htmlFor="sidebar-lab-search" className="mb-2 block text-xs font-black uppercase tracking-wide text-muted-foreground">Quick search</label>
            <div className={`relative flex min-h-11 items-center gap-2 rounded-xl border-2 border-black px-2.5 dark:border-white/60 ${christmas ? 'shadow-[3px_3px_0px_0px_#b91c33]' : ''}`}>
              {christmas && <><ChristmasSnowCap /><ChristmasHolly className="-right-2 -top-3 h-5 w-7 rotate-12" /></>}
              <Search className={`h-4 w-4 shrink-0 ${christmas ? 'text-[#b91c33]' : ''}`} aria-hidden="true" />
              <input ref={inputRef} id="sidebar-lab-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => { if (e.key === 'Escape') setQuery(''); }} placeholder="Find a lab..." className="min-w-0 flex-1 bg-transparent py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-primary" />
              {query ? <button type="button" onClick={() => { setQuery(''); inputRef.current?.focus(); }} aria-label="Clear search" className="p-1"><X className="h-4 w-4" /></button> : <kbd className="hidden shrink-0 rounded border px-1 text-[10px] text-muted-foreground lg:block">Ctrl K</kbd>}
            </div>
            {term && <div className="mt-2 rounded-lg border border-border p-1.5">
              {(loading || settledQuery !== term) ? <p role="status" className="p-2 text-xs text-muted-foreground">Searching…</p> : failed ? <p role="status" className="p-2 text-xs text-muted-foreground">Search unavailable. Try again.</p> : results.length === 0 ? <p role="status" className="p-2 text-xs text-muted-foreground">No matching labs.</p> : results.map((item) => <Link key={item.id} href={item.url} onClick={() => { setQuery(''); onClose(); }} className="flex items-start gap-2 rounded-lg p-2 text-xs hover:bg-black/5 dark:hover:bg-white/10"><FlaskConical className="mt-0.5 h-4 w-4 shrink-0" /><span>{item.title}</span></Link>)}
              <button type="submit" className="flex min-h-10 w-full items-center justify-between rounded-lg px-2 text-xs font-bold text-primary">All search results <ArrowUpRight className="h-4 w-4" /></button>
            </div>}
          </form>
          <ul className="flex flex-col gap-2">
            {MAIN_NAV_ITEMS.map((item) => {
              const isActive = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  {'newTab' in item ? (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener"
                      onClick={onClose}
                      className="flex items-center gap-4 rounded-xl px-4 py-3 text-sm text-foreground transition-all hover:bg-black/5 dark:hover:bg-white/5"
                    >
                      <Icon className="h-5 w-5" />
                      {item.label}
                      <ArrowUpRight className="ml-auto h-4 w-4 opacity-60" aria-label="opens in a new tab" />
                    </a>
                  ) : (
                  <Link
                    href={item.href}
                    onClick={onClose}
                    className={cn(
                      'flex items-center gap-4 rounded-xl px-4 py-3 text-sm transition-all',
                      isActive
                        ? 'bg-primary text-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:border-white dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,1)]'
                        : 'text-foreground hover:bg-black/5 dark:hover:bg-white/5',
                    )}
                  >
                    <Icon className="h-5 w-5" />
                    {item.label}
                  </Link>
                  )}
                </li>
              );
            })}
          </ul>
          
          <div className="mt-5 border-t border-border pt-4">
            <p className="mb-2 px-2 text-xs font-black uppercase tracking-wide text-muted-foreground">Lab shortcuts</p>
            {['physics', 'chemistry', 'biology'].map((category) => <Link key={category} href={'/experiments?categoryId=' + category} onClick={onClose} className="flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm capitalize hover:bg-black/5 dark:hover:bg-white/10"><FlaskConical className="h-4 w-4" />{category}</Link>)}
          </div>
          <div className="mt-8 border-t-2 border-dashed border-black dark:border-white pt-6">
            <Link
              href="/help"
              onClick={onClose}
              className="flex items-center gap-4 rounded-xl px-4 py-3 text-sm text-foreground hover:bg-black/5 dark:hover:bg-white/5"
            >
              <HelpCircle className="h-5 w-5" />
              Help & Support
            </Link>
            <Link href="/about" onClick={onClose} className="flex items-center gap-4 rounded-xl px-4 py-3 text-sm hover:bg-black/5 dark:hover:bg-white/5"><FileText className="h-5 w-5" />About &amp; policies</Link>
          </div>
        </nav>

        <div className="p-4">
          {pathname === '/' && <ChristmasSidebarArt />}
          <div className="neo-card-no-hover bg-neo-purple dark:bg-neo-purple dark:text-black p-4 text-center">
            <h3 className="font-bold text-sm">Open Source</h3>
            <p className="mt-1 text-[11px] font-medium">
              Free to access. Built for learning.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
