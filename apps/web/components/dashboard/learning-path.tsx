'use client';

import type { LearningPathStep } from '@eduotaga/constants';
import { cn } from '@eduotaga/ui/web';
import { useChristmasTheme } from './christmas-theme';
import { SnowPile } from './snow-pile';

const STEP_COLORS = [
  'bg-neo-purple dark:bg-neo-purple',
  'bg-neo-green dark:bg-neo-green',
  'bg-neo-orange dark:bg-neo-orange',
  'bg-neo-yellow dark:bg-neo-yellow',
];

// Christmas: the steps become baubles hanging from a garland.
const BAUBLE_COLORS = ['#d7263d', '#2f8f46', '#e8b130', '#3a6fd8'];
const garlandTile = '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="16" viewBox="0 0 96 16"><path d="M0 4Q24 13 48 4Q72 13 96 4" fill="none" stroke="#2f6b37" stroke-width="2.4" stroke-linecap="round"/><path d="M0 4Q24 13 48 4Q72 13 96 4" fill="none" stroke="#4f9a57" stroke-width="1" stroke-dasharray="1 4" stroke-linecap="round"/><circle cx="24" cy="8.6" r="2.2" fill="#d7263d"/><circle cx="72" cy="8.6" r="2.2" fill="#e8b130"/></svg>';

export function LearningPath({ steps }: { steps: LearningPathStep[] }) {
  const festive = useChristmasTheme();
  return (
    <div>
      <h2 className="text-xl font-black text-foreground mb-3">Your Learning Path</h2>
      <SnowPile>
      <div className={cn('neo-card-no-hover relative flex items-center justify-between overflow-x-auto p-4 px-6', festive && 'pt-9')}>
        {festive && <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-1 h-4" style={{ backgroundImage: 'url("data:image/svg+xml,' + encodeURIComponent(garlandTile) + '")', backgroundRepeat: 'repeat-x', backgroundSize: '96px 16px' }} />}
        {steps.map((step, index) => (
          <div key={step.id} className="flex items-center shrink-0">
            <div className="flex items-center gap-3">
              {festive ? (
                <span className="relative flex h-12 w-12 shrink-0 items-center justify-center">
                  {/* string up to the garland, then the bauble cap */}
                  <span aria-hidden="true" className="absolute -top-[22px] left-1/2 h-[18px] w-px -translate-x-1/2 bg-black/60 dark:bg-white/60" />
                  <span aria-hidden="true" className="absolute -top-[6px] left-1/2 h-2 w-4 -translate-x-1/2 rounded-[3px] border-2 border-black bg-[#e8b130] dark:border-white" />
                  <span className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-black text-xl font-black text-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:border-white dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,1)]" style={{ background: `radial-gradient(circle at 32% 28%, rgba(255,255,255,.55) 0 10%, transparent 34%), ${BAUBLE_COLORS[index % BAUBLE_COLORS.length]}`, textShadow: '0 1px 0 rgba(0,0,0,.45)' }}>
                    {step.order}
                  </span>
                </span>
              ) : (
                <span className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-black text-xl font-black text-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:border-white dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,1)]", STEP_COLORS[index % STEP_COLORS.length])}>
                  {step.order}
                </span>
              )}
              <div>
                <p className="text-sm font-bold">{step.label}</p>
                <p className="text-xs font-medium opacity-70">{step.description}</p>
              </div>
            </div>
            {index < steps.length - 1 && (
              <span aria-hidden="true" className="mx-6 text-xl font-black">
                →
              </span>
            )}
          </div>
        ))}
      </div>
      </SnowPile>
    </div>
  );
}
