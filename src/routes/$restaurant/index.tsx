import { createFileRoute, notFound } from "@tanstack/react-router";
import { z } from "zod";

import { BookingExperience, DEFAULT_DATE, type BookingSearch } from "../../components/booking/BookingExperience";
import { getRestaurant } from "../../lib/restaurants";

const bookingSearchSchema = z.object({
  guests: z.number().int().default(2).catch(2),
  date: z.string().default(DEFAULT_DATE).catch(DEFAULT_DATE),
  tab: z.string().default("reservations").catch("reservations"),
  time: z.string().default("all").catch("all"),
});

export const Route = createFileRoute("/$restaurant/")({
  validateSearch: bookingSearchSchema,
  loader: ({ params }) => {
    const restaurant = getRestaurant(params.restaurant);
    if (!restaurant) throw notFound();
    return { slug: restaurant.slug };
  },
  head: ({ params }) => {
    const restaurant = getRestaurant(params.restaurant);
    const title = restaurant
      ? `Reserve a table | ${restaurant.displayName}`
      : "Reserve a table | Blue Karma";
    const description = restaurant
      ? `Explore sample dining reservations and experiences at ${restaurant.displayName}.`
      : "Explore sample dining reservations at Blue Karma.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: RestaurantBookingRoute,
});

function RestaurantBookingRoute() {
  const params = Route.useParams();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const restaurant = getRestaurant(params.restaurant);

  if (!restaurant) return null;

  const updateSearch = (patch: Partial<BookingSearch>) => {
    void navigate({ to: ".", search: (previous) => ({ ...previous, ...patch }) });
  };

  return <BookingExperience restaurant={restaurant} search={search} updateSearch={updateSearch} />;
}
