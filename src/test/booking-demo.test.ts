import { describe, expect, it } from "vitest";

import {
  getAvailabilityState,
  matchesTimeFilter,
  validateGuestDetails,
  type GuestDetails,
} from "@/lib/booking-demo";

const validGuest: GuestDetails = {
  fullName: "Maya Guest",
  email: "maya@example.com",
  phone: "+62 812 3456 7890",
  requests: "",
};

describe("sample booking availability", () => {
  it("shows open slots on a regular sample date", () => {
    expect(getAvailabilityState(2, "2026-12-18")).toBe("available");
  });

  it("distinguishes a sold-out sample service", () => {
    expect(getAvailabilityState(2, "2026-12-20")).toBe("sold-out");
  });

  it("explains when a sample event runs on a different date", () => {
    expect(getAvailabilityState(2, "2026-12-25")).toBe("event-other-date");
  });

  it("routes parties above ten to a group enquiry", () => {
    expect(getAvailabilityState(11, "2026-12-18")).toBe("party-too-large");
  });

  it("filters sample arrivals into early and later times", () => {
    expect(matchesTimeFilter("18:30", "early")).toBe(true);
    expect(matchesTimeFilter("19:00", "early")).toBe(false);
    expect(matchesTimeFilter("19:00", "late")).toBe(true);
  });
});

describe("sample guest detail validation", () => {
  it("accepts complete guest contact details", () => {
    expect(validateGuestDetails(validGuest)).toEqual({});
  });

  it("requires a name, valid email and usable phone number before confirmation", () => {
    expect(validateGuestDetails({ ...validGuest, fullName: "", email: "nope", phone: "123" })).toEqual({
      fullName: "Please enter your name.",
      email: "Enter a valid email address.",
      phone: "Enter a phone number with at least 7 digits.",
    });
  });
});