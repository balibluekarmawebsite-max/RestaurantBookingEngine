import { Link } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, Check, Clock3, MapPin, Users, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";

import {
  formatDemoDate,
  getAvailabilityState,
  matchesTimeFilter,
  validateGuestDetails,
  type BookingDemoState,
  type GuestDetails,
  type GuestDetailsErrors,
} from "../../lib/booking-demo";
import { createBooking, getTakenSlots } from "../../lib/bookings";
import type { Restaurant, RestaurantExperience } from "../../lib/restaurants";
import { isSupabaseConfigured } from "../../lib/supabase";

export const DEFAULT_DATE = "2026-12-18";
export const SAMPLE_DATES = [
  "2026-12-18",
  "2026-12-19",
  "2026-12-20",
  "2026-12-21",
  "2026-12-22",
  "2026-12-23",
  "2026-12-24",
  "2026-12-25",
];

export type BookingSearch = {
  guests: number;
  date: string;
  tab: string;
  time: string;
};

const emptyGuestDetails: GuestDetails = {
  fullName: "",
  email: "",
  phone: "",
  requests: "",
};

export function BookingExperience({
  restaurant,
  search,
  updateSearch,
}: {
  restaurant: Restaurant;
  search: BookingSearch;
  updateSearch: (patch: Partial<BookingSearch>) => void;
}) {
  const resultsRef = useRef<HTMLElement>(null);
  const [selectedSlot, setSelectedSlot] = useState<{
    time: string;
    place: string;
    kind: string;
    areaName: string;
  } | null>(null);
  const [expandedExperience, setExpandedExperience] = useState<string | null>(null);
  const [menuExperience, setMenuExperience] = useState<RestaurantExperience | null>(null);
  const [guestDetails, setGuestDetails] = useState<GuestDetails>(emptyGuestDetails);
  const [detailErrors, setDetailErrors] = useState<GuestDetailsErrors>({});
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [takenSlots, setTakenSlots] = useState<Set<string>>(new Set());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [reference, setReference] = useState(`${restaurant.referencePrefix}-DEMO-2412`);
  const [persisted, setPersisted] = useState(false);

  const date = SAMPLE_DATES.includes(search.date) ? search.date : DEFAULT_DATE;
  const guests = Number.isFinite(search.guests) ? Math.min(12, Math.max(1, search.guests)) : 2;
  const activeTab = search.tab === "experiences" ? "experiences" : "reservations";
  const timeFilter = ["early", "late"].includes(search.time) ? search.time : "all";
  const availability = getAvailabilityState(guests, date);
  const prettyDate = formatDemoDate(date);

  // Load already-booked slots for this restaurant + date (live mode only).
  useEffect(() => {
    if (!isSupabaseConfigured) {
      setTakenSlots(new Set());
      return;
    }
    let active = true;
    void getTakenSlots(restaurant.slug, date).then((taken) => {
      if (active) setTakenSlots(taken);
    });
    return () => {
      active = false;
    };
  }, [restaurant.slug, date]);

  function scrollToResults() {
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function chooseDate(nextDate: string) {
    setSelectedSlot(null);
    setIsConfirmed(false);
    updateSearch({ date: nextDate });
  }

  function chooseGuests(nextGuests: number) {
    setSelectedSlot(null);
    setIsConfirmed(false);
    updateSearch({ guests: nextGuests });
  }

  function chooseSlot(time: string, place: string, kind: string, areaName: string) {
    setSelectedSlot({ time, place, kind, areaName });
    setIsConfirmed(false);
    setSubmitError(null);
    setDetailErrors({});
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    scrollToResults();
  }

  function updateGuest<K extends keyof GuestDetails>(field: K, value: GuestDetails[K]) {
    setGuestDetails((current) => ({ ...current, [field]: value }));
  }

  async function confirmSampleBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const errors = validateGuestDetails(guestDetails);
    setDetailErrors(errors);
    if (Object.keys(errors).length > 0 || !selectedSlot) return;

    setSubmitError(null);
    setIsSubmitting(true);
    try {
      const result = await createBooking({
        restaurant: restaurant.slug,
        prefix: restaurant.referencePrefix,
        areaName: selectedSlot.areaName,
        areaLabel: selectedSlot.place,
        kind: selectedSlot.kind,
        date,
        time: selectedSlot.time,
        party: guests,
        fullName: guestDetails.fullName,
        email: guestDetails.email,
        phone: guestDetails.phone,
        requests: guestDetails.requests,
      });
      setReference(result.reference);
      setPersisted(result.persisted);
      setIsConfirmed(true);
      if (result.persisted) {
        void getTakenSlots(restaurant.slug, date).then(setTakenSlots);
      }
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Something went wrong saving your reservation. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function startOver() {
    setSelectedSlot(null);
    setGuestDetails(emptyGuestDetails);
    setDetailErrors({});
    setIsConfirmed(false);
    setSubmitError(null);
  }

  function availabilityCopy(state: BookingDemoState) {
    if (state === "sold-out") {
      return {
        title: "This date is fully booked",
        description:
          "There are no sample tables left for this date. Try a nearby day to see other options.",
      };
    }
    if (state === "event-other-date") {
      return {
        title: "This experience is on another date",
        description:
          "Our sample festive dining event is shown on a different date. Choose another day to browse regular reservations.",
      };
    }
    if (state === "party-too-large") {
      return {
        title: "Let's plan for your group",
        description:
          "Parties of more than ten need a little extra care. Reduce the party size to browse sample tables, or contact the restaurant about group dining.",
      };
    }
    return null;
  }

  const availabilityMessage = availabilityCopy(availability);

  return (
    <div className="site-shell">
      <header className="site-header">
        <Link to="/$restaurant" params={{ restaurant: restaurant.slug }} className="brand-lockup" aria-label={restaurant.displayName}>
          <img src={restaurant.logo} alt="" width="42" height="42" />
          <span className="brand-name">
            {restaurant.name.toUpperCase()}
            <small>{restaurant.cuisine.toUpperCase()}</small>
          </span>
        </Link>
        <div className="header-actions">
          <Link to="/" className="header-note">
            ← All restaurants
          </Link>
          <button className="text-link" type="button" onClick={scrollToResults}>
            FIND A TABLE
          </button>
        </div>
      </header>

      <main>
        <section className="hero content-width" aria-labelledby="page-title">
          <div className="hero-copy">
            <p className="eyebrow">{restaurant.heroEyebrow.toUpperCase()}</p>
            <h1 id="page-title">{restaurant.heroTitle}</h1>
            <p className="hero-description">{restaurant.heroDescription}</p>
            <button className="hero-link" type="button" onClick={scrollToResults}>
              FIND YOUR TABLE <ArrowRight aria-hidden="true" />
            </button>
            <p className="prototype-note">
              <span className="prototype-dot" aria-hidden="true" />
              {isSupabaseConfigured
                ? "Live booking · your reservation is saved when you confirm"
                : "Sample booking flow · no reservation is sent"}
            </p>
          </div>
          <div className="hero-photo">
            <img
              src={restaurant.heroImage}
              alt={`${restaurant.displayName} dining space`}
              width="2736"
              height="1536"
              fetchPriority="high"
            />
            <span className="photo-caption">{restaurant.photoCaption.toUpperCase()}</span>
          </div>
        </section>

        <div className="content-width">
          <div className="search-summary-mobile" aria-live="polite">
            <span>
              {guests} {guests === 1 ? "guest" : "guests"}
            </span>
            <span>{prettyDate}</span>
            <span>{timeFilter === "all" ? "Any time" : `${timeFilter} arrivals`}</span>
          </div>

          <form className="search-panel" onSubmit={handleSearch} aria-label="Search dining availability">
            <label className="search-field">
              <span className="field-label">
                <Users aria-hidden="true" /> PARTY SIZE
              </span>
              <select
                aria-label="Party size"
                value={guests}
                onChange={(event) => chooseGuests(Number(event.currentTarget.value))}
              >
                {Array.from({ length: 12 }, (_, index) => index + 1).map((count) => (
                  <option value={count} key={count}>
                    {count} {count === 1 ? "guest" : "guests"}
                  </option>
                ))}
              </select>
            </label>
            <label className="search-field">
              <span className="field-label">
                <CalendarDays aria-hidden="true" /> DATE
              </span>
              <input
                type="date"
                aria-label="Reservation date"
                value={date}
                onChange={(event) => {
                  if (event.currentTarget.value) chooseDate(event.currentTarget.value);
                }}
              />
            </label>
            <label className="search-field">
              <span className="field-label">
                <Clock3 aria-hidden="true" /> ARRIVAL TIME
              </span>
              <select
                aria-label="Arrival time"
                value={timeFilter}
                onChange={(event) => updateSearch({ time: event.currentTarget.value })}
              >
                <option value="all">Any time</option>
                <option value="early">Before 7 pm</option>
                <option value="late">7 pm or later</option>
              </select>
            </label>
            <button className="search-button" type="submit">
              VIEW TIMES <ArrowRight aria-hidden="true" />
            </button>
          </form>

          <section
            className="booking-section"
            id="booking-results"
            ref={resultsRef}
            aria-labelledby="booking-heading"
          >
            <div className="booking-tabs" role="tablist" aria-label="Dining options">
              <button
                className="tab-button"
                type="button"
                role="tab"
                aria-selected={activeTab === "reservations"}
                onClick={() => updateSearch({ tab: "reservations" })}
              >
                RESERVATIONS
              </button>
              <button
                className="tab-button"
                type="button"
                role="tab"
                aria-selected={activeTab === "experiences"}
                onClick={() => updateSearch({ tab: "experiences" })}
              >
                EXPERIENCES
              </button>
            </div>

            <div className="booking-intro">
              <div>
                <p className="section-kicker">YOUR EVENING, YOUR WAY</p>
                <h2 className="section-title" id="booking-heading">
                  {activeTab === "reservations" ? "Find a table" : "Dining experiences"}
                </h2>
                <p className="small-muted">
                  {activeTab === "reservations"
                    ? "Choose a time that suits you. Each option below is sample availability for this prototype."
                    : "Explore a few sample ways to spend the evening. Details can be replaced with restaurant-approved information."}
                </p>
              </div>
              <span className="local-time-note">
                <MapPin aria-hidden="true" /> {restaurant.location.toUpperCase()}
              </span>
            </div>

            <div className="date-strip" aria-label="Choose a sample date">
              {SAMPLE_DATES.map((sampleDate) => {
                const dateValue = new Date(`${sampleDate}T12:00:00Z`);
                const dateNumber = new Intl.DateTimeFormat("en", {
                  day: "numeric",
                  timeZone: "UTC",
                }).format(dateValue);
                const month = new Intl.DateTimeFormat("en", {
                  month: "short",
                  timeZone: "UTC",
                }).format(dateValue);
                const weekday = new Intl.DateTimeFormat("en", {
                  weekday: "short",
                  timeZone: "UTC",
                }).format(dateValue);
                const isSoldOut = getAvailabilityState(guests, sampleDate) === "sold-out";
                return (
                  <button
                    className={`date-chip${isSoldOut ? " is-sold-out" : ""}`}
                    type="button"
                    key={sampleDate}
                    aria-pressed={date === sampleDate}
                    onClick={() => chooseDate(sampleDate)}
                  >
                    <strong>
                      {dateNumber} {month}
                    </strong>
                    <span>
                      {weekday}
                      {isSoldOut ? " · FULL" : ""}
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="scenario-help">
              Demo states: 20 Dec is sold out, 25 Dec shows an event on another date, and parties
              above 10 need a group enquiry.
            </p>

            {availabilityMessage && (
              <div className="availability-state" role="status">
                <span className="state-eyebrow">AVAILABILITY UPDATE</span>
                <h3>{availabilityMessage.title}</h3>
                <p>{availabilityMessage.description}</p>
                <div className="alternative-actions">
                  {availability === "sold-out" && (
                    <button
                      className="secondary-button"
                      type="button"
                      onClick={() => chooseDate("2026-12-21")}
                    >
                      TRY 21 DECEMBER <ArrowRight aria-hidden="true" />
                    </button>
                  )}
                  {availability === "event-other-date" && (
                    <button
                      className="secondary-button"
                      type="button"
                      onClick={() => chooseDate("2026-12-24")}
                    >
                      BROWSE REGULAR TABLES <ArrowRight aria-hidden="true" />
                    </button>
                  )}
                  {availability === "party-too-large" && (
                    <button
                      className="secondary-button"
                      type="button"
                      onClick={() => chooseGuests(8)}
                    >
                      SEE OPTIONS FOR 8 <ArrowRight aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            )}

            {availability === "available" && activeTab === "reservations" && (
              <div>
                {restaurant.slotGroups.map((group) => {
                  const slots = group.slots.filter((slot) =>
                    matchesTimeFilter(slot.time, timeFilter),
                  );
                  return (
                    <section
                      className="service-group"
                      key={group.area}
                      aria-label={`${group.area} availability`}
                    >
                      <div className="service-heading">
                        <div>
                          <h3>{group.service}</h3>
                          <p>{group.note}</p>
                        </div>
                        <span className="service-type">{group.area}</span>
                      </div>
                      {slots.length > 0 ? (
                        <div className="slot-grid">
                          {slots.map((slot) => {
                            const unavailable =
                              slot.available === false ||
                              takenSlots.has(`${group.area}|${slot.time}`);
                            return (
                              <button
                                className="slot-button"
                                type="button"
                                key={`${group.area}-${slot.time}`}
                                disabled={unavailable}
                                aria-label={`${slot.time} ${group.service}${unavailable ? ", unavailable" : ""}`}
                                onClick={() =>
                                  chooseSlot(
                                    slot.time,
                                    `${group.service} · ${group.area}`,
                                    "Reservation",
                                    group.area,
                                  )
                                }
                              >
                                {slot.offer && !unavailable && (
                                  <span className="offer-tag">{slot.offer}</span>
                                )}
                                <span className="slot-time">{slot.time}</span>
                                <span className="slot-area">
                                  {unavailable ? "Unavailable" : "Select time"}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="small-muted">No times match this arrival filter.</p>
                      )}
                    </section>
                  );
                })}
                <div className="alert-row">
                  <p>
                    Looking for something else? Sample availability may change when the restaurant's
                    live booking system is connected.
                  </p>
                  <button
                    className="alert-button"
                    type="button"
                    onClick={() => updateSearch({ time: "all" })}
                  >
                    SHOW ALL TIMES <ArrowRight aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            {availability === "available" && activeTab === "experiences" && (
              <div className="experiences-list">
                {restaurant.experiences.map((experience, index) => {
                  const expanded = expandedExperience === experience.name;
                  return (
                    <article className="experience-card" key={experience.name}>
                      <div className="experience-image">
                        <img
                          src={experience.image}
                          alt={`${experience.name} sample dining setting`}
                          width="2368"
                          height="1776"
                          loading="lazy"
                        />
                      </div>
                      <div className="experience-copy">
                        <p className="experience-number">EXPERIENCE 0{index + 1}</p>
                        <h3>{experience.name}</h3>
                        <p className="experience-description">{experience.description}</p>
                        <div className="experience-meta">
                          <span>
                            <Clock3 aria-hidden="true" /> {experience.duration}
                          </span>
                          <span>
                            <Users aria-hidden="true" /> {guests} {guests === 1 ? "guest" : "guests"}
                          </span>
                        </div>
                        <div className="experience-links">
                          <button
                            className="menu-link"
                            type="button"
                            onClick={() => setMenuExperience(experience)}
                          >
                            VIEW SAMPLE MENU <ArrowRight aria-hidden="true" />
                          </button>
                          <button
                            className="menu-link"
                            type="button"
                            aria-expanded={expanded}
                            onClick={() => setExpandedExperience(expanded ? null : experience.name)}
                          >
                            {expanded ? "HIDE DETAILS" : "MORE DETAILS"}
                          </button>
                        </div>
                        {expanded && (
                          <div className="experience-details">
                            <p>{experience.details}</p>
                            <p>
                              <strong>Selected date:</strong> {prettyDate}. Please confirm final
                              details with the restaurant.
                            </p>
                          </div>
                        )}
                        <div className="experience-times" aria-label={`${experience.name} sample times`}>
                          {experience.timeSlots.map((time) => (
                            <button
                              className="experience-time"
                              type="button"
                              key={`${experience.name}-${time}`}
                              onClick={() =>
                                chooseSlot(time, experience.name, "Experience", experience.name)
                              }
                            >
                              <strong>{time}</strong>
                              <span>SELECT</span>
                            </button>
                          ))}
                          <button
                            className="more-times"
                            type="button"
                            onClick={() => updateSearch({ time: "all" })}
                          >
                            See all available times
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {selectedSlot && !isConfirmed && (
            <section className="booking-form-section" aria-labelledby="checkout-title">
              <div className="checkout-card">
                <aside className="checkout-summary">
                  <p className="section-kicker">YOUR SELECTION</p>
                  <h2 className="checkout-title" id="checkout-title">
                    Almost time to gather.
                  </h2>
                  <p>
                    {isSupabaseConfigured
                      ? "Review your details below. When you confirm, your reservation is saved to the restaurant's book."
                      : "This sample review is only for the prototype. Your details stay in this page and are not sent or saved."}
                  </p>
                  <dl className="booking-recap">
                    <div>
                      <dt>Restaurant</dt>
                      <dd>{restaurant.displayName}</dd>
                    </div>
                    <div>
                      <dt>Dining option</dt>
                      <dd>{selectedSlot.kind}</dd>
                    </div>
                    <div>
                      <dt>Table / experience</dt>
                      <dd>{selectedSlot.place}</dd>
                    </div>
                    <div>
                      <dt>Date</dt>
                      <dd>{prettyDate}</dd>
                    </div>
                    <div>
                      <dt>Arrival</dt>
                      <dd>{selectedSlot.time}</dd>
                    </div>
                    <div>
                      <dt>Guests</dt>
                      <dd>{guests}</dd>
                    </div>
                  </dl>
                  <p className="hold-note">
                    <Clock3 aria-hidden="true" /> Sample selection · no live hold is created
                  </p>
                </aside>
                <form className="checkout-form" onSubmit={confirmSampleBooking} noValidate>
                  <h3>Guest details</h3>
                  <div className="form-grid">
                    <div className="form-field wide">
                      <label htmlFor="guest-name">Full name</label>
                      <input
                        id="guest-name"
                        autoComplete="name"
                        value={guestDetails.fullName}
                        aria-invalid={Boolean(detailErrors.fullName)}
                        aria-describedby={detailErrors.fullName ? "guest-name-error" : undefined}
                        onChange={(event) => updateGuest("fullName", event.currentTarget.value)}
                      />
                      {detailErrors.fullName && (
                        <span className="form-error" id="guest-name-error">
                          {detailErrors.fullName}
                        </span>
                      )}
                    </div>
                    <div className="form-field">
                      <label htmlFor="guest-email">Email address</label>
                      <input
                        id="guest-email"
                        type="email"
                        autoComplete="email"
                        value={guestDetails.email}
                        aria-invalid={Boolean(detailErrors.email)}
                        aria-describedby={detailErrors.email ? "guest-email-error" : undefined}
                        onChange={(event) => updateGuest("email", event.currentTarget.value)}
                      />
                      {detailErrors.email && (
                        <span className="form-error" id="guest-email-error">
                          {detailErrors.email}
                        </span>
                      )}
                    </div>
                    <div className="form-field">
                      <label htmlFor="guest-phone">Phone number</label>
                      <input
                        id="guest-phone"
                        type="tel"
                        autoComplete="tel"
                        value={guestDetails.phone}
                        aria-invalid={Boolean(detailErrors.phone)}
                        aria-describedby={detailErrors.phone ? "guest-phone-error" : undefined}
                        onChange={(event) => updateGuest("phone", event.currentTarget.value)}
                      />
                      {detailErrors.phone && (
                        <span className="form-error" id="guest-phone-error">
                          {detailErrors.phone}
                        </span>
                      )}
                    </div>
                    <div className="form-field wide">
                      <label htmlFor="guest-requests">
                        Requests or dietary notes <span>(optional)</span>
                      </label>
                      <textarea
                        id="guest-requests"
                        value={guestDetails.requests}
                        onChange={(event) => updateGuest("requests", event.currentTarget.value)}
                      />
                    </div>
                  </div>
                  <div className="form-actions">
                    <button className="primary-button" type="submit" disabled={isSubmitting}>
                      {isSubmitting
                        ? "SAVING…"
                        : isSupabaseConfigured
                          ? "CONFIRM RESERVATION"
                          : "REVIEW SAMPLE BOOKING"}{" "}
                      <ArrowRight aria-hidden="true" />
                    </button>
                    <button
                      className="plain-button"
                      type="button"
                      onClick={() => setSelectedSlot(null)}
                    >
                      CHANGE SELECTION
                    </button>
                  </div>
                  {submitError && (
                    <p className="form-error" role="alert">
                      {submitError}
                    </p>
                  )}
                  <p className="fine-print">
                    {isSupabaseConfigured
                      ? "Your details are stored securely in the restaurant's booking database when you confirm."
                      : "This prototype does not send an email, store guest information, or confirm a real reservation."}
                  </p>
                </form>
              </div>
            </section>
          )}

          {isConfirmed && selectedSlot && (
            <section className="booking-form-section" aria-labelledby="confirmation-title">
              <div className="confirmation-card" role="status">
                <div className="confirmation-mark">
                  <Check aria-hidden="true" />
                </div>
                <div className="confirmation-copy">
                  <p className="section-kicker">
                    {persisted ? "RESERVATION RECEIVED" : "SAMPLE CONFIRMATION"}
                  </p>
                  <h2 className="confirmation-title" id="confirmation-title">
                    Your evening is in the works.
                  </h2>
                  <p>
                    {persisted
                      ? `Your reservation request has been received by ${restaurant.displayName}. Please keep your reference below.`
                      : `This is a prototype confirmation only. No reservation was sent to ${restaurant.displayName}.`}
                  </p>
                  <p className="reference-code">REFERENCE · {reference}</p>
                  <dl className="booking-recap">
                    <div>
                      <dt>Guest</dt>
                      <dd>{guestDetails.fullName}</dd>
                    </div>
                    <div>
                      <dt>Selection</dt>
                      <dd>{selectedSlot.place}</dd>
                    </div>
                    <div>
                      <dt>Date &amp; time</dt>
                      <dd>
                        {prettyDate} · {selectedSlot.time}
                      </dd>
                    </div>
                    <div>
                      <dt>Party size</dt>
                      <dd>{guests}</dd>
                    </div>
                  </dl>
                  <div className="confirmation-actions">
                    <button className="primary-button" type="button" onClick={startOver}>
                      START A NEW SEARCH
                    </button>
                    <button
                      className="secondary-button"
                      type="button"
                      onClick={() => setIsConfirmed(false)}
                    >
                      EDIT GUEST DETAILS
                    </button>
                  </div>
                </div>
              </div>
            </section>
          )}

          <section className="about-section" aria-labelledby="about-title">
            <div>
              <p className="section-kicker">A MOMENT TO YOURSELF</p>
              <h2 id="about-title">{restaurant.aboutTitle}</h2>
            </div>
            <div className="about-copy">
              {restaurant.aboutCopy.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              <div className="about-meta">
                <div>
                  <strong>RESERVATIONS</strong>
                  <span>Sample times only</span>
                </div>
                <div>
                  <strong>EXPERIENCES</strong>
                  <span>Details to be confirmed</span>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      <footer className="footer">
        <div className="content-width footer-inner">
          <div>
            <h2 className="footer-title">{restaurant.displayName}</h2>
            <p>{restaurant.footerTagline}</p>
          </div>
          <div className="footer-links">
            <Link to="/">All Blue Karma restaurants</Link>
            <Link to="/$restaurant/manage" params={{ restaurant: restaurant.slug }}>
              Staff extranet
            </Link>
            <span>Sample booking prototype</span>
          </div>
        </div>
      </footer>

      {menuExperience && (
        <div className="menu-dialog-backdrop">
          <section
            className="menu-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="menu-dialog-title"
          >
            <div className="menu-dialog-header">
              <div>
                <p className="section-kicker">SAMPLE MENU PREVIEW</p>
                <h2 id="menu-dialog-title">{menuExperience.name}</h2>
              </div>
              <button
                className="dialog-close"
                type="button"
                aria-label="Close sample menu"
                onClick={() => setMenuExperience(null)}
              >
                <X aria-hidden="true" />
              </button>
            </div>
            <p>{menuExperience.details}</p>
            <div className="menu-sample-list">
              {menuExperience.menu.map((course, index) => (
                <div key={course}>
                  <span>COURSE 0{index + 1}</span>
                  <span>{course}</span>
                </div>
              ))}
            </div>
            <p className="fine-print">
              Illustrative menu only. Final dishes and dietary accommodations must be confirmed by
              the restaurant.
            </p>
          </section>
        </div>
      )}
    </div>
  );
}
