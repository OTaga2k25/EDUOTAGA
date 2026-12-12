'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { isChristmasThemeActive } from '@eduotaga/utils';

export function useChristmasTheme() {
  const [active, setActive] = useState(false);
  useEffect(() => {
    const sync = () => setActive(isChristmasThemeActive());
    sync();
    const timer = window.setInterval(sync, 1000);
    window.addEventListener('focus', sync);
    return () => { window.clearInterval(timer); window.removeEventListener('focus', sync); };
  }, []);
  return active;
}

export function ChristmasLights() {
  const active = useChristmasTheme();
  if (!active) return null;
  return <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-10 flex h-3 justify-around border-t border-emerald-800">
    {Array.from({ length: 16 }, (_, i) => <span key={i} className="mt-px h-2 w-1.5 rounded-full shadow-sm" style={{ backgroundColor: ['#ef4444', '#22c55e', '#fbbf24', '#60a5fa'][i % 4] }} />)}
  </div>;
}

export function ChristmasHat() {
  const active = useChristmasTheme();
  return active ? <span aria-hidden="true" className="pointer-events-none absolute -left-2 -top-2 z-10 -rotate-12">
    <svg width="30" height="23" viewBox="0 0 40 30"><path d="M5 23C8 7 22 0 29 7l5 13-10-4-4 8Z" fill="#dc2626" stroke="#991b1b" strokeWidth="1.2"/><rect x="3" y="21" width="27" height="7" rx="3.5" fill="#fff" stroke="#e2e8f0"/><circle cx="34" cy="20" r="4.5" fill="#fff" stroke="#e2e8f0"/></svg>
  </span> : null;
}

export function ChristmasRevisionBanner() {
  const active = useChristmasTheme();
  if (!active) return <Link href="/christmas-exam-revision" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-black bg-neo-yellow p-4 text-black dark:border-white sm:p-5"><div><p className="text-xs font-black uppercase tracking-wide">Science exam preparation</p><h2 className="mt-1 text-lg font-black">Plus One &amp; Plus Two science revision</h2><p className="mt-1 text-sm font-medium">Practise physics, chemistry and biology virtual labs.</p></div><span className="rounded-lg border-2 border-black bg-white px-3 py-2 text-sm font-black">Start revision →</span></Link>;
  return <Link href="/christmas-exam-revision" className="relative isolate flex min-h-48 overflow-hidden rounded-2xl border-2 border-[#173a56] bg-[#092540] p-5 text-white sm:min-h-56 sm:p-7">
    <ChristmasLights />
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-60" style={{ backgroundImage: 'radial-gradient(circle, #ffffff 1px, transparent 1.6px), radial-gradient(circle, #bddffb 1px, transparent 2px)', backgroundSize: '31px 37px, 57px 49px', backgroundPosition: '0 0, 15px 24px' }} />
    <div className="relative z-10 flex w-[68%] flex-col items-start justify-center sm:w-3/5">
      <p className="text-[10px] font-black uppercase tracking-widest text-amber-200 sm:text-xs">Merry Christmas · Exam preparation</p>
      <h2 className="mt-2 text-xl font-black leading-tight sm:text-3xl">Christmas Exam Revision</h2>
      <p className="mt-2 text-xs leading-relaxed text-slate-100 sm:text-base">Plus One &amp; Plus Two science. Practise physics, chemistry and biology virtual labs.</p>
      <span className="mt-4 rounded-lg bg-[#b91c2c] px-3 py-2 text-xs font-black text-white sm:px-4 sm:text-sm">Explore revision labs →</span>
    </div>
    <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 flex w-[34%] items-end justify-center sm:w-2/5">
      <img src="/images/christmas-labs.svg" alt="" className="h-full w-full object-contain object-bottom" />
    </div>
    <div aria-hidden="true" className="pointer-events-none absolute -bottom-3 left-0 right-0 h-5 rounded-[50%] bg-[#e0f2fe]" />
  </Link>;
}
