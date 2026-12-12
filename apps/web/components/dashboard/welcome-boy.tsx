'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { isChristmasThemeActive } from '@eduotaga/utils';

/**
 * The dashboard's student illustration; dressed for Christmas during the campaign window.
 * The page is prerendered, so the date is only known in the browser: the picture fades in
 * once the right one is chosen instead of flashing the wrong one first.
 */
export function WelcomeBoy({ sizes, alt = '', priority = false }: { sizes: string; alt?: string; priority?: boolean }) {
  const [festive, setFestive] = useState<boolean | null>(null);
  useEffect(() => {
    const sync = () => setFestive(isChristmasThemeActive());
    sync();
    const timer = window.setInterval(sync, 60_000);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <Image
      src={festive ? '/images/christmas-boy.webp' : '/images/boy.png'}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className={`object-contain object-bottom transition-opacity duration-300 ${festive === null ? 'opacity-0' : 'opacity-100'}`}
    />
  );
}
