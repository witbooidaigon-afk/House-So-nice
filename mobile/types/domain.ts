export const shootStatuses = [
  "pending",
  "confirmed",
  "travelling",
  "on_site",
  "shooting",
  "editing",
  "delivered",
  "cancelled",
] as const;

export type ShootStatus = (typeof shootStatuses)[number];

export type ShootRecord = {
  id: string;
  title: string;
  property_address: string;
  location_suburb: string | null;
  client_name: string | null;
  client_email: string | null;
  booked_at: string | null;
  scheduled_for: string | null;
  status: ShootStatus;
  stage_detail: string | null;
  photographer_lat: number | null;
  photographer_lng: number | null;
  location_updated_at: string | null;
  image_url: string | null;
  booking_id: string | null;
  property_type: string | null;
  timing_preference: string | null;
  add_ons: string[] | null;
  notes: string | null;
  created_at: string | null;
  updated_at: string | null;
};

export type BookingRecord = {
  id: string;
  property_address: string | null;
  property_type: string | null;
  timing_preference: string | null;
  client_name: string | null;
  client_email: string | null;
  add_ons: string[] | null;
  notes: string | null;
  submitted_at: string | null;
  reviewed: boolean;
  booking_status: string | null;
  payment_status: string | null;
  amount_cents: number | null;
  preferred_date: string | null;
  preferred_time: string | null;
  service_name: string | null;
};

export type PhotographerConfigRecord = {
  id: number;
  push_token: string | null;
  updated_at: string | null;
};

export const activeShootStatuses: ShootStatus[] = [
  "travelling",
  "on_site",
  "shooting",
  "editing",
];

const statusLabels: Record<ShootStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  travelling: "Travelling",
  on_site: "On Site",
  shooting: "Shooting",
  editing: "Editing",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const defaultStageDetails: Record<ShootStatus, string> = {
  pending: "Awaiting photographer confirmation.",
  confirmed: "Shoot confirmed and queued for the day.",
  travelling: "Travelling to the property now.",
  on_site: "On site and preparing the property.",
  shooting: "Capturing the property right now.",
  editing: "Images are in post-production.",
  delivered: "Media delivered to the client.",
  cancelled: "This shoot was cancelled.",
};

const systemGeneratedStageDetails = new Set([
  ...Object.values(defaultStageDetails),
  "Imported from a new website booking.",
  "New shoot created from the field.",
]);

const nextStatusMap: Record<ShootStatus, ShootStatus | null> = {
  pending: "confirmed",
  confirmed: "travelling",
  travelling: "on_site",
  on_site: "shooting",
  shooting: "editing",
  editing: "delivered",
  delivered: null,
  cancelled: null,
};

const actionLabels: Partial<Record<ShootStatus, string>> = {
  pending: "Confirm Shoot",
  confirmed: "Start Travelling",
  travelling: "Arrived On Site",
  on_site: "Begin Shooting",
  shooting: "Start Editing",
  editing: "Mark Delivered",
};

export function formatStatusLabel(status: ShootStatus) {
  return statusLabels[status];
}

export function getDefaultStageDetail(status: ShootStatus) {
  return defaultStageDetails[status];
}

export function resolveStageDetailForStatusTransition(
  currentStatus: ShootStatus,
  currentStageDetail: string | null | undefined
) {
  const nextStatus = getNextStatus(currentStatus);

  if (!nextStatus) {
    return currentStageDetail ?? null;
  }

  const trimmedDetail = currentStageDetail?.trim() ?? "";

  if (!trimmedDetail || systemGeneratedStageDetails.has(trimmedDetail)) {
    return getDefaultStageDetail(nextStatus);
  }

  return trimmedDetail;
}

export function getNextStatus(status: ShootStatus) {
  return nextStatusMap[status];
}

export function getActionLabel(status: ShootStatus) {
  return actionLabels[status] ?? null;
}

export function canBroadcastLocation(status: ShootStatus) {
  return status === "travelling" || status === "on_site";
}

export function formatDateTime(value: string | null | undefined, fallback = "Not scheduled") {
  if (!value) {
    return fallback;
  }

  const date = new Date(value);

  if (Number.isNaN(date.valueOf())) {
    return fallback;
  }

  return new Intl.DateTimeFormat("en-ZA", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function formatTime(value: string | null | undefined, fallback = "Time TBD") {
  if (!value) {
    return fallback;
  }

  const date = new Date(value);

  if (Number.isNaN(date.valueOf())) {
    return fallback;
  }

  return new Intl.DateTimeFormat("en-ZA", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function buildShootTitleFromBooking(booking: BookingRecord) {
  return booking.property_type ? `${booking.property_type} shoot` : "Property shoot";
}

export function extractScheduledFor(timingPreference: string | null | undefined) {
  if (!timingPreference) {
    return null;
  }

  const match = timingPreference.match(/(\d{4}-\d{2}-\d{2})(?:[ T](\d{2}:\d{2}))?/);

  if (!match) {
    return null;
  }

  const isoCandidate = `${match[1]}T${match[2] ?? "09:00"}:00`;
  const date = new Date(isoCandidate);

  if (Number.isNaN(date.valueOf())) {
    return null;
  }

  return date.toISOString();
}

export function sanitizeTextArray(value: unknown) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter(Boolean);
}
