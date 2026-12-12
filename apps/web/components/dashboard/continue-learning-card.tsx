import Link from 'next/link';
import type { ExperimentSummary } from '@eduotaga/types';
import { ArrowRight, Bookmark, Play } from 'lucide-react';
import { cn } from '@eduotaga/ui/web';
import { categoryStyle, DIFFICULTY_STYLE } from '@/components/experiments/category-style';
import { ChristmasSnowCap, useChristmasTheme } from './christmas-theme';

export function ContinueLearningCard({
  experiment,
  resumed = false,
}: {
  experiment: ExperimentSummary;
  /** True when the student opened this lab before; false when it is only a suggestion. */
  resumed?: boolean;
}) {
  const festive = useChristmasTheme();
  const style = categoryStyle(experiment.categoryId);
  const Icon = style.icon;
  const difficulty = DIFFICULTY_STYLE[experiment.difficulty];
  const href = `/experiments/${experiment.slug}`;

  return (
    <div>
      <h2 className="hidden sm:block text-xl font-black text-foreground mb-3">Continue Learning</h2>
      <div className="neo-card-no-hover relative flex flex-row items-stretch gap-3 p-3 sm:gap-5 sm:p-4">
        {festive && <ChristmasSnowCap />}
        {/* Subject tile */}
        <Link href={href} tabIndex={-1} aria-hidden="true" className={cn('group relative flex w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 border-black dark:border-white sm:w-44', style.bg)}>
          <span className="absolute inset-0 opacity-30" style={{ backgroundImage: 'radial-gradient(rgba(0,0,0,.35) 1px, transparent 1.2px)', backgroundSize: '12px 12px' }} />
          <Icon className="relative h-10 w-10 text-black transition-transform duration-300 group-hover:scale-110 sm:h-16 sm:w-16" strokeWidth={2} />
          <span className="absolute bottom-2 right-2 hidden h-9 w-9 items-center justify-center rounded-full border-2 border-black bg-white text-black shadow-[2px_2px_0_0_#000] transition-transform group-hover:scale-110 sm:flex">
            <Play className="h-4 w-4 translate-x-px fill-current" />
          </span>
        </Link>

        <div className="flex min-w-0 flex-1 flex-col justify-between gap-2 py-0.5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-black uppercase tracking-wider text-muted-foreground">
                {resumed ? 'Pick up where you left off' : 'Suggested to start'}
              </p>
              <h3 className="mt-0.5 line-clamp-2 text-[15px] font-black leading-tight sm:text-lg">{experiment.title}</h3>
            </div>
            <button type="button" aria-label="Bookmark experiment" className="hidden shrink-0 hover:opacity-70 sm:block">
              <Bookmark className="h-6 w-6" />
            </button>
          </div>

          {experiment.summary && <p className="hidden line-clamp-2 text-sm font-medium text-muted-foreground sm:block">{experiment.summary}</p>}

          <div className="flex flex-wrap items-center gap-2">
            <span className={cn('rounded-full border-2 border-black px-2 py-0.5 text-[11px] font-black text-black', style.bg)}>{style.label}</span>
            {difficulty && (
              <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-black px-2 py-0.5 text-[11px] font-bold dark:border-white">
                <span aria-hidden="true" className={cn('h-2 w-2 rounded-full', difficulty.dot)} />
                {difficulty.label}
              </span>
            )}
            <Link href={href} className="neo-btn ml-auto hidden gap-2 whitespace-nowrap sm:inline-flex">
              {resumed ? 'Continue' : 'Start lab'} <ArrowRight className="h-4 w-4" strokeWidth={3} />
            </Link>
            <Link href={href} aria-label={`${resumed ? 'Continue' : 'Start'} ${experiment.title}`} className="ml-auto flex h-8 w-8 items-center justify-center rounded-full border-2 border-black dark:border-white sm:hidden">
              <ArrowRight className="h-4 w-4" strokeWidth={3} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
