import { create } from "zustand";

import { supabase } from "@/lib/supabase";
import {
  buildShootTitleFromBooking,
  extractScheduledFor,
  getDefaultStageDetail,
  getNextStatus,
  resolveStageDetailForStatusTransition,
  sanitizeTextArray,
  type BookingRecord,
  type ShootRecord,
  type ShootStatus,
} from "@/types/domain";

let shootsChannelActive = false;
let bookingsChannelActive = false;

function sortShoots(shoots: ShootRecord[]) {
  return [...shoots].sort((left, right) => {
    const leftDate = left.scheduled_for ? new Date(left.scheduled_for).valueOf() : Number.MAX_SAFE_INTEGER;
    const rightDate = right.scheduled_for ? new Date(right.scheduled_for).valueOf() : Number.MAX_SAFE_INTEGER;

    if (leftDate === rightDate) {
      return (left.property_address ?? "").localeCompare(right.property_address ?? "");
    }

    return leftDate - rightDate;
  });
}

function sortBookings(bookings: BookingRecord[]) {
  return [...bookings].sort((left, right) => {
    const leftDate = left.submitted_at ? new Date(left.submitted_at).valueOf() : 0;
    const rightDate = right.submitted_at ? new Date(right.submitted_at).valueOf() : 0;

    return rightDate - leftDate;
  });
}

function mergeById<T extends { id: string }>(items: T[], incoming: T) {
  const existingIndex = items.findIndex((item) => item.id === incoming.id);

  if (existingIndex === -1) {
    return [...items, incoming];
  }

  const nextItems = [...items];
  nextItems[existingIndex] = incoming;
  return nextItems;
}

function removeById<T extends { id: string }>(items: T[], id: string) {
  return items.filter((item) => item.id !== id);
}

function getLocalDayRange() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  return {
    start: start.toISOString(),
    end: end.toISOString(),
  };
}

type ShootStore = {
  shoots: ShootRecord[];
  bookings: BookingRecord[];
  isShootsLoading: boolean;
  isBookingsLoading: boolean;
  initializeRealtime: () => void;
  fetchTodayShoots: () => Promise<void>;
  fetchPendingBookings: () => Promise<void>;
  fetchShootById: (id: string) => Promise<ShootRecord | null>;
  getShootById: (id: string) => ShootRecord | undefined;
  createShoot: (payload: Partial<ShootRecord> & { title: string; property_address: string }) => Promise<ShootRecord>;
  updateShoot: (
    id: string,
    updates: Partial<ShootRecord>,
    options?: { optimistic?: boolean }
  ) => Promise<ShootRecord>;
  advanceShootStatus: (id: string) => Promise<ShootRecord>;
  createShootFromBooking: (booking: BookingRecord) => Promise<ShootRecord>;
  dismissBooking: (bookingId: string) => Promise<void>;
};

export const useShootStore = create<ShootStore>((set, get) => ({
  shoots: [],
  bookings: [],
  isShootsLoading: false,
  isBookingsLoading: false,

  initializeRealtime() {
    if (!shootsChannelActive) {
      supabase
        .channel("mobile-shoots")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "shoots" },
          (payload) => {
            if (payload.eventType === "DELETE") {
              set((state) => ({
                shoots: removeById(state.shoots, String(payload.old.id)),
              }));
              return;
            }

            const incomingShoot = payload.new as ShootRecord;

            set((state) => ({
              shoots: sortShoots(mergeById(state.shoots, incomingShoot)),
            }));
          }
        )
        .subscribe();

      shootsChannelActive = true;
    }

    if (!bookingsChannelActive) {
      supabase
        .channel("mobile-bookings")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "bookings" },
          (payload) => {
            if (payload.eventType === "DELETE") {
              set((state) => ({
                bookings: removeById(state.bookings, String(payload.old.id)),
              }));
              return;
            }

            const incomingBooking = payload.new as BookingRecord;

            if (incomingBooking.reviewed) {
              set((state) => ({
                bookings: removeById(state.bookings, incomingBooking.id),
              }));
              return;
            }

            set((state) => ({
              bookings: sortBookings(mergeById(state.bookings, incomingBooking)),
            }));
          }
        )
        .subscribe();

      bookingsChannelActive = true;
    }
  },

  async fetchTodayShoots() {
    set({ isShootsLoading: true });

    const { start, end } = getLocalDayRange();
    const { data, error } = await supabase
      .from("shoots")
      .select("*")
      .gte("scheduled_for", start)
      .lt("scheduled_for", end)
      .order("scheduled_for", { ascending: true });

    set({ isShootsLoading: false });

    if (error) {
      throw error;
    }

    set({
      shoots: sortShoots((data ?? []) as ShootRecord[]),
    });
  },

  async fetchPendingBookings() {
    set({ isBookingsLoading: true });

    const { data, error } = await supabase
      .from("bookings")
      .select("*")
      .eq("reviewed", false)
      .order("submitted_at", { ascending: false });

    set({ isBookingsLoading: false });

    if (error) {
      throw error;
    }

    set({
      bookings: sortBookings((data ?? []) as BookingRecord[]),
    });
  },

  async fetchShootById(id) {
    const localShoot = get().shoots.find((shoot) => shoot.id === id);

    if (localShoot) {
      return localShoot;
    }

    const { data, error } = await supabase.from("shoots").select("*").eq("id", id).maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      return null;
    }

    const incomingShoot = data as ShootRecord;

    set((state) => ({
      shoots: sortShoots(mergeById(state.shoots, incomingShoot)),
    }));

    return incomingShoot;
  },

  getShootById(id) {
    return get().shoots.find((shoot) => shoot.id === id);
  },

  async createShoot(payload) {
    const insertPayload = {
      title: payload.title,
      property_address: payload.property_address,
      location_suburb: payload.location_suburb ?? null,
      client_name: payload.client_name ?? null,
      client_email: payload.client_email ?? null,
      scheduled_for: payload.scheduled_for ?? new Date().toISOString(),
      status: (payload.status ?? "pending") as ShootStatus,
      stage_detail: payload.stage_detail ?? getDefaultStageDetail((payload.status ?? "pending") as ShootStatus),
      image_url: payload.image_url ?? null,
      booking_id: payload.booking_id ?? null,
      property_type: payload.property_type ?? null,
      timing_preference: payload.timing_preference ?? null,
      add_ons: sanitizeTextArray(payload.add_ons),
      notes: payload.notes ?? null,
    };

    const { data, error } = await supabase.from("shoots").insert(insertPayload).select("*").single();

    if (error) {
      throw error;
    }

    const createdShoot = data as ShootRecord;

    set((state) => ({
      shoots: sortShoots(mergeById(state.shoots, createdShoot)),
    }));

    return createdShoot;
  },

  async updateShoot(id, updates, options) {
    const currentShoot = get().shoots.find((shoot) => shoot.id === id);

    if (options?.optimistic && currentShoot) {
      const optimisticShoot = {
        ...currentShoot,
        ...updates,
        updated_at: new Date().toISOString(),
      };

      set((state) => ({
        shoots: sortShoots(mergeById(state.shoots, optimisticShoot as ShootRecord)),
      }));
    }

    const { data, error } = await supabase
      .from("shoots")
      .update({
        ...updates,
        add_ons: updates.add_ons ? sanitizeTextArray(updates.add_ons) : undefined,
      })
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      if (options?.optimistic && currentShoot) {
        set((state) => ({
          shoots: sortShoots(mergeById(state.shoots, currentShoot)),
        }));
      }

      throw error;
    }

    const updatedShoot = data as ShootRecord;

    set((state) => ({
      shoots: sortShoots(mergeById(state.shoots, updatedShoot)),
    }));

    return updatedShoot;
  },

  async advanceShootStatus(id) {
    const currentShoot = get().shoots.find((shoot) => shoot.id === id);

    if (!currentShoot) {
      throw new Error("Shoot not found.");
    }

    const nextStatus = getNextStatus(currentShoot.status);

    if (!nextStatus) {
      return currentShoot;
    }

    return get().updateShoot(
      id,
      {
        status: nextStatus,
        stage_detail: resolveStageDetailForStatusTransition(
          currentShoot.status,
          currentShoot.stage_detail
        ),
      },
      { optimistic: true }
    );
  },

  async createShootFromBooking(booking) {
    const createdShoot = await get().createShoot({
      title: buildShootTitleFromBooking(booking),
      property_address: booking.property_address ?? "Property address pending",
      location_suburb: booking.property_address?.split(",").at(-1)?.trim() ?? null,
      client_name: booking.client_name ?? null,
      client_email: booking.client_email ?? null,
      scheduled_for: extractScheduledFor(booking.timing_preference) ?? new Date().toISOString(),
      status: "pending",
      stage_detail: "Imported from a new website booking.",
      booking_id: booking.id,
      property_type: booking.property_type ?? null,
      timing_preference: booking.timing_preference ?? null,
      add_ons: booking.add_ons ?? [],
      notes: booking.notes ?? null,
    });

    const { error } = await supabase
      .from("bookings")
      .update({ reviewed: true })
      .eq("id", booking.id);

    if (error) {
      throw error;
    }

    set((state) => ({
      bookings: removeById(state.bookings, booking.id),
    }));

    return createdShoot;
  },

  async dismissBooking(bookingId) {
    const { error } = await supabase
      .from("bookings")
      .update({ reviewed: true })
      .eq("id", bookingId);

    if (error) {
      throw error;
    }

    set((state) => ({
      bookings: removeById(state.bookings, bookingId),
    }));
  },
}));
