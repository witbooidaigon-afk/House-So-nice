export type TrackingShootStatus =
  | "pending"
  | "confirmed"
  | "travelling"
  | "on_site"
  | "shooting"
  | "editing"
  | "delivered"
  | "cancelled";

export type TrackingShoot = {
  id: string;
  title: string;
  property_address: string;
  location_suburb: string | null;
  status: TrackingShootStatus;
  stage_detail: string | null;
  photographer_lat: number | null;
  photographer_lng: number | null;
  location_updated_at: string | null;
  image_url: string | null;
  updated_at: string | null;
  scheduled_for?: string | null;
};

export type TrackingCard = {
  id: string;
  project: string;
  title: string;
  location: string;
  status: string;
  detail: string;
  image: string;
  tone: "primary" | "muted";
  locationState?: string;
  locationUpdatedLabel?: string;
  locationCoordinates?: string;
  locationHref?: string;
};

export type RecentCompletionCard = {
  id: string;
  title: string;
  when: string;
  image: string;
};

export const ACTIVE_TRACKING_STATUSES: TrackingShootStatus[] = [
  "travelling",
  "on_site",
  "shooting",
  "editing",
];

const statusLabels: Record<TrackingShootStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  travelling: "Travelling",
  on_site: "On Site",
  shooting: "Shooting",
  editing: "Editing",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const projectLabels: Record<TrackingShootStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  travelling: "Travelling",
  on_site: "On Site",
  shooting: "Live Capture",
  editing: "Editing",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const defaultDetails: Record<TrackingShootStatus, string> = {
  pending: "Waiting for photographer confirmation.",
  confirmed: "Shoot confirmed and queued.",
  travelling: "The photographer is on the way to the property.",
  on_site: "The photographer has arrived on site.",
  shooting: "The property is being photographed now.",
  editing: "Images are moving through the edit workflow.",
  delivered: "Media has been delivered.",
  cancelled: "This shoot has been cancelled.",
};

function toCoordinate(value: number | null | undefined) {
  if (value === null || value === undefined) {
    return null;
  }

  const numeric = Number(value);

  return Number.isFinite(numeric) ? numeric : null;
}

function formatLocationActivity(value: string | null | undefined, hasLiveLocation: boolean) {
  if (!value) {
    return hasLiveLocation ? "Awaiting GPS update" : "No location shared";
  }

  const date = new Date(value);

  if (Number.isNaN(date.valueOf())) {
    return hasLiveLocation ? "Awaiting GPS update" : "No location shared";
  }

  const diffMs = Date.now() - date.valueOf();
  const diffMinutes = Math.round(Math.abs(diffMs) / 60000);

  if (diffMinutes < 1) {
    return hasLiveLocation ? "Updated just now" : "Location off just now";
  }

  if (diffMinutes < 60) {
    return hasLiveLocation
      ? `Updated ${diffMinutes} min ago`
      : `Location off ${diffMinutes} min ago`;
  }

  const diffHours = Math.round(diffMinutes / 60);

  if (diffHours < 24) {
    return hasLiveLocation
      ? `Updated ${diffHours} hr ago`
      : `Location off ${diffHours} hr ago`;
  }

  return `${hasLiveLocation ? "Updated" : "Location off"} ${new Intl.DateTimeFormat("en-ZA", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date)}`;
}

function buildLocationHref(latitude: number, longitude: number) {
  return `https://www.google.com/maps?q=${latitude},${longitude}`;
}

function formatCompletionTimestamp(value: string | null | undefined) {
  if (!value) {
    return "Delivered recently";
  }

  const date = new Date(value);

  if (Number.isNaN(date.valueOf())) {
    return "Delivered recently";
  }

  return `Delivered ${new Intl.DateTimeFormat("en-ZA", {
    month: "short",
    day: "numeric",
  }).format(date)}`;
}

export function toTrackingCard(shoot: TrackingShoot, fallbackImage: string): TrackingCard {
  const latitude = toCoordinate(shoot.photographer_lat);
  const longitude = toCoordinate(shoot.photographer_lng);
  const hasLiveLocation = latitude !== null && longitude !== null;

  return {
    id: shoot.id,
    project: projectLabels[shoot.status],
    title: shoot.title,
    location: shoot.property_address,
    status: statusLabels[shoot.status],
    detail: shoot.stage_detail?.trim() || defaultDetails[shoot.status],
    image: shoot.image_url || fallbackImage,
    tone: shoot.status === "editing" ? "muted" : "primary",
    locationState: hasLiveLocation ? "Live location on" : "Location sharing off",
    locationUpdatedLabel: formatLocationActivity(shoot.location_updated_at, hasLiveLocation),
    locationCoordinates:
      hasLiveLocation && latitude !== null && longitude !== null
        ? `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`
        : undefined,
    locationHref:
      hasLiveLocation && latitude !== null && longitude !== null
        ? buildLocationHref(latitude, longitude)
        : undefined,
  };
}

export function toRecentCompletionCard(
  shoot: TrackingShoot,
  fallbackImage: string
): RecentCompletionCard {
  return {
    id: shoot.id,
    title: shoot.title,
    when: formatCompletionTimestamp(shoot.updated_at),
    image: shoot.image_url || fallbackImage,
  };
}
