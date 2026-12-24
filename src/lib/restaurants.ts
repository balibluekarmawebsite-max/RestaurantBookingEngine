/**
 * Restaurant registry — the single source of truth for Blue Karma's three venues.
 *
 * For the prototype this lives in code. In Phase 2 (Supabase) the same shape is
 * backed by a `restaurants` table so content can be edited without a deploy.
 * Cuisine, areas, experiences, photos and addresses below are PLACEHOLDERS
 * to be replaced with restaurant-approved content.
 */
import type { DemoSlotGroup } from "./booking-demo";

import bketoLogo from "../assets/logos/bketo.webp";
import botanistLogo from "../assets/logos/botanist.webp";
import hiiragiLogo from "../assets/logos/hiiragi.png";
import chefsTableImage from "../assets/experience-chefs-table.jpg";
import gardenDinnerImage from "../assets/experience-garden-dinner.jpg";
import tastingImage from "../assets/experience-tasting.jpg";
import venueBanner from "../assets/venue-banner.jpg";

export type RestaurantExperience = {
  name: string;
  description: string;
  details: string;
  image: string;
  duration: string;
  timeSlots: string[];
  menu: string[];
};

export type Restaurant = {
  slug: string;
  name: string; // short name, e.g. "Hiiragi"
  displayName: string; // e.g. "Hiiragi Restaurant"
  logo: string;
  cuisine: string;
  location: string;
  tagline: string; // one line for cards / lockup
  heroEyebrow: string;
  heroTitle: string;
  heroDescription: string;
  heroImage: string;
  photoCaption: string;
  slotGroups: DemoSlotGroup[];
  experiences: RestaurantExperience[];
  aboutTitle: string;
  aboutCopy: string[];
  footerTagline: string;
  referencePrefix: string; // demo confirmation code prefix
};

const hiiragi: Restaurant = {
  slug: "hiiragi",
  name: "Hiiragi",
  displayName: "Hiiragi Restaurant",
  logo: hiiragiLogo,
  cuisine: "Japanese dining",
  location: "Blue Karma · Bali",
  tagline: "Quiet Japanese craft, course by course.",
  heroEyebrow: "Hiiragi · Japanese kitchen",
  heroTitle: "An evening, served with intention.",
  heroDescription:
    "Omakase counters and private tatami rooms for an unhurried Japanese dinner. Sample availability for this prototype.",
  heroImage: venueBanner,
  photoCaption: "The counter",
  slotGroups: [
    {
      area: "Sushi counter",
      service: "Omakase seating",
      note: "A front-row seat to the night's catch, served by hand.",
      slots: [
        { time: "17:30" },
        { time: "18:00", offer: "Sample welcome sake" },
        { time: "18:30" },
        { time: "19:00" },
        { time: "19:30", offer: "Sample welcome sake" },
        { time: "20:00" },
        { time: "20:30" },
        { time: "21:00", available: false },
      ],
    },
    {
      area: "Tatami room",
      service: "Private dining",
      note: "A quiet room for a slow, seasonal kaiseki.",
      slots: [
        { time: "18:00" },
        { time: "18:30" },
        { time: "19:00", offer: "Sample welcome sake" },
        { time: "19:30" },
        { time: "20:00" },
        { time: "20:30" },
      ],
    },
  ],
  experiences: [
    {
      name: "Omakase counter",
      description: "A chef-led sequence shaped entirely by the day's freshest fish.",
      details:
        "A sample omakase experience at the counter. Final courses and dietary accommodations are confirmed by the restaurant.",
      image: chefsTableImage,
      duration: "Around 2 hours",
      timeSlots: ["17:30", "19:00", "20:30"],
      menu: ["A welcome from the chef", "A sequence of seasonal nigiri", "A warm finish with tea"],
    },
    {
      name: "Kaiseki evening",
      description: "A multi-course seasonal menu, served in a private tatami room.",
      details:
        "A sample kaiseki for a special evening. The final menu and availability are confirmed by the restaurant.",
      image: gardenDinnerImage,
      duration: "Around 2.5 hours",
      timeSlots: ["18:00", "19:00", "20:00"],
      menu: ["A seasonal opener", "Grilled and simmered courses", "A quiet sweet to close"],
    },
    {
      name: "Sake pairing",
      description: "A short tasting flight matched to a handful of small plates.",
      details:
        "A sample pairing experience. Pours and plates shown are illustrative only.",
      image: tastingImage,
      duration: "Around 1.5 hours",
      timeSlots: ["18:30", "19:30", "20:30"],
      menu: ["Three poured sakes", "A trio of small plates", "A palate-cleansing finish"],
    },
  ],
  aboutTitle: "Japanese dining, kept simple and precise.",
  aboutCopy: [
    "Hiiragi is imagined as a quiet room for considered Japanese cooking — a counter, a knife, and the best of the day.",
    "The photographs, menus, availability and descriptions on this page are illustrative placeholders for the booking prototype.",
  ],
  footerTagline: "A considered Japanese table at Blue Karma.",
  referencePrefix: "HIR",
};

const botanist: Restaurant = {
  slug: "botanist",
  name: "Botanist",
  displayName: "Botanist Restaurant · Ubud",
  logo: botanistLogo,
  cuisine: "Garden to table",
  location: "Ubud · Bali",
  tagline: "Plant-forward cooking from the Ubud garden.",
  heroEyebrow: "Botanist · Ubud",
  heroTitle: "Dinner, grown a few steps away.",
  heroDescription:
    "A garden-to-table restaurant in Ubud, built around what the kitchen garden gives each day. Sample availability for this prototype.",
  heroImage: venueBanner,
  photoCaption: "The garden room",
  slotGroups: [
    {
      area: "Garden room",
      service: "Open-air dining",
      note: "A table among the greenery, under the Ubud canopy.",
      slots: [
        { time: "17:00" },
        { time: "17:30" },
        { time: "18:00", offer: "Sample garden spritz" },
        { time: "18:30" },
        { time: "19:00" },
        { time: "19:30", offer: "Sample garden spritz" },
        { time: "20:00" },
        { time: "20:30", available: false },
      ],
    },
    {
      area: "Greenhouse",
      service: "Chef's garden table",
      note: "A handful of seats beside the growing beds.",
      slots: [
        { time: "18:00" },
        { time: "18:30" },
        { time: "19:00", offer: "Sample garden spritz" },
        { time: "19:30" },
        { time: "20:00" },
      ],
    },
  ],
  experiences: [
    {
      name: "Garden tasting",
      description: "A plant-forward tasting menu drawn from the day's harvest.",
      details:
        "A sample tasting menu. Please share dietary needs with the restaurant before your visit.",
      image: gardenDinnerImage,
      duration: "Around 2 hours",
      timeSlots: ["18:00", "19:30", "20:00"],
      menu: ["Garden herbs and local greens", "A seasonal vegetable course", "A small sweet finish"],
    },
    {
      name: "Harvest dinner",
      description: "An intimate dinner served beside the kitchen garden.",
      details:
        "A sample private dining experience for a special evening. The final menu is confirmed by the restaurant.",
      image: chefsTableImage,
      duration: "Around 2.5 hours",
      timeSlots: ["18:30", "19:00", "20:00"],
      menu: ["A welcome bite from the garden", "Shared seasonal plates", "A shared dessert course"],
    },
    {
      name: "Foraged flight",
      description: "A short pairing of garden infusions with small plates.",
      details: "A sample non-alcoholic pairing. Details shown are illustrative only.",
      image: tastingImage,
      duration: "Around 1.5 hours",
      timeSlots: ["17:30", "19:00", "20:30"],
      menu: ["Three garden infusions", "A trio of small plates", "A herbal finish"],
    },
  ],
  aboutTitle: "A kitchen that starts in the garden.",
  aboutCopy: [
    "Botanist is imagined as a garden-to-table restaurant in Ubud, where the menu follows the beds and the season.",
    "The photographs, menus, availability and descriptions on this page are illustrative placeholders for the booking prototype.",
  ],
  footerTagline: "Garden-to-table dining in Ubud.",
  referencePrefix: "BOT",
};

const bketo: Restaurant = {
  slug: "bketo",
  name: "BKeto",
  displayName: "BKeto",
  logo: bketoLogo,
  cuisine: "Healthy & keto",
  location: "Blue Karma · Bali",
  tagline: "Low-carb cooking that still feels indulgent.",
  heroEyebrow: "BKeto · Healthy kitchen",
  heroTitle: "Eat well, without the compromise.",
  heroDescription:
    "A keto and wellness kitchen for bright, low-carb plates that still feel like a treat. Sample availability for this prototype.",
  heroImage: venueBanner,
  photoCaption: "The light-filled room",
  slotGroups: [
    {
      area: "Main dining",
      service: "All-day kitchen",
      note: "A bright room for breakfast through dinner.",
      slots: [
        { time: "08:00" },
        { time: "09:00", offer: "Sample wellness shot" },
        { time: "12:00" },
        { time: "12:30" },
        { time: "18:00", offer: "Sample wellness shot" },
        { time: "18:30" },
        { time: "19:00" },
        { time: "19:30" },
      ],
    },
    {
      area: "Terrace",
      service: "Sunset seating",
      note: "A relaxed setting for the last light of day.",
      slots: [
        { time: "17:15" },
        { time: "17:45" },
        { time: "18:15", offer: "Sample wellness shot" },
        { time: "18:45" },
        { time: "19:15" },
        { time: "19:45" },
      ],
    },
  ],
  experiences: [
    {
      name: "Keto tasting",
      description: "A low-carb tasting menu that leans into flavour, not restriction.",
      details:
        "A sample keto tasting menu. Macros and dietary accommodations are confirmed by the restaurant.",
      image: tastingImage,
      duration: "Around 1.5 hours",
      timeSlots: ["18:00", "19:00", "20:00"],
      menu: ["A bright starter", "A protein-forward main", "A sugar-free sweet finish"],
    },
    {
      name: "Wellness brunch",
      description: "A long, slow brunch built around clean, energising plates.",
      details:
        "A sample brunch experience. The final menu and availability are confirmed by the restaurant.",
      image: gardenDinnerImage,
      duration: "Around 2 hours",
      timeSlots: ["08:00", "09:30", "11:00"],
      menu: ["A cold-pressed opener", "A seasonal brunch plate", "A fruit-led finish"],
    },
    {
      name: "Clean plate dinner",
      description: "An intimate dinner for a lighter, feel-good evening.",
      details: "A sample dinner experience. Details shown are illustrative only.",
      image: chefsTableImage,
      duration: "Around 2 hours",
      timeSlots: ["18:30", "19:30", "20:30"],
      menu: ["A garden starter", "A grilled main", "A low-sugar dessert"],
    },
  ],
  aboutTitle: "Healthy food that still feels like a treat.",
  aboutCopy: [
    "BKeto is imagined as a wellness kitchen — low-carb, bright and energising, without feeling like a sacrifice.",
    "The photographs, menus, availability and descriptions on this page are illustrative placeholders for the booking prototype.",
  ],
  footerTagline: "Keto and wellness dining at Blue Karma.",
  referencePrefix: "BKT",
};

export const restaurants: Restaurant[] = [hiiragi, botanist, bketo];

export function getRestaurant(slug: string): Restaurant | undefined {
  return restaurants.find((restaurant) => restaurant.slug === slug);
}
