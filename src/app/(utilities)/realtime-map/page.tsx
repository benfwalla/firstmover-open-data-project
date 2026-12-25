"use client";

import { useRef } from "react";

import MapProvider from "@/utilities/lib/mapbox/provider";
import RealTimeMarkersPusher from "@/utilities/components/realtime-markers-pusher";

export default function RealTimeMapPage() {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);

  return (
    <div className="map-iframe-container">
      <div
        id="map-container"
        ref={mapContainerRef}
        className="absolute inset-0 h-full w-full"
      />

      <MapProvider
        mapContainerRef={mapContainerRef}
        initialViewState={{
          // New York City coordinates
          longitude: -73.935242,
          latitude: 40.730610,
          zoom: 11,
        }}
      >
        <RealTimeMarkersPusher />
      </MapProvider>
    </div>
  );
}
