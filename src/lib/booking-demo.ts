export type BookingDemoState = "available" | "sold-out" | "event-other-date" | "party-too-large";

export type GuestDetails = {
  fullName: string;
  email: string;
  phone: string;
  requests: string;
};

export type GuestDetailsErrors = Partial<Record<"fullName" | "email" | "phone", string>>;

export type DemoSlot = {
  time: string;
  offer?: string;
  available?: boolean;
};

export type DemoSlotGroup = {
  area: string;
  service: string;
  note: string;
  slots: DemoSlot[];
};

export const demoSlotGroups: DemoSlotGroup[] = [
  {
    area: "Main dining",
    service: "Garden room",
    note: "An open-air table among the palms.",
    slots: [
      { time: "17:00" },
      { time: "17:30" },
      { time: "18:00", offer: "Sample welcome drink" },
      { time: "18:30" },
      { time: "19:00" },
      { time: "19:30", offer: "Sample welcome drink" },
      { time: "20:00" },
      { time: "20:30" },
      { time: "21:00", available: false },
    ],
  },
  {
    area: "Terrace",
    service: "Sunset seating",
    note: "A relaxed setting for the last light of day.",
    slots: [
      { time: "17:15" },
      { time: "17:45" },
      { time: "18:15", offer: "Sample welcome drink" },
      { time: "18:45" },
      { time: "19:15" },
      { time: "19:45" },
      { time: "20:15" },
      { time: "20:45" },
    ],
  },
];

export function getAvailabilityState(guests: number, date: string): BookingDemoState {
  if (guests > 10) return "party-too-large";
  if (date === "2026-12-20") return "sold-out";
  if (date === "2026-12-25") return "event-other-date";
  return "available";
}

export function matchesTimeFilter(time: string, filter: string): boolean {
  if (filter === "early") return Number(time.slice(0, 2)) < 19;
  if (filter === "late") return Number(time.slice(0, 2)) >= 19;
  return true;
}

export function validateGuestDetails(details: GuestDetails): GuestDetailsErrors {
  const errors: GuestDetailsErrors = {};
  if (!details.fullName.trim()) errors.fullName = "Please enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email.trim())) {
    errors.email = "Enter a valid email address.";
  }
  if (details.phone.replace(/\D/g, "").length < 7) {
    errors.phone = "Enter a phone number with at least 7 digits.";
  }
  return errors;
}

export function formatDemoDate(date: string): string {
  const parts = date.split("-").map(Number);
  const year = parts[0];
  const month = parts[1];
  const day = parts[2];
  if (year === undefined || month === undefined || day === undefined) return date;
  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (Number.isNaN(parsed.getTime())) return date;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    weekday: "short",
    timeZone: "UTC",
  }).format(parsed);
}
