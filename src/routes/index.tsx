import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { restaurants } from "../lib/restaurants";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dine with Blue Karma · Reservations" },
      {
        name: "description",
        content:
          "Choose a Blue Karma restaurant to reserve a table — Hiiragi, Botanist in Ubud, or BKeto.",
      },
      { property: "og:title", content: "Dine with Blue Karma · Reservations" },
      {
        property: "og:description",
        content: "Reserve a table at one of Blue Karma's restaurants in Bali.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HubPage,
});

function HubPage() {
  return (
    <div className="site-shell">
      <header className="site-header">
        <span className="brand-lockup" aria-label="Blue Karma Secrets">
          <span className="brand-name">
            BLUE KARMA
            <small>SECRETS · DINING</small>
          </span>
        </span>
        <div className="header-actions">
          <span className="header-note">Reserve a table in Bali</span>
        </div>
      </header>

      <main>
        <section className="hub-hero content-width" aria-labelledby="hub-title">
          <p className="eyebrow">DINE WITH BLUE KARMA</p>
          <h1 className="hub-title" id="hub-title">
            Three restaurants, one easy reservation.
          </h1>
          <p className="hub-sub">
            Choose where you'd like to dine tonight. Each table opens its own booking flow — a sample
            prototype for now, ready to connect to live availability.
          </p>
        </section>

        <section className="content-width" aria-label="Choose a restaurant">
          <div className="hub-grid">
            {restaurants.map((restaurant) => (
              <Link
                key={restaurant.slug}
                to="/$restaurant"
                params={{ restaurant: restaurant.slug }}
                className="hub-card"
              >
                <span className="hub-logo">
                  <img src={restaurant.logo} alt={`${restaurant.displayName} logo`} />
                </span>
                <span className="hub-cuisine">{restaurant.cuisine}</span>
                <h2>{restaurant.displayName}</h2>
                <p>{restaurant.tagline}</p>
                <span className="hub-reserve">
                  RESERVE A TABLE <ArrowRight aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="content-width footer-inner">
          <div>
            <h2 className="footer-title">Blue Karma Secrets</h2>
            <p>A considered dining experience, from first click to final course.</p>
          </div>
          <div className="footer-links">
            {restaurants.map((restaurant) => (
              <Link key={restaurant.slug} to="/$restaurant" params={{ restaurant: restaurant.slug }}>
                {restaurant.name}
              </Link>
            ))}
            <span>Sample booking prototype</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
