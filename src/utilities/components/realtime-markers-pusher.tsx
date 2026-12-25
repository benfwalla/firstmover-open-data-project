'use client';

import { useEffect, useRef, useState, useContext, useCallback } from 'react';
import { MapContext } from '@/utilities/context/map-context';
import { getUtilitySupabase } from '@/utilities/lib/supabase';
import { getUtilityPusher } from '@/utilities/lib/pusher';
import mapboxgl from 'mapbox-gl';
import Image from 'next/image';
import Link from 'next/link';

interface Listing {
  id: string;
  area_name: string;
  latitude: number;
  longitude: number;
  bedroom_count: number;
  full_bathroom_count: number;
  half_bathroom_count: number;
  price: number;
  street: string;
  unit: string;
  zip_code: string;
  created_at: string;
  url_path?: string; // Optional StreetEasy URL path
}

// Constants
const MARKER_SIZES = {
  NEW: 16,
  OLD: 12,
  PULSE_RING: 32
} as const;

const Z_INDEX = {
  NEW_MARKER: 1000,
  OLD_MARKER: 999,
  POPUP: 9999,
  HEADER: 10000
} as const;

const TIMING = {
  PULSE_DURATION: 5 * 60 * 1000, // 5 minutes
  LISTING_DURATION: 60 * 60 * 1000, // 60 minutes
  CLEANUP_INTERVAL: 60000 // 1 minute
} as const;

const COLORS = {
  PRIMARY: '#0271E5',
  WHITE: '#fff',
  BLACK: '#1a1a1a',
  GRAY_DARK: '#999',
  GRAY_LIGHT: '#666'
} as const;

// Helper functions
const formatBedrooms = (bedrooms: number) => {
  return bedrooms === 0 ? 'Studio' : `${bedrooms} bed${bedrooms > 1 ? 's' : ''}`;
};

const getRelativeTime = (createdAt: string) => {
  const now = Date.now();
  const created = new Date(createdAt).getTime();
  const diffInSeconds = Math.floor((now - created) / 1000);

  if (diffInSeconds < 60) {
    return `${diffInSeconds} seconds ago`;
  } else if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60);
    return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  } else {
    const hours = Math.floor(diffInSeconds / 3600);
    return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  }
};

export default function RealTimeMarkersPusher() {
  const map = useContext(MapContext)?.map;
  const [_listings, setListings] = useState<Map<string, Listing>>(new Map());
  const markersRef = useRef<Map<string, mapboxgl.Marker>>(new Map());
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeCount, setActiveCount] = useState(0);

  // Request notification permission on mount
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // Show browser notification for new listing
  const showNotification = useCallback((listing: Listing) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      const notification = new Notification('New Listing', {
        body: `${formatBedrooms(listing.bedroom_count)}, ${listing.full_bathroom_count} bath in ${listing.area_name} - $${listing.price.toLocaleString()}/mo`,
        icon: '/favicon.ico',
        tag: 'new-listing', // Prevents duplicate notifications
        requireInteraction: false,
      });

      // Click notification to focus on map
      notification.onclick = () => {
        window.focus();
        notification.close();

        // Pan to the listing on the map
        if (map) {
          map.flyTo({
            center: [listing.longitude, listing.latitude],
            zoom: 15,
            essential: true,
          });
        }
      };

      // Auto-close after 5 seconds
      setTimeout(() => {
        notification.close();
      }, 5000);
    }
  }, [map]);

  // Use a ref for listings to avoid circular dependency in useEffect
  const listingsRef = useRef<Map<string, Listing>>(new Map());

  const removeListingMarker = useCallback((listingId: string) => {
    const marker = markersRef.current.get(listingId);
    if (marker) {
      marker.remove();
      markersRef.current.delete(listingId);
    }

    setListings(prev => {
      const newMap = new Map(prev);
      newMap.delete(listingId);
      setActiveCount(newMap.size);
      listingsRef.current = newMap; // Update ref
      return newMap;
    });
  }, []);

  const addListingMarker = useCallback((listing: Listing) => {
    if (!map) {
      return;
    }

    // Check if listing is older than 60 minutes
    const createdAt = new Date(listing.created_at).getTime();
    const now = Date.now();
    const ageInMinutes = (now - createdAt) / (1000 * 60);

    if (ageInMinutes > 60) {
      return; // Don't show listings older than 60 minutes
    }

    // Check if listing is newer than 5 minutes for pulsing effect
    const isNew = ageInMinutes <= 5;

    // Update state
    setListings(prev => {
      const newMap = new Map(prev);
      newMap.set(listing.id, listing);
      setActiveCount(newMap.size);
      listingsRef.current = newMap; // Update ref
      return newMap;
    });

    // Create marker element
    const el = document.createElement('div');
    el.className = `listing-marker ${isNew ? 'new-marker' : 'old-marker'}`;

    // Set z-index based on whether it's a new listing
    el.style.zIndex = String(isNew ? Z_INDEX.NEW_MARKER : Z_INDEX.OLD_MARKER);

    // Set inline styles since styled-jsx won't apply to dynamically created elements
    const markerSize = isNew ? MARKER_SIZES.NEW : MARKER_SIZES.OLD;
    const pulseRingSize = MARKER_SIZES.PULSE_RING;
    const randomDelay = Math.random() * 2; // Random delay between 0 and 2 seconds

    el.innerHTML = `
      <div style="position: relative; display: flex; align-items: center; justify-content: center;">
        ${isNew ? `<div style="
          position: absolute;
          width: ${pulseRingSize}px;
          height: ${pulseRingSize}px;
          border: 2px solid ${COLORS.PRIMARY};
          border-radius: 50%;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          animation: pulseRing 3s infinite ${randomDelay}s;
        "></div>` : ''}
        <div style="
          width: ${markerSize}px;
          height: ${markerSize}px;
          background: ${COLORS.PRIMARY};
          border-radius: 50%;
          border: 2px solid ${COLORS.WHITE};
          ${isNew ? 'box-shadow: 0 0 0 2px ' + COLORS.PRIMARY + ', 0 2px 4px rgba(0,0,0,0.2);' : 'box-shadow: 0 1px 2px rgba(0,0,0,0.2);'}
        "></div>
      </div>
    `;

    // Create popup
    const popup = new mapboxgl.Popup({
      offset: 25,
      closeButton: false,
      className: 'listing-popup'
    });
    popup.setHTML(`
      <div style="
        padding: 10px;
        font-family: 'Inter', sans-serif;
        line-height: 1.3;
      ">
        <div style="
          color: ${COLORS.BLACK};
          font-size: 14px;
          font-weight: 600;
          margin: 0 0 4px 0;
        ">${listing.area_name}</div>

        <div style="
          color: ${COLORS.GRAY_DARK};
          font-size: 13px;
          margin: 0 0 4px 0;
        ">${listing.street} ${listing.unit || ''}</div>

        <div style="
          color: ${COLORS.GRAY_DARK};
          font-size: 13px;
          margin: 0 0 4px 0;
        ">${formatBedrooms(listing.bedroom_count)} • ${listing.full_bathroom_count} bath${listing.full_bathroom_count > 1 ? 's' : ''}</div>

        <div style="
          color: ${COLORS.PRIMARY};
          font-size: 14px;
          font-weight: 600;
          margin: 0 0 4px 0;
        ">$${listing.price.toLocaleString()}/month</div>

        <div style="
          color: ${COLORS.GRAY_LIGHT};
          font-size: 12px;
          margin: 0 0 4px 0;
        ">${getRelativeTime(listing.created_at)}</div>

        ${listing.url_path ? `
          <a href="https://streeteasy.com${listing.url_path}"
             target="_blank"
             rel="noopener noreferrer"
             style="
               color: ${COLORS.PRIMARY};
               text-decoration: none;
               font-size: 12px;
               font-weight: 500;
             ">View on StreetEasy →</a>
        ` : ''}
      </div>
    `);

    // Create and add marker
    const marker = new mapboxgl.Marker(el)
      .setLngLat([listing.longitude, listing.latitude])
      .setPopup(popup)
      .addTo(map);

    markersRef.current.set(listing.id, marker);

    // Stop pulsing after 5 minutes if it's a new listing
    if (isNew) {
      const timeUntil5Minutes = (TIMING.PULSE_DURATION / 1000 - ageInMinutes) * 60 * 1000;
      if (timeUntil5Minutes > 0) {
        setTimeout(() => {
          // Remove pulse ring element
          const pulseRing = el.querySelector('[style*="animation: pulseRing"]') as HTMLElement;
          if (pulseRing) {
            pulseRing.remove();
          }
          // Update marker to smaller size
          const dot = el.querySelector('div[style*="background: #0271E5"]') as HTMLElement;
          if (dot) {
            dot.style.width = `${MARKER_SIZES.OLD}px`;
            dot.style.height = `${MARKER_SIZES.OLD}px`;
            dot.style.boxShadow = '0 1px 2px rgba(0,0,0,0.2)';
          }
        }, timeUntil5Minutes);
      }
    }

    // Remove marker after remaining time (up to 60 minutes from creation)
    const remainingTime = Math.max(0, (TIMING.LISTING_DURATION / 1000 - ageInMinutes) * 60 * 1000);

    setTimeout(() => {
      removeListingMarker(listing.id);
    }, remainingTime);
  }, [map, removeListingMarker]);

  const fetchExistingListings = useCallback(async () => {
    try {
      // Fetch listings from the last 60 minutes
      const sixtyMinutesAgo = new Date(Date.now() - TIMING.LISTING_DURATION).toISOString();

      const { data, error } = await getUtilitySupabase()
        .from('listings')
        .select('*')
        .gte('created_at', sixtyMinutesAgo)
        .order('created_at', { ascending: false });

      if (error) {
        throw error;
      }

      if (data && data.length > 0) {
        data.forEach(listing => {
          const mappedListing: Listing = {
            id: listing.id,
            area_name: listing.area_name || 'Unknown',
            latitude: listing.latitude,
            longitude: listing.longitude,
            bedroom_count: listing.bedroom_count || 0,
            full_bathroom_count: listing.full_bathroom_count || 0,
            half_bathroom_count: listing.half_bathroom_count || 0,
            price: listing.price,
            street: listing.street,
            unit: listing.unit,
            zip_code: listing.zip_code,
            created_at: listing.created_at,
            url_path: listing.url_path
          };
          addListingMarker(mappedListing);
        });
      } else {
        // No recent listings
      }

      setIsLoading(false);
    } catch (_err) {
      setError('Failed to fetch listings from database.');
      setIsLoading(false);
    }
  }, [addListingMarker]);

  useEffect(() => {
    if (!map) return;

    // Fetch existing listings
    fetchExistingListings();

    // Set up Pusher subscription
    const pusher = getUtilityPusher();
    const channel = pusher?.subscribe('listings');

    channel?.bind('new-listing', (listing: Listing) => {
      addListingMarker(listing);
      showNotification(listing); // Show notification for new listing
    });

    // Clean up old listings every minute
    const cleanupInterval = setInterval(() => {
      const sixtyMinutesAgo = new Date(Date.now() - TIMING.LISTING_DURATION);

      markersRef.current.forEach((marker, listingId) => {
        const listing = listingsRef.current.get(listingId); // Use ref instead of state
        if (listing) {
          const createdAt = new Date(listing.created_at);
          if (createdAt < sixtyMinutesAgo) {
            removeListingMarker(listingId);
          }
        }
      });
    }, TIMING.CLEANUP_INTERVAL); // Check every minute

    return () => {
      channel?.unbind_all();
      pusher?.unsubscribe('listings');
      clearInterval(cleanupInterval);
    };
  }, [map, fetchExistingListings, addListingMarker, removeListingMarker, showNotification]);

  // Add pulse animation and popup z-index to document head
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes pulseRing {
        0% {
          transform: translate(-50%, -50%) scale(0.5);
          opacity: 1;
        }
        100% {
          transform: translate(-50%, -50%) scale(2);
          opacity: 0;
        }
      }

      .mapboxgl-popup {
        z-index: ${Z_INDEX.POPUP} !important;
      }

      .mapboxgl-popup-content {
        z-index: ${Z_INDEX.POPUP} !important;
      }
    `;
    document.head.appendChild(style);

    return () => {
      document.head.removeChild(style);
    };
  }, []);

  return (
    <>
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 bg-black/50 backdrop-blur-sm p-4" style={{ zIndex: Z_INDEX.HEADER }}>
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-white" style={{ fontFamily: 'Inter, sans-serif' }}>Realtime Apartment Listings</h1>
            <p className="text-blue-400 text-sm" style={{ fontFamily: 'Inter, sans-serif' }}>Live apartment listings from the last 60 minutes</p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-mono text-blue-400" style={{ fontFamily: 'Inter, sans-serif' }}>{activeCount}</div>
            <div className="text-xs text-gray-400" style={{ fontFamily: 'Inter, sans-serif' }}>listings in the last hour</div>
          </div>
        </div>
      </div>

      {/* Loading overlay */}
      {isLoading && (
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-blue-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-blue-400" style={{ fontFamily: 'Inter, sans-serif' }}>Loading real-time listings...</p>
          </div>
        </div>
      )}

      {/* Error message */}
      {error && (
        <div className="absolute top-20 left-1/2 transform -translate-x-1/2 bg-red-500/20 backdrop-blur-sm border border-red-500/50 text-red-400 px-4 py-2 rounded-lg z-40" style={{ fontFamily: 'Inter, sans-serif' }}>
          {error}
        </div>
      )}


      {/* Powered by FirstMover branding */}
      <Link
        href="https://firstmovernyc.com"
        target="_blank"
        rel="noopener noreferrer"
        className="absolute bottom-2 left-1/2 -translate-x-1/2 z-10 bg-background/90 backdrop-blur-sm px-2 py-1 rounded text-xs sm:text-sm flex items-center gap-1"
      >
        <span className="text-muted-foreground">Powered by</span>
        <Image
          src="/logos/wide_transparent.svg"
          alt="FirstMover"
          width={120}
          height={16}
          className="h-3 sm:h-4 w-auto"
        />
      </Link>

          </>
  );
}
