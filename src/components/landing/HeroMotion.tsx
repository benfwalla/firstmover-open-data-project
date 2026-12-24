'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { heroMotion } from '@/lib/hero-motion';

export function HeroMotion({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const hero = ref.current;
    if (!hero) return;
    const media = window.matchMedia('(min-width: 811px) and (prefers-reduced-motion: no-preference)');
    let frame = 0;

    const update = () => {
      frame = 0;
      if (!media.matches) return;
      const { top, height } = hero.getBoundingClientRect();
      if (!height) return;
      const motion = heroMotion(-top / height);
      hero.style.setProperty('--hero-copy-y', `${motion.copyY}px`);
      hero.style.setProperty('--hero-copy-scale', String(motion.copyScale));
      hero.style.setProperty('--hero-copy-opacity', String(motion.copyOpacity));
      hero.style.setProperty('--hero-notif-opacity', String(motion.notificationOpacity));
      motion.offsets.forEach((offset, i) => {
        hero.style.setProperty(`--hero-notif-x-${i + 1}`, `${offset}px`);
      });
    };
    const schedule = () => {
      if (media.matches && !frame) frame = window.requestAnimationFrame(update);
    };
    const handleMedia = () => {
      if (media.matches) update();
      else if (frame) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
    };

    const resizeObserver = new ResizeObserver(schedule);
    resizeObserver.observe(hero);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    media.addEventListener('change', handleMedia);
    update();

    return () => {
      window.cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      media.removeEventListener('change', handleMedia);
    };
  }, []);

  return <section className="landing-hero" ref={ref}>{children}</section>;
}
