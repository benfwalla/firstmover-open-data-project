export const APP_STORE_URL = 'https://apps.apple.com/app/id6740444528';
export type AppStorePlacement = 'navigation' | 'hero' | 'footer' | 'forecaster' | 'forecaster_neighborhood' | 'move_date_planner' | 'neighborhood_stats' | 'neighborhood_quiz' | 'neighborhood_footer' | 'blog_footer' | 'resources';

// Add Apple-issued campaign URLs here after the App Store Connect campaign
// provider token is verified. Until then all placements use the normal product page.
const APPLE_CAMPAIGN_LINKS: Partial<Record<AppStorePlacement, string>> = {};
export function getAppStoreUrl(placement: AppStorePlacement): string {
  return APPLE_CAMPAIGN_LINKS[placement] ?? APP_STORE_URL;
}
