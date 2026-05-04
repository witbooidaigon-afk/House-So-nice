export type BookingStatus =
  | "pending"
  | "pending_payment"
  | "confirmed"
  | "assigned"
  | "in_progress"
  | "delivered"
  | "cancelled";

export type PaymentStatus =
  | "unpaid"
  | "initiated"
  | "paid"
  | "failed"
  | "cancelled"
  | "refunded";

export type CancellationStatus = "requested" | "approved" | "rejected" | null;

export type RefundStatus = "requested" | "approved" | "rejected" | "refunded";

export type UserRole = "client" | "photographer" | "admin";

export interface Profile {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  role: UserRole;
  created_at: string;
}

export interface Booking {
  id: string;
  // Legacy form fields (kept for mobile compat)
  property_address: string | null;
  property_type: string | null;
  timing_preference: string | null;
  client_name: string | null;
  client_email: string | null;
  add_ons: string[];
  notes: string | null;
  submitted_at: string;
  reviewed: boolean;
  // Payment + status fields
  client_id: string | null;
  photographer_id: string | null;
  service_name: string;
  amount_cents: number;
  currency: string;
  preferred_date: string | null;
  preferred_time: string | null;
  booking_status: BookingStatus;
  payment_status: PaymentStatus;
  payfast_payment_id: string | null;
  payfast_m_payment_id: string | null;
  cancellation_status: CancellationStatus;
  updated_at: string;
}

export interface Payment {
  id: string;
  booking_id: string;
  provider: string;
  amount_cents: number;
  status: PaymentStatus;
  merchant_reference: string | null;
  provider_reference: string | null;
  raw_itn: Record<string, unknown> | null;
  created_at: string;
}

export interface RefundRequest {
  id: string;
  booking_id: string;
  client_id: string;
  reason: string;
  status: RefundStatus;
  admin_notes: string | null;
  created_at: string;
}

export interface BookingEvent {
  id: string;
  booking_id: string;
  actor_id: string | null;
  event_type: string;
  message: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

export interface PhotographerLocation {
  id: string;
  photographer_id: string | null;
  booking_id: string | null;
  lat: number;
  lng: number;
  heading: number | null;
  speed: number | null;
  created_at: string;
}
