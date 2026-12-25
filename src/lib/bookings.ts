/**
 * Booking data layer. Each function works against Supabase when it is
 * configured, and falls back to safe demo behavior otherwise, so the UI is
 * identical in both modes.
 */
import { getSupabase } from "./supabase";

export type CreateBookingInput = {
  restaurant: string;
  prefix: string;
  areaName: string;
  areaLabel: string;
  kind: string;
  date: string;
  time: string;
  party: number;
  fullName: string;
  email: string;
  phone: string;
  requests: string;
};

export type BookingResult = {
  reference: string;
  /** true when the booking was written to the database. */
  persisted: boolean;
};

/**
 * Create a reservation. With Supabase configured this calls the create_booking
 * RPC (which stores the guest + booking); otherwise it returns a demo
 * reference without saving anything.
 */
export async function createBooking(input: CreateBookingInput): Promise<BookingResult> {
  const supabase = getSupabase();
  if (!supabase) {
    return { reference: `${input.prefix}-DEMO-2412`, persisted: false };
  }

  const { data, error } = await supabase.rpc("create_booking", {
    p_restaurant: input.restaurant,
    p_prefix: input.prefix,
    p_area_name: input.areaName,
    p_area_label: input.areaLabel,
    p_kind: input.kind,
    p_date: input.date,
    p_time: input.time,
    p_party: input.party,
    p_full_name: input.fullName,
    p_email: input.email,
    p_phone: input.phone,
    p_requests: input.requests,
  });

  if (error) throw new Error(error.message);
  const row = Array.isArray(data) ? data[0] : data;
  return { reference: row?.reference ?? `${input.prefix}-PENDING`, persisted: true };
}

/**
 * The set of already-booked slots for a restaurant on a date, as
 * "<area>|<time>" keys (e.g. "Sushi counter|19:00"). Empty in demo mode or on
 * any error — availability lookups must never break the page.
 */
export async function getTakenSlots(restaurant: string, date: string): Promise<Set<string>> {
  const supabase = getSupabase();
  if (!supabase) return new Set();

  const { data, error } = await supabase.rpc("get_taken_slots", {
    p_restaurant: restaurant,
    p_date: date,
  });

  if (error || !data) return new Set();
  return new Set(data.map((row) => `${row.area_name}|${row.booking_time}`));
}
