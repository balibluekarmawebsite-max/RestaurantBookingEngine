import type { Session } from "@supabase/supabase-js";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useCallback, useEffect, useState, type FormEvent } from "react";

import { getRestaurant, type Restaurant } from "../../lib/restaurants";
import {
  listReservations,
  updateBookingStatus,
  type BookingStatus,
  type StaffReservation,
} from "../../lib/staff";
import { getSupabase, isSupabaseConfigured } from "../../lib/supabase";

export const Route = createFileRoute("/$restaurant/manage")({
  loader: ({ params }) => {
    const restaurant = getRestaurant(params.restaurant);
    if (!restaurant) throw notFound();
    return { slug: restaurant.slug };
  },
  head: ({ params }) => {
    const restaurant = getRestaurant(params.restaurant);
    const title = restaurant ? `Staff extranet | ${restaurant.displayName}` : "Staff extranet";
    return {
      meta: [
        { title },
        { name: "description", content: "Staff reservations console." },
        { name: "robots", content: "noindex" },
      ],
    };
  },
  component: ManageRoute,
});

const statusMeta: Record<BookingStatus, { label: string; cls: string }> = {
  confirmed: { label: "Confirmed", cls: "confirmed" },
  seated: { label: "Seated", cls: "seated" },
  pending: { label: "To confirm", cls: "pending" },
  cancelled: { label: "Cancelled", cls: "cancelled" },
};

function ManageRoute() {
  const params = Route.useParams();
  const restaurant = getRestaurant(params.restaurant);
  if (!restaurant) return null;

  if (!isSupabaseConfigured) return <ExtranetPreview restaurant={restaurant} />;
  return <ExtranetAuthed restaurant={restaurant} />;
}

/* -------------------------------------------------------------------------- */
/* Shared chrome                                                              */
/* -------------------------------------------------------------------------- */
function ExtranetTopBar({
  restaurant,
  badge,
  onSignOut,
}: {
  restaurant: Restaurant;
  badge: string;
  onSignOut?: () => void;
}) {
  return (
    <div className="ex-top">
      <Link to="/$restaurant/manage" params={{ restaurant: restaurant.slug }} className="ex-top-brand">
        <img src={restaurant.logo} alt="" />
        <span>
          <b>{restaurant.name}</b>
          <span>Staff console</span>
        </span>
      </Link>
      <div className="header-actions">
        <Link to="/$restaurant" params={{ restaurant: restaurant.slug }} className="header-note">
          View booking page →
        </Link>
        {onSignOut ? (
          <button className="ex-signout" type="button" onClick={onSignOut}>
            Sign out
          </button>
        ) : (
          <span className="ex-badge">{badge}</span>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Authenticated flow                                                         */
/* -------------------------------------------------------------------------- */
function ExtranetAuthed({ restaurant }: { restaurant: Restaurant }) {
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) {
      setReady(true);
      return;
    }
    void supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  if (!ready) {
    return (
      <div className="ex-shell">
        <ExtranetTopBar restaurant={restaurant} badge="Loading" />
        <main className="ex-main">
          <p className="ex-note">Loading…</p>
        </main>
      </div>
    );
  }

  if (!session) return <SignInCard restaurant={restaurant} />;
  return <LiveConsole restaurant={restaurant} />;
}

function SignInCard({ restaurant }: { restaurant: Restaurant }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSignIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const supabase = getSupabase();
    if (!supabase) return;
    setError(null);
    setBusy(true);
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setBusy(false);
    if (signInError) setError(signInError.message);
    // On success, onAuthStateChange in ExtranetAuthed swaps in the console.
  }

  return (
    <div className="ex-shell">
      <ExtranetTopBar restaurant={restaurant} badge="Staff sign-in" />
      <main className="ex-main">
        <form className="ex-login" onSubmit={handleSignIn}>
          <img src={restaurant.logo} alt="" />
          <h1>Staff sign-in</h1>
          <p>Sign in to manage reservations for {restaurant.displayName}.</p>
          <div className="form-field">
            <label htmlFor="staff-email">Email</label>
            <input
              id="staff-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.currentTarget.value)}
              required
            />
          </div>
          <div className="form-field">
            <label htmlFor="staff-password">Password</label>
            <input
              id="staff-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.currentTarget.value)}
              required
            />
          </div>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <button className="primary-button" type="submit" disabled={busy}>
            {busy ? "SIGNING IN…" : "SIGN IN"}
          </button>
        </form>
      </main>
    </div>
  );
}

function todayISO() {
  const now = new Date();
  const month = `${now.getMonth() + 1}`.padStart(2, "0");
  const day = `${now.getDate()}`.padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function LiveConsole({ restaurant }: { restaurant: Restaurant }) {
  const [date, setDate] = useState(todayISO);
  const [reservations, setReservations] = useState<StaffReservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setReservations(await listReservations(restaurant.slug, date));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load reservations.");
      setReservations([]);
    } finally {
      setLoading(false);
    }
  }, [restaurant.slug, date]);

  useEffect(() => {
    void load();
  }, [load]);

  async function changeStatus(id: string, status: BookingStatus) {
    const previous = reservations;
    setReservations((current) =>
      current.map((row) => (row.id === id ? { ...row, status } : row)),
    );
    try {
      await updateBookingStatus(id, status);
    } catch {
      setReservations(previous); // revert on failure
      setError("Could not update that reservation. Please try again.");
    }
  }

  async function signOut() {
    await getSupabase()?.auth.signOut();
  }

  const active = reservations.filter((row) => row.status !== "cancelled");
  const covers = active.reduce((total, row) => total + row.partySize, 0);
  const pending = active.filter((row) => row.status === "pending").length;

  return (
    <div className="ex-shell">
      <ExtranetTopBar restaurant={restaurant} badge="" onSignOut={signOut} />
      <main className="ex-main">
        <p className="section-kicker">{restaurant.displayName.toUpperCase()}</p>
        <h1 className="ex-title">Reservations</h1>
        <div className="ex-toolbar">
          <label className="ex-date">
            <span>Date</span>
            <input
              type="date"
              value={date}
              onChange={(event) => {
                if (event.currentTarget.value) setDate(event.currentTarget.value);
              }}
            />
          </label>
          <button className="secondary-button" type="button" onClick={() => void load()}>
            REFRESH
          </button>
        </div>

        <div className="ex-stats">
          <div className="ex-stat">
            <div className="k">Reservations</div>
            <div className="v">{active.length}</div>
            <div className="d">This date</div>
          </div>
          <div className="ex-stat">
            <div className="k">Covers</div>
            <div className="v">{covers}</div>
            <div className="d">Expected guests</div>
          </div>
          <div className="ex-stat">
            <div className="k">To confirm</div>
            <div className="v">{pending}</div>
            <div className="d">Awaiting the team</div>
          </div>
          <div className="ex-stat">
            <div className="k">Cancelled</div>
            <div className="v">{reservations.length - active.length}</div>
            <div className="d">This date</div>
          </div>
        </div>

        <div className="ex-panel">
          <h3>Service timeline</h3>
          <p className="sub">Live reservations from the booking database. Update a status below.</p>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          {loading ? (
            <p className="ex-empty">Loading reservations…</p>
          ) : reservations.length === 0 ? (
            <p className="ex-empty">No reservations for this date yet.</p>
          ) : (
            <table className="ex-table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Guest</th>
                  <th>Party</th>
                  <th>Area</th>
                  <th>Reference</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {reservations.map((row) => (
                  <tr key={row.id} className={row.status === "cancelled" ? "is-cancelled" : ""}>
                    <td>{row.time}</td>
                    <td>
                      <strong>{row.guest?.fullName ?? "—"}</strong>
                      {row.guest?.phone ? <span className="ex-sub">{row.guest.phone}</span> : null}
                    </td>
                    <td>
                      {row.partySize} {row.partySize === 1 ? "guest" : "guests"}
                    </td>
                    <td>{row.areaName}</td>
                    <td>{row.reference}</td>
                    <td>
                      <span className={`ex-pill ${statusMeta[row.status].cls}`}>
                        {statusMeta[row.status].label}
                      </span>
                      <select
                        className="ex-status-select"
                        aria-label={`Change status for ${row.reference}`}
                        value={row.status}
                        onChange={(event) =>
                          void changeStatus(row.id, event.currentTarget.value as BookingStatus)
                        }
                      >
                        <option value="confirmed">Confirmed</option>
                        <option value="seated">Seated</option>
                        <option value="pending">To confirm</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Demo preview (shown when no Supabase project is connected)                 */
/* -------------------------------------------------------------------------- */
type DemoReservation = {
  time: string;
  name: string;
  guests: number;
  area: string;
  status: "seated" | "upcoming" | "pending";
};

const demoReservations: DemoReservation[] = [
  { time: "12:30", name: "A. Pereira", guests: 2, area: "Main dining", status: "seated" },
  { time: "13:00", name: "Group · Tanaka", guests: 6, area: "Private room", status: "seated" },
  { time: "18:00", name: "L. Fontaine", guests: 2, area: "Terrace", status: "upcoming" },
  { time: "18:30", name: "R. Mehta", guests: 4, area: "Main dining", status: "upcoming" },
  { time: "19:30", name: "S. Nguyen", guests: 3, area: "Counter", status: "pending" },
  { time: "20:00", name: "Anniversary · Dubois", guests: 2, area: "Terrace", status: "upcoming" },
];

const demoStatusLabel: Record<DemoReservation["status"], string> = {
  seated: "Seated",
  upcoming: "Upcoming",
  pending: "To confirm",
};

function ExtranetPreview({ restaurant }: { restaurant: Restaurant }) {
  const covers = demoReservations.reduce((total, reservation) => total + reservation.guests, 0);
  const pending = demoReservations.filter((reservation) => reservation.status === "pending").length;

  return (
    <div className="ex-shell">
      <ExtranetTopBar restaurant={restaurant} badge="Preview · not connected" />
      <main className="ex-main">
        <p className="section-kicker">{restaurant.displayName.toUpperCase()}</p>
        <h1 className="ex-title">Today's reservations</h1>
        <p className="ex-note">
          This is a preview of the staff extranet. Connect a Supabase project (see
          docs/phase2-supabase.md) to sign in and manage live reservations. The figures below are
          sample data.
        </p>

        <div className="ex-stats">
          <div className="ex-stat">
            <div className="k">Reservations</div>
            <div className="v">{demoReservations.length}</div>
            <div className="d">Today</div>
          </div>
          <div className="ex-stat">
            <div className="k">Covers</div>
            <div className="v">{covers}</div>
            <div className="d">Expected guests</div>
          </div>
          <div className="ex-stat">
            <div className="k">To confirm</div>
            <div className="v">{pending}</div>
            <div className="d">Awaiting the team</div>
          </div>
          <div className="ex-stat">
            <div className="k">Occupancy</div>
            <div className="v">72%</div>
            <div className="d">Sample evening</div>
          </div>
        </div>

        <div className="ex-panel">
          <h3>Service timeline</h3>
          <p className="sub">A read-only sample of the day's book. Sign-in unlocks live editing.</p>
          <table className="ex-table">
            <thead>
              <tr>
                <th>Time</th>
                <th>Guest</th>
                <th>Party</th>
                <th>Area</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {demoReservations.map((reservation) => (
                <tr key={`${reservation.time}-${reservation.name}`}>
                  <td>{reservation.time}</td>
                  <td>{reservation.name}</td>
                  <td>
                    {reservation.guests} {reservation.guests === 1 ? "guest" : "guests"}
                  </td>
                  <td>{reservation.area}</td>
                  <td>
                    <span className={`ex-pill ${reservation.status}`}>
                      {demoStatusLabel[reservation.status]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
