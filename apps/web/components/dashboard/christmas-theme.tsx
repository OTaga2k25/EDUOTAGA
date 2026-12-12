'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { christmasTreeImage } from './christmas-tree-image';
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
  return <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-10 flex h-3 justify-around border-t border-amber-700/60">
    {Array.from({ length: 16 }, (_, i) => <span key={i} className="mt-px h-2 w-1.5 rounded-full shadow-sm" style={{ backgroundColor: '#ffda84', boxShadow: '0 0 7px 2px #fbbf2480' }} />)}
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
  if (!active) return null;
  return <Link href="/experiments" className="relative isolate flex min-h-44 overflow-hidden rounded-2xl border border-[#a65c55] bg-[#681326] p-5 text-white shadow-lg sm:min-h-52 sm:p-7">
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10" style={{ background: 'linear-gradient(110deg,#430c1c,#7e1829 65%,#951e30)' }} />

    <div className="relative z-10 flex w-[60%] flex-col items-start justify-center sm:w-3/5">
      <p className="text-[10px] font-black uppercase tracking-widest text-amber-200 sm:text-xs">Season’s greetings</p>
      <h2 className="mt-2 font-serif text-[28px] font-bold leading-tight text-amber-100 sm:text-5xl">Merry Christmas!</h2>
      <p className="mt-2 text-xs leading-relaxed text-amber-50 sm:text-base">Wishing you a joyful holiday season.</p>
      <span className="mt-3 rounded-full bg-[#f8d58d] px-3 py-2 text-xs font-black text-[#481b15] sm:px-4 sm:text-sm">Explore experiments →</span>
    </div>
    <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-[48%] sm:w-[45%]">
      <img src={christmasTreeImage} alt="" className="h-full w-full object-cover object-center" style={{ maskImage: 'linear-gradient(to right, transparent, black 23%)' }} />
    </div>
  </Link>;
}

/** Visual decoration only; no events, no layout changes, no animation inside labs. */
export function ChristmasSnow() {
  const active = useChristmasTheme();
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const sync = () => setVisible(!document.hidden);
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, []);
  if (!active || !visible) return null;
  return <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[15] overflow-hidden motion-reduce:hidden">
    <style>{'@keyframes edu-christmas-fall{0%{transform:translate3d(0,-12px,0);opacity:0}8%{opacity:.55}90%{opacity:.38}100%{transform:translate3d(26px,105vh,0);opacity:0}}'}</style>
    {Array.from({ length: 20 }, (_, i) => <span key={i} className="absolute top-0 rounded-full bg-white" style={{ left: ((i * 73 + 17) % 100) + '%', width: i % 4 === 0 ? 5 : 3, height: i % 4 === 0 ? 5 : 3, boxShadow: '0 0 2px #83a8c8', animation: 'edu-christmas-fall ' + (9 + i % 7) + 's linear infinite', animationDelay: '-' + (i * .73) + 's' }} />)}
  </div>;
}

export function ChristmasSidebarArt() {
  const active = useChristmasTheme();
  if (!active) return null;
  return <img aria-hidden="true" alt="" src={christmasTreeImage} className="pointer-events-none mx-auto mb-3 hidden h-24 w-full rounded-xl object-cover lg:block" />;
}
