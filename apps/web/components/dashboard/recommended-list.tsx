import Link from 'next/link';
import type { ExperimentSummary } from '@eduotaga/types';
import { cn } from '@eduotaga/ui/web';
import { ChevronRight } from 'lucide-react';
import { categoryStyle, DIFFICULTY_STYLE } from '@/components/experiments/category-style';

export function RecommendedList({ experiments }: { experiments: ExperimentSummary[] }) {
  return (
    <div>
      <div className="flex justify-between items-center mb-3">
        <h2 className="text-xl font-black text-foreground">Suggested Experiments</h2>
        <Link href="/experiments" className="text-sm font-bold text-neo-blue hover:underline">
          View all
        </Link>
      </div>
      <ul className="flex flex-col gap-4">
        {experiments.map((experiment) => {
          const style = categoryStyle(experiment.categoryId);
          const Icon = style.icon;
          const difficulty = DIFFICULTY_STYLE[experiment.difficulty];
          return (
            <li key={experiment.id}>
              <Link href={`/experiments/${experiment.slug}`} className="neo-card group flex flex-row items-center gap-3 p-3">
                <span aria-hidden="true" className={cn('flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border-2 border-black dark:border-white', style.bg)}>
                  <Icon className="h-7 w-7 text-black transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6" strokeWidth={2.2} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 text-sm font-black leading-snug">{experiment.title}</span>
                  <span className="mt-1 flex items-center gap-2 text-[11px] font-bold text-muted-foreground">
                    {style.label}
                    {difficulty && <><span aria-hidden="true">·</span><span className="inline-flex items-center gap-1"><span aria-hidden="true" className={cn('h-1.5 w-1.5 rounded-full', difficulty.dot)} />{difficulty.label}</span></>}
                  </span>
                </span>
                <span className="flex shrink-0 flex-col items-end gap-1.5">
                  <ChevronRight aria-hidden="true" className="h-5 w-5 transition-transform group-hover:translate-x-1" strokeWidth={2.5} />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
