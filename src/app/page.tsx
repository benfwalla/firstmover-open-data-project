import { LandingPage } from '@/components/landing/LandingPage';

import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'FirstMover: NYC Rental Alerts | StreetEasy Listing Notifications',
  description: 'Get push notifications for new NYC apartment listings that match your search. See how often rentals match your criteria with our free listing forecaster. Available on iPhone.',
  alternates: { canonical: '/' },
  openGraph: {
    url: '/',
    type: 'website',
    images: [{ url: '/images/landing/og_image_landing.svg' }],
  },
};

export default function LandingRoute() {
  return <LandingPage />;
}
