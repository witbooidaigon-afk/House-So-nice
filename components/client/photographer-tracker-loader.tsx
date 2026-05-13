"use client";

import nextDynamic from "next/dynamic";

const PhotographerTracker = nextDynamic(
  () => import("./photographer-tracker"),
  { ssr: false }
);

type Props = {
  bookingId: string;
  initialShoot: {
    status: string;
    photographer_lat: number | null;
    photographer_lng: number | null;
  } | null;
};

export default function PhotographerTrackerLoader(props: Props) {
  return <PhotographerTracker {...props} />;
}
