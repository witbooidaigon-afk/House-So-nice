"use client";

import { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, useMap } from "react-leaflet";
import L from "leaflet";

import { createSupabaseBrowserClient } from "@/lib/supabase-browser";

type ShootLocation = {
  status: string;
  photographer_lat: number | null;
  photographer_lng: number | null;
};

type Props = {
  bookingId: string;
  initialShoot: ShootLocation | null;
};

const ACTIVE_STATUSES = ["travelling", "on_site"];

function cameraIcon() {
  return L.divIcon({
    html: `
      <div style="
        width:44px;height:44px;
        background:#00bfff;
        border-radius:50%;
        border:3px solid #fff;
        box-shadow:0 2px 8px rgba(0,0,0,0.3);
        display:flex;align-items:center;justify-content:center;
        font-size:22px;line-height:1;
      ">📷</div>`,
    className: "",
    iconSize: [44, 44],
    iconAnchor: [22, 22],
  });
}

function MovingMarker({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  const markerRef = useRef<L.Marker | null>(null);

  useEffect(() => {
    if (!markerRef.current) {
      markerRef.current = L.marker([lat, lng], { icon: cameraIcon() }).addTo(map);
    } else {
      markerRef.current.setLatLng([lat, lng]);
    }
    map.panTo([lat, lng], { animate: true, duration: 1 });
  }, [lat, lng, map]);

  useEffect(() => {
    return () => {
      markerRef.current?.remove();
    };
  }, [map]);

  return null;
}

export default function PhotographerTracker({ bookingId, initialShoot }: Props) {
  const [shoot, setShoot] = useState<ShootLocation | null>(initialShoot);

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();

    const channel = supabase
      .channel(`shoot-tracking-${bookingId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "shoots",
          filter: `booking_id=eq.${bookingId}`,
        },
        (payload: { new: ShootLocation }) => {
          setShoot(payload.new);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [bookingId]);

  if (!shoot || !ACTIVE_STATUSES.includes(shoot.status)) return null;

  const isTravelling = shoot.status === "travelling";
  const hasLocation = shoot.photographer_lat != null && shoot.photographer_lng != null;

  return (
    <section className="mb-10">
      <h2 className="mb-4 text-[10px] font-bold uppercase tracking-[0.3em] text-on-surface-variant">
        Track My Photographer
      </h2>

      <div
        className={`mb-3 flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold ${
          isTravelling
            ? "bg-amber-50 text-amber-700 border border-amber-200"
            : "bg-emerald-50 text-emerald-700 border border-emerald-200"
        }`}
      >
        <span className="text-base">{isTravelling ? "🚗" : "📍"}</span>
        {isTravelling ? "Photographer is on the way!" : "Photographer has arrived!"}
        {hasLocation && (
          <span className="ml-auto text-xs font-normal opacity-70">Live</span>
        )}
      </div>

      {!hasLocation ? (
        <div className="flex h-40 items-center justify-center rounded-2xl border border-outline bg-surface-container text-sm text-on-surface-variant">
          Waiting for live location…
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-outline" style={{ height: 320 }}>
          <MapContainer
            center={[shoot.photographer_lat!, shoot.photographer_lng!]}
            zoom={14}
            style={{ height: "100%", width: "100%" }}
            zoomControl={false}
            attributionControl={false}
          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <MovingMarker
              lat={shoot.photographer_lat!}
              lng={shoot.photographer_lng!}
            />
          </MapContainer>
        </div>
      )}
    </section>
  );
}
