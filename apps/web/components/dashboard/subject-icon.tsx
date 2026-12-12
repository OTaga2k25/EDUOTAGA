'use client';

import { Atom, Cpu, FlaskConical, Leaf } from 'lucide-react';
import { cn } from '@eduotaga/ui/web';
import { useChristmasTheme } from './christmas-theme';

export type SubjectIconKind = 'physics' | 'chemistry' | 'biology' | 'electronics';

const CHIP_PINS: [number, number][] = [[9, 2], [15, 2], [22, 9], [22, 15], [15, 22], [9, 22], [2, 15], [2, 9]];
const LIGHT_COLORS = ['#ff3b4e', '#ffc83d', '#3ddc6b', '#ffc83d'];

/**
 * Subject icon with a hover animation per subject (the parent link must have the `group` class).
 * During the Christmas window each icon also gets a small festive detail.
 */
export function SubjectIcon({ kind, className }: { kind: SubjectIconKind; className?: string }) {
  const festive = useChristmasTheme();
  const overlay = 'pointer-events-none absolute inset-0 h-full w-full overflow-visible';

  if (kind === 'physics') {
    return <span className={cn('relative inline-block', className)}>
      <Atom className="subject-anim-spin h-full w-full text-black" strokeWidth={2} />
      {festive && <svg viewBox="0 0 24 24" className={overlay}>
        {/* Bauble hanging from the lower orbit */}
        <g className="subject-anim-swing" style={{ transformOrigin: '19px 19.5px' }}>
          <path d="M19 19.5v1.6" stroke="#000" strokeWidth=".7" />
          <rect x="17.9" y="21" width="2.2" height="1.3" rx=".3" fill="#e8b130" stroke="#000" strokeWidth=".5" />
          <circle cx="19" cy="24.6" r="2.7" fill="#d7263d" stroke="#000" strokeWidth=".7" />
          <circle cx="18" cy="23.7" r=".8" fill="#fff" opacity=".85" />
        </g>
      </svg>}
    </span>;
  }

  if (kind === 'chemistry') {
    return <span className={cn('subject-anim-swirl relative inline-block', className)}>
      <svg viewBox="0 0 24 24" className={overlay}>
        {festive && <path d="M6.45 15h11.1l2.2 4.04A2 2 0 0 1 18 22H6a2 2 0 0 1-1.76-2.96Z" fill="#d7263d" />}
        <g fill={festive ? '#fff' : '#000'}>
          <circle className="subject-bubble" cx="10.5" cy="19" r=".9" />
          <circle className="subject-bubble [animation-delay:.35s]" cx="13.5" cy="18.5" r=".7" />
          <circle className="subject-bubble [animation-delay:.7s]" cx="12" cy="20" r=".6" />
        </g>
      </svg>
      <FlaskConical className="relative h-full w-full text-black" strokeWidth={2} />
    </span>;
  }

  if (kind === 'biology') {
    return <span className={cn('subject-anim-sway relative inline-block', className)}>
      {festive && <svg viewBox="0 0 24 24" className={overlay}>
        <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" fill="#2f8f46" />
      </svg>}
      <Leaf className="relative h-full w-full text-black" strokeWidth={2} />
      {festive && <svg viewBox="0 0 24 24" className={overlay}>
        {/* Holly berries at the stem */}
        {[[5.6, 16.6], [8.2, 17.4], [6.6, 19.2]].map(([cx, cy]) => <g key={cx}>
          <circle cx={cx} cy={cy} r="1.55" fill="#d7263d" stroke="#000" strokeWidth=".55" />
          <circle cx={cx - .5} cy={cy - .5} r=".45" fill="#fff" opacity=".8" />
        </g>)}
      </svg>}
    </span>;
  }

  return <span className={cn('subject-anim-pulse relative inline-block', className)}>
    <Cpu className="h-full w-full text-black" strokeWidth={2} />
    {festive && <svg viewBox="0 0 24 24" className={overlay}>
      {/* The chip's pins become fairy lights */}
      {CHIP_PINS.map(([cx, cy], i) => <circle key={i} className="subject-light" style={{ animationDelay: `${(i % 4) * .35}s` }} cx={cx} cy={cy} r="1.45" fill={LIGHT_COLORS[i % LIGHT_COLORS.length]} stroke="#000" strokeWidth=".5" />)}
    </svg>}
  </span>;
}
