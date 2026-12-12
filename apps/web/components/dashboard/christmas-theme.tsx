'use client';

import { useEffect, useId, useState } from 'react';
import Link from 'next/link';
import { christmasTreeImage } from './christmas-tree-image';
import { christmasBannerImage } from './christmas-banner-image';
import { SnowPile } from './snow-pile';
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
  // The artwork's left edge is already faded to the banner colour (#3a020a), so it sits flush with no CSS mask or seam.
  // On wide screens the drift stops before the boy's desk, which sits on the banner's top edge.
  return <SnowPile inset={14} insetRight="var(--banner-snow-right)" className="[--banner-snow-right:14px] sm:[--banner-snow-right:380px]">
  <Link href="/experiments" className="relative isolate flex min-h-[168px] items-center overflow-hidden rounded-2xl border-2 border-black bg-[#3a020a] px-5 py-5 text-white shadow-neo dark:border-white sm:min-h-[200px] sm:px-8">
    <img aria-hidden="true" alt="" src={christmasBannerImage} className="pointer-events-none absolute inset-y-0 right-0 -z-10 h-full w-auto max-w-none select-none" />
    <div className="relative flex max-w-[58%] flex-col items-start sm:max-w-[55%]">
      <p className="text-[10px] font-bold uppercase tracking-widest text-[#f6d48d] sm:text-xs">Season’s greetings</p>
      <h2 className="mt-1 font-serif text-[25px] font-bold leading-tight text-[#fff3d9] sm:text-[40px]">Merry Christmas!</h2>
      <p className="mt-1.5 text-xs leading-relaxed text-[#fff0e6] sm:text-sm">Wishing you a joyful holiday season.</p>
      <span className="mt-3 rounded-full bg-[#f8d58d] px-3 py-2 text-xs font-bold text-[#481b15] sm:px-4 sm:text-sm">Explore experiments →</span>
    </div>
  </Link>
  </SnowPile>;
}

const snowTile = '<svg xmlns="http://www.w3.org/2000/svg" width="60" height="12" viewBox="0 0 60 12"><path d="M0 4Q8 .5 16 3Q24 0 32 2.5Q42 0 50 3Q56 1 60 4V6Q55 7.5 50 6.5Q46 6 44 7Q42 9.5 40 7.2Q35 6 30 7Q22 8 17 7Q15 11.6 13 7.5Q7 6.5 0 6Z" fill="#fff" stroke="#c3d2e0" stroke-width=".8"/></svg>';

/** Snow resting on the top edge of a search box. Parent must be `relative`. */
export function ChristmasSnowCap() {
  return <span aria-hidden="true" className="pointer-events-none absolute -top-[6px] left-3 right-3 z-10 h-3" style={{ backgroundImage: 'url("data:image/svg+xml,' + encodeURIComponent(snowTile) + '")', backgroundRepeat: 'repeat-x', backgroundSize: '60px 12px' }} />;
}

/** Holly sprig pinned to a box's top-left corner. Parent must be `relative`. */
export function ChristmasHolly({ className = '' }: { className?: string }) {
  return <svg aria-hidden="true" viewBox="0 0 30 20" className={'pointer-events-none absolute z-20 ' + className}>
    <path d="M15 11C11 4 4 3 1 6c3 0 3 3 6 3-2 2 0 4 3 3 1 2 4 1 5-1Z" fill="#2f7a3b" stroke="#1d4f26" strokeWidth=".8"/>
    <path d="M15 11c4-7 11-8 14-5-3 0-3 3-6 3 2 2 0 4-3 3-1 2-4 1-5-1Z" fill="#3b8c47" stroke="#1d4f26" strokeWidth=".8"/>
    <circle cx="12.5" cy="11.5" r="2.6" fill="#d7263d" stroke="#8e1026" strokeWidth=".6"/><circle cx="17.5" cy="11.5" r="2.6" fill="#d7263d" stroke="#8e1026" strokeWidth=".6"/><circle cx="15" cy="15" r="2.6" fill="#e33a4e" stroke="#8e1026" strokeWidth=".6"/>
    <circle cx="11.8" cy="10.7" r=".8" fill="#fff" opacity=".8"/><circle cx="16.8" cy="10.7" r=".8" fill="#fff" opacity=".8"/>
  </svg>;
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
    <style>{'@keyframes edu-christmas-fall{0%{transform:translate3d(0,-12px,0);opacity:0}8%{opacity:.95}90%{opacity:.8}100%{transform:translate3d(26px,105vh,0);opacity:0}}'}</style>
    {Array.from({ length: 36 }, (_, i) => {
      const flake = i % 4 === 1; // every fourth is a six-armed snowflake, the rest are soft dots
      const size = flake ? 11 + (i % 3) * 3 : i % 5 === 0 ? 6 : i % 3 === 0 ? 5 : 4;
      const motion = { animation: 'edu-christmas-fall ' + (8 + i % 9) + 's linear infinite', animationDelay: '-' + (i * .53) + 's', left: ((i * 37 + 11) % 100) + '%' };
      return flake
        ? <svg key={i} viewBox="0 0 24 24" width={size} height={size} className="absolute top-0" style={{ ...motion, filter: 'drop-shadow(0 0 2px rgba(255,255,255,.95)) drop-shadow(0 0 .5px rgba(90,120,160,.5))' }}><g stroke="#fff" strokeWidth="2.4" strokeLinecap="round"><path d="M12 2v20M3.3 7l17.4 10M3.3 17l17.4-10" /><path d="M9 4l3 3 3-3M9 20l3-3 3 3M3.8 10.5l4.1-1.1-1.1-4.1M20.2 13.5l-4.1 1.1 1.1 4.1M3.8 13.5l4.1 1.1-1.1 4.1M20.2 10.5l-4.1-1.1 1.1-4.1" /></g></svg>
        : <span key={i} className="absolute top-0 rounded-full" style={{ ...motion, width: size, height: size, background: 'radial-gradient(circle at 40% 35%, #fff 0 45%, rgba(255,255,255,.85) 70%, rgba(255,255,255,0) 100%)', boxShadow: '0 0 4px 1px rgba(255,255,255,.9), 0 0 0 .5px rgba(110,140,175,.35)', filter: size <= 4 ? 'blur(.4px)' : undefined }} />;
    })}
  </div>;
}

export function ChristmasSidebarArt() {
  const active = useChristmasTheme();
  if (!active) return null;
  return <div aria-hidden="true" className="pointer-events-none mb-4 hidden overflow-hidden rounded-xl border-2 border-black shadow-neo dark:border-white lg:block">
    <img alt="" src={christmasTreeImage} className="h-36 w-full object-cover object-[50%_40%]" />
  </div>;
}
