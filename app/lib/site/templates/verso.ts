import { fontStack } from "../fonts";
import { photos } from "../images";
import { colorSet } from "../palettes";
import type { Template } from "./types";

/** An original mark for the demo: a circle split into two halves, like the layout. No lettering, so it fits any name. */
const versoLogo = (() => {
  const markup =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">` +
    `<circle cx="60" cy="60" r="56" fill="none" stroke="#c08a4b" stroke-width="3"/>` +
    `<path d="M60 10a50 50 0 0 0 0 100Z" fill="#c08a4b"/>` +
    `<path d="M60 10v100" stroke="#c08a4b" stroke-width="2"/>` +
    `<circle cx="78" cy="60" r="7" fill="none" stroke="#c08a4b" stroke-width="3"/>` +
    `</svg>`;
  const b64 = typeof btoa === "function" ? btoa(markup) : Buffer.from(markup).toString("base64");
  return `data:image/svg+xml;base64,${b64}`;
})();

/**
 * Split screen. On large screens a fixed photo panel fills the left half
 * and changes with whatever is in view (each menu category, each offer,
 * a hovered dish or gallery photo), with a numbered caption and a rail of
 * section numbers. The right half scrolls: numbered sections, a numbered
 * menu with an inline stepper, a contact sheet gallery and the booking
 * form. Phones get a stacked version with photos inline. Made for bistros,
 * modern restaurants, wine bars and chef-led kitchens.
 */
export const verso: Template = {
  id: "verso",
  name: "Verso",
  fits: "Bistros, wine bars and modern restaurants (split screen)",
  look: "elegant",
  demo: "halcyon-kitchen",
  preview: photos.restaurantInterior2,
  config: {
    name: "Your Restaurant",
    tagline: "Seasonal kitchen and wine bar",
    logo: versoLogo,
    brand: { header: "both", footer: "name" },
    theme: {
      ...colorSet("Bordeaux").light,
      dark: colorSet("Bordeaux").dark,
      appearance: "both",
      fontHeading: fontStack("Instrument Serif"),
      fontBody: fontStack("Geist"),
      radius: "6px",
      headingWeight: "400",
      headingTransform: "none",
      headingTracking: "-0.02em",
      motion: "subtle",
      reveal: "rise",
    },
    layout: { header: "solid", nav: "duo", mode: "single" },
    seo: { title: "Your Restaurant", description: "A seasonal kitchen and wine bar. Book a table or order online for pickup and delivery." },
    footer: { legal: "", note: "Two sides to every evening: the kitchen and the table." },
    reservation: { heading: "Book a table", text: "Choose a day and time. We'll confirm your table shortly.", maxGuests: 12 },
    sections: [
      {
        id: "hero",
        type: "hero",
        visible: true,
        variant: "folio",
        eyebrow: "Kitchen and wine bar",
        heading: "Cooked over fire, served at your table",
        subheading: "A short menu that changes with the market, natural wines by the glass and a room that feels like a long dinner with friends.",
        ctaLabel: "Order online",
        secondaryCtaLabel: "Our story",
        image: photos.restaurantInterior2,
        badgeText: "",
        slides: [photos.chefFlames, photos.fineDining],
      },
      { id: "menu", type: "menu", visible: true, variant: "folio", eyebrow: "The menu", heading: "Something for every part of the evening" },
      {
        id: "about",
        type: "about",
        visible: true,
        variant: "folio",
        eyebrow: "Our story",
        heading: "A small kitchen with a big fire and a long table",
        body: "We opened with one oven, eight tables and a list of growers we trusted. Ten years on, the oven is bigger but the idea is the same.\n\nWe buy whole, cook over wood and change the menu when the market tells us to. Bread is baked every morning, pasta is rolled by hand and the wine list is short and full of small producers.",
        image: photos.chefChopping,
        image2: photos.sourdough,
        badge: "Baked every morning",
        signature: "The kitchen team",
      },
      {
        id: "highlights",
        type: "highlights",
        visible: true,
        variant: "folio",
        items: [
          { title: "Wood fire", text: "Every main is finished over oak and olive wood." },
          { title: "40 wines", text: "Small growers, most of them by the glass." },
          { title: "Daily bread", text: "Sourdough baked in the morning, served warm." },
          { title: "Since 2015", text: "Same street, same team, a bigger oven." },
        ],
      },
      {
        id: "offers",
        type: "offers",
        visible: true,
        variant: "folio",
        heading: "This week at the table",
        items: [
          { title: "Weeknight supper", description: "Two courses and a glass of house wine, Monday to Thursday after 6 pm.", code: "SUPPER", image: photos.steakFrites },
          { title: "Sunday long lunch", description: "Free dessert for the table when you order three mains or more.", code: "SUNDAY", image: photos.pannaCotta },
        ],
      },
      {
        id: "gallery",
        type: "gallery",
        visible: true,
        variant: "folio",
        heading: "From the pass and the room",
        images: [
          { src: photos.restaurantInterior, alt: "The dining room at dusk" },
          { src: photos.chefFlames, alt: "Fire in the kitchen" },
          { src: photos.pasta, alt: "Hand-cut pasta" },
          { src: photos.cocktails, alt: "At the bar" },
          { src: photos.terrace, alt: "The terrace" },
          { src: photos.salmon, alt: "Fish from the grill" },
        ],
      },
      {
        id: "testimonials",
        type: "testimonials",
        visible: true,
        variant: "folio",
        heading: "Said at the table",
        image: photos.brunchTable,
        items: [
          { quote: "The kind of place you plan the whole week around. The bread alone is worth the trip, and the steak was cooked exactly as asked.", author: "Hana, Saturday regular" },
          { quote: "Ordered for a dinner at home and it arrived like it had left the pass a minute ago. The options for sides made it easy.", author: "Marco, ordered online" },
          { quote: "Warm room, honest wine list and staff who know every grower by name.", author: "Leila, booked for six" },
        ],
      },
      {
        id: "cta",
        type: "cta",
        visible: true,
        variant: "folio",
        heading: "Save your seat at the table",
        text: "Tell us when you'd like to come. We'll confirm your table shortly.",
        ctaLabel: "See the menu",
        image: photos.fineDining,
      },
      {
        id: "contact",
        type: "contact",
        visible: true,
        variant: "folio",
        heading: "Come and find us",
        address: "Your address here",
        phone: "+00 0000 000000",
        whatsapp: "",
        email: "",
        hours: [
          { days: "Tuesday to Thursday", time: "17:00 to 23:00" },
          { days: "Friday and Saturday", time: "12:00 to 00:00" },
          { days: "Sunday", time: "12:00 to 22:00" },
        ],
        showMap: true,
      },
    ],
  },
};
