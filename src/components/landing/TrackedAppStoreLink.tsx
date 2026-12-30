'use client';

import { AppStoreLogo } from '@phosphor-icons/react';
import { trackEvent } from '@/lib/analytics';

import { getAppStoreUrl, type AppStorePlacement } from '@/lib/app-store-links';
export function recordAppStoreClick(placement: AppStorePlacement) {
  try {
    trackEvent('app_store_click', { placement });
    if (placement === 'forecaster_neighborhood') trackEvent('forecast_neighborhood_app_store_click');
  } catch { /* Never block navigation. */ }
}

type TrackedAppStoreLinkProps = {
  className: string;
  label: string;
  placement: AppStorePlacement;
  iconSize?: number;
};

export function TrackedAppStoreLink({
  className,
  label,
  placement,
  iconSize = 16,
}: TrackedAppStoreLinkProps) {
  return (
    <a
      href={getAppStoreUrl(placement)}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={() => recordAppStoreClick(placement)}
    >
      <AppStoreLogo size={iconSize} weight="regular" aria-hidden="true" />
      {label}
    </a>
  );
}
