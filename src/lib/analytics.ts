'use client';

import { sendGAEvent } from '@next/third-parties/google';

type AnalyticsValue = string | number | boolean;

export function trackEvent(
  eventName: string,
  parameters: Record<string, AnalyticsValue> = {},
) {
  sendGAEvent('event', eventName, parameters);
}

// Initial page effects can run before Next's afterInteractive GA bootstrap.
// Wait briefly for the configured layer instead of dropping an opening event.
export function trackEventWhenReady(
  eventName: string,
  parameters: Record<string, AnalyticsValue> = {},
) {
  if (typeof window === 'undefined' || !process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID) return;
  const browser = window as Window & { dataLayer?: unknown[] };
  const attempt = (retries: number) => {
    if (Array.isArray(browser.dataLayer)) {
      try { trackEvent(eventName, parameters); } catch {}
    } else if (retries > 0) {
      window.setTimeout(() => attempt(retries - 1), 50);
    }
  };
  attempt(60);
}
