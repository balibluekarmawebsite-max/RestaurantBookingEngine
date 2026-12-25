/**
 * Staff (extranet) data layer. These calls require an authenticated Supabase
 * session — Row-Level Security only lets signed-in staff read guest data and
 * update bookings. Guests booking from the public site never hit these.
 */
import { getSupabase } from "./supabase";

export type BookingStatus = "confirmed" | "seated" | "pending" | "cancelled";

export type StaffReservation = {
  id: string;
  reference: string;
  areaName: string;
  areaLabel: string;
  time: string;
  partySize: number;
  status: BookingStatus;
  guest: {
    fullName: string;
    email: string;
    phone: string;
    requests: string | null;
  } | null;
};

/** All reservations for a restaurant on a given date (YYYY-MM-DD), by time. */
export async function listReservations(
  restaurant: string,
  date: string,
): Promise<StaffReservation[]> {
  const supabase = getSupabase();
  if (!supabase) return [];

  const { data: bookings, error } = await supabase
    .from("bookings")
    .select("id, reference, area_name, area_label, booking_time, party_size, status, guest_id")
    .eq("restaurant_id", restaurant)
    .eq("booking_date", date)
    .order("booking_time", { ascending: true });
  if (error) throw new Error(error.message);

  const rows = bookings ?? [];
  const guestIds = [...new Set(rows.map((row) => row.guest_id))];

  const guestsById = new Map<
    string,
    { fullName: string; email: string; phone: string; requests: string | null }
  >();
  if (guestIds.length > 0) {
    const { data: guests, error: guestError } = await supabase
      .from("guests")
      .select("id, full_name, email, phone, requests")
      .in("id", guestIds);
    if (guestError) throw new Error(guestError.message);
    for (const guest of guests ?? []) {
      guestsById.set(guest.id, {
        fullName: guest.full_name,
        email: guest.email,
        phone: guest.phone,
        requests: guest.requests,
      });
    }
  }

  return rows.map((row) => ({
    id: row.id,
    reference: row.reference,
    areaName: row.area_name,
    areaLabel: row.area_label,
    time: row.booking_time,
    partySize: row.party_size,
    status: row.status,
    guest: guestsById.get(row.guest_id) ?? null,
  }));
}

/** Change a booking's status (confirm / seat / cancel). */
export async function updateBookingStatus(id: string, status: BookingStatus): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) return;
  const { error } = await supabase.from("bookings").update({ status }).eq("id", id);
  if (error) throw new Error(error.message);
}
