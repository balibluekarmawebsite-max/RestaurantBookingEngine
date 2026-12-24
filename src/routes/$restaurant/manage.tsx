import { createFileRoute, Link, notFound } from "@tanstack/react-router";

import { getRestaurant } from "../../lib/restaurants";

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
        { name: "description", content: "Staff reservations console (preview)." },
        { name: "robots", content: "noindex" },
      ],
    };
  },
  component: ManageRoute,
});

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

const statusLabel: Record<DemoReservation["status"], string> = {
  seated: "Seated",
  upcoming: "Upcoming",
  pending: "To confirm",
};

function ManageRoute() {
  const params = Route.useParams();
  const restaurant = getRestaurant(params.restaurant);
  if (!restaurant) return null;

  const covers = demoReservations.reduce((total, reservation) => total + reservation.guests, 0);
  const pending = demoReservations.filter((reservation) => reservation.status === "pending").length;

  return (
    <div className="ex-shell">
      <div className="ex-top">
        <Link
          to="/$restaurant/manage"
          params={{ restaurant: restaurant.slug }}
          className="ex-top-brand"
        >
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
          <span className="ex-badge">Preview · not connected</span>
        </div>
      </div>

      <main className="ex-main">
        <p className="section-kicker">{restaurant.displayName.toUpperCase()}</p>
        <h1 className="ex-title">Today's reservations</h1>
        <p className="ex-note">
          This is a preview of the staff extranet. Live reservations, sign-in and editing connect in
          Phase 2, when the Supabase database and authentication are added. The figures below are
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
          <p className="sub">A read-only sample of the day's book. Editing arrives with Phase 2.</p>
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
                      {statusLabel[reservation.status]}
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
