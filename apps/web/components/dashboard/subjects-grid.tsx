import Link from 'next/link';
import { cn } from '@eduotaga/ui/web';
import { SubjectIcon, type SubjectIconKind } from './subject-icon';
import { SnowPile } from './snow-pile';

const SUBJECTS: { name: string; kind: SubjectIconKind; bg: string }[] = [
  { name: 'Physics', kind: 'physics', bg: '!bg-neo-purple dark:!bg-neo-purple' },
  { name: 'Chemistry', kind: 'chemistry', bg: '!bg-neo-orange dark:!bg-neo-orange' },
  { name: 'Biology', kind: 'biology', bg: '!bg-neo-pink dark:!bg-neo-pink' },
  { name: 'Electronics', kind: 'electronics', bg: '!bg-neo-green dark:!bg-neo-green' },
];

/** `counts` maps a categoryId to how many labs it has. */
export function SubjectsGrid({ counts = {} }: { counts?: Record<string, number> }) {
  const label = (kind: string) => {
    const n = counts[kind] ?? 0;
    return `${n} ${n === 1 ? 'lab' : 'labs'}`;
  };
  return (
    <div className="flex flex-col gap-2 sm:gap-4 mt-2 sm:mt-0">
      <div className="flex sm:hidden justify-between items-end mb-1 px-1">
        <h2 className="font-black text-lg text-foreground tracking-tight">Subjects</h2>
        <Link href="/experiments" className="text-sm font-bold text-neo-blue hover:underline mb-0.5">
          View all
        </Link>
      </div>
      {/* Mobile View */}
      <div className="grid sm:hidden grid-cols-4 gap-3">
        {SUBJECTS.map(subject => (
          <Link key={subject.name} href={`/experiments?categoryId=${subject.kind}`} aria-label={`${subject.name}, ${label(subject.kind)}`} className="group outline-none flex flex-col items-center gap-2">
            <SnowPile className="w-full" inset={5}>
            <div className={cn("neo-card flex items-center justify-center aspect-square w-full", subject.bg)}>
              <span className="inline-block transition-transform duration-300 ease-out group-active:scale-90" aria-hidden="true"><SubjectIcon kind={subject.kind} className="h-8 w-8" /></span>
            </div>
            </SnowPile>
            <span className="text-[11px] font-bold text-foreground text-center leading-tight">{subject.name}<span className="block text-[10px] font-semibold text-muted-foreground">{label(subject.kind)}</span></span>
          </Link>
        ))}
      </div>

      {/* Desktop View */}
      <div className="hidden sm:grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-7 lg:h-32 [&>*]:h-32">
        {SUBJECTS.map(subject => (
          <SnowPile key={subject.name} className="h-full">
          <Link
            href={`/experiments?categoryId=${subject.kind}`}
            className={cn("neo-card relative flex flex-row items-center justify-between p-6 overflow-hidden h-full group outline-none", subject.bg)}
          >
            <span className="relative z-10 flex flex-col">
              <span className="text-xl font-black text-black">{subject.name}</span>
              <span className="mt-1 w-fit rounded-full border-2 border-black bg-white/70 px-2 py-0.5 text-xs font-bold text-black">{label(subject.kind)}</span>
            </span>
            <span className="relative inline-block transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-translate-y-1 group-active:scale-90 z-10" aria-hidden="true"><SubjectIcon kind={subject.kind} className="h-14 w-14" /></span>
            <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
          </Link>
          </SnowPile>
        ))}
      </div>
    </div>
  );
}
