'use client';

import { useEffect, useId, useState } from 'react';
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
  // A repeating 42px tile preserves bulb proportions at every screen width.
  const strand = '<svg xmlns="http://www.w3.org/2000/svg" width="42" height="20" viewBox="0 0 42 20"><defs><radialGradient id="g"><stop stop-color="#ffc760" stop-opacity=".48"/><stop offset="1" stop-color="#ffc760" stop-opacity="0"/></radialGradient></defs><path d="M0 1 Q21 12 42 1" stroke="#40533d" stroke-width="1.1" fill="none"/><path d="M21 6v3" stroke="#514b39" stroke-width="2"/><rect x="19" y="8" width="4" height="3" rx="1" fill="#5e5136"/><circle cx="21" cy="13" r="7" fill="url(#g)"/><ellipse cx="21" cy="13" rx="3" ry="4" fill="#ffc760"/><ellipse cx="20.5" cy="12" rx="1.35" ry="2.5" fill="#fff2cc"/></svg>';
  return <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-20 h-5" style={{ backgroundImage: 'url("data:image/svg+xml,' + encodeURIComponent(strand) + '")', backgroundRepeat: 'repeat-x', backgroundPosition: 'center top', backgroundSize: '42px 20px' }} />;
}

/** The cube apex is at x=50%, y=14% of the square web logo. */
export function ChristmasHat() {
  const active = useChristmasTheme();
  const id = useId();
  return active ? <span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[17%] z-30 h-[23px] w-[29px] -translate-x-[49%] -translate-y-[83%] -rotate-12">
    <svg width="100%" height="100%" viewBox="0 0 60 48">
      <defs><linearGradient id={id + "-red"} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#ff5e60"/><stop offset=".44" stopColor="#d72739"/><stop offset="1" stopColor="#8e1026"/></linearGradient><linearGradient id={id + "-fur"} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fff"/><stop offset="1" stopColor="#cfdbe4"/></linearGradient></defs>
      <path d="M8 35C11 17 18 4 31 4c11 0 17 10 22 22l-9 4-8-13-3 18Z" fill={`url(#${id}-red)`} stroke="#96152a" strokeWidth="1.3"/>
      <path d="M12 32Q22 7 31 8" fill="none" stroke="#ff9498" strokeWidth="2" strokeLinecap="round" opacity=".8"/>
      <rect x="5" y="31" width="36" height="11" rx="5.5" fill={`url(#${id}-fur)`} stroke="#afbecb" strokeWidth=".7"/>
      <circle cx="52" cy="29" r="7" fill={`url(#${id}-fur)`} stroke="#afbecb" strokeWidth=".7"/>
    </svg>
  </span> : null;
}

export function ChristmasRevisionBanner() {
  const active = useChristmasTheme();
  if (!active) return null;
  return <Link href="/experiments" className="relative isolate flex min-h-[156px] items-center overflow-hidden rounded-2xl bg-[#50101f] px-5 py-5 text-white shadow-sm sm:min-h-[184px] sm:px-8 sm:py-6">
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10" style={{ background: 'radial-gradient(ellipse at 84% 70%, #851e30 0%, #641526 38%, #50101f 82%)' }} />
    <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-[45%] sm:w-[34%]">
      <img src={christmasTreeImage} alt="" className="absolute bottom-0 right-0 h-full w-auto max-w-full object-contain object-right" style={{ maskImage: 'linear-gradient(to right, transparent 0%, rgba(0,0,0,.15) 10%, rgba(0,0,0,.8) 32%, black 54%)', WebkitMaskImage: 'linear-gradient(to right, transparent 0%, rgba(0,0,0,.15) 10%, rgba(0,0,0,.8) 32%, black 54%)' }} />
    </div>
    <div className="relative z-10 flex w-[65%] flex-col items-start sm:w-3/5">
      <p className="text-[10px] font-bold uppercase tracking-widest text-[#f6d48d] sm:text-xs">Season’s greetings</p>
      <h2 className="mt-1 font-serif text-[25px] font-bold leading-tight text-[#fff3d9] sm:text-[40px]">Merry Christmas!</h2>
      <p className="mt-1.5 text-xs leading-relaxed text-[#fff0e6] sm:text-sm">Wishing you a joyful holiday season.</p>
      <span className="mt-3 rounded-full bg-[#f8d58d] px-3 py-2 text-xs font-bold text-[#481b15] sm:px-4 sm:text-sm">Explore experiments →</span>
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
  return <img aria-hidden="true" alt="" src={christmasTreeImage} className="pointer-events-none mx-auto mb-3 hidden h-28 w-full rounded-xl object-contain lg:block" />;
}
