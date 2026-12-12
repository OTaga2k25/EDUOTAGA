import Link from 'next/link';
import type { ExperimentSummary } from '@eduotaga/types';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import { cn } from '@eduotaga/ui/web';
import { categoryStyle, DIFFICULTY_STYLE } from './category-style';
import { SnowPile } from '@/components/dashboard/snow-pile';

export function ExperimentCard({ experiment }: { experiment: ExperimentSummary }) {
  const style = categoryStyle(experiment.categoryId);
  const Icon = style.icon;
  const difficulty = DIFFICULTY_STYLE[experiment.difficulty];
  const isNew = Boolean(experiment.isNew || experiment.slug === 'ESP_Prototyping');

  return (
    <SnowPile className="h-full">
    <Link href={`/experiments/${experiment.slug}`} className="group block h-full outline-none">
      <div className="neo-card relative flex h-full min-h-[180px] flex-col overflow-hidden">
        {/* Subject band */}
        <div className={cn('relative flex h-[72px] shrink-0 items-start justify-between border-b-2 border-black p-3 dark:border-white', style.bg)}>
          <span className="rounded-full border-2 border-black bg-white/80 px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-black">{style.label}</span>
          <Icon aria-hidden="true" className="h-9 w-9 self-end text-black transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110" strokeWidth={2} />
          {isNew && (
            <span className="absolute -bottom-3 left-3 inline-flex items-center gap-1 rounded-full border-2 border-black bg-[#ffde59] px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-black">
              <Sparkles className="h-3 w-3 fill-current" /> New
            </span>
          )}
        </div>

        <div className={cn('flex flex-1 flex-col justify-between gap-3 p-3', isNew && 'pt-4')}>
          <h3 className="line-clamp-3 text-sm font-black leading-snug">{experiment.title}</h3>
          <div className="flex items-center justify-between gap-2">
            {difficulty ? (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground">
                <span aria-hidden="true" className={cn('h-2 w-2 rounded-full', difficulty.dot)} />
                {difficulty.label}
              </span>
            ) : <span />}
            <span aria-hidden="true" className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-black transition-colors group-hover:bg-black group-hover:text-white dark:border-white dark:group-hover:bg-white dark:group-hover:text-black">
              <ArrowUpRight className="h-4 w-4" strokeWidth={2.5} />
            </span>
          </div>
        </div>
      </div>
    </Link>
    </SnowPile>
  );
}
