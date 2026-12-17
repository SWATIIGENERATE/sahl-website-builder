import { demoLogos } from "../logos";
import { fontStack } from "../fonts";
import { photos } from "../images";
import { colorSet } from "../palettes";
import type { Template } from "./types";

/**
 * Luxury fine dining with an editorial, printed-menu look: a centred header
 * with the links on a ruled row, big serif type beside an arched photo,
 * small spaced capitals and hairlines instead of script and ornaments, the
 * menu as numbered courses on a framed card, a chapter-style story, a
 * filmstrip gallery, large italic quotes and the booking form on a framed
 * card like an invitation.
 */
export const maison: Template = {
  id: "maison",
  name: "Maison",
  fits: "Fine dining, upscale and heritage restaurants",
  look: "elegant",
  demo: "spice-garden",
  preview: photos.fineDining,
  config: {
    name: "Your Restaurant",
    tagline: "Fine dining",
    logo: demoLogos.crest,
    brand: { header: "both", footer: "both" },
    theme: {
      ...colorSet("Midnight gold").light,
      dark: colorSet("Midnight gold").dark,
      appearance: "both",
      fontHeading: fontStack("Cormorant Garamond"),
      fontBody: fontStack("Jost"),
      decor: "none",
      reveal: "focus",
      radius: "0px",
      headingWeight: "400",
      headingTransform: "none",
      headingTracking: "-0.02em",
      motion: "rich",
    },
    layout: { header: "solid", nav: "centered", mode: "multi", pages: { reserve: true } },
    reservation: { heading: "Reserve your evening", text: "Choose a date and time. We'll confirm your table and any special request personally.", maxGuests: 12 },
    seo: { title: "Your Restaurant", description: "Fine dining. Reserve a table or order online." },
    footer: { legal: "", note: "Crafted with care, served with grace." },
    sections: [
      {
        id: "hero",
        type: "hero",
        visible: true,
        variant: "editorial",
        eyebrow: "Fine dining since 1998",
        heading: "An evening worth remembering",
        subheading: "Seasonal tasting menus, rare spices and hospitality in the old tradition.",
        ctaLabel: "Order online",
        secondaryCtaLabel: "Our story",
        image: photos.fineDining,
        slides: [photos.curry],
        badgeText: "Est. 1998",
      },
      {
        id: "about",
        type: "about",
        visible: true,
        variant: "chapter",
        eyebrow: "Our story",
        heading: "Recipes carried across three generations",
        body: "Every dish begins at dawn, with whole spices roasted by hand and sauces simmered for hours. We cook the way our grandparents did, and plate it for today.\n\nA quiet room, a considered wine list and a team that remembers your name.",
        image: photos.restaurantInterior,
        image2: photos.chefFlames,
        badge: "The dining room",
        signature: "The Kapoor family",
      },
      { id: "menu", type: "menu", visible: true, variant: "course", eyebrow: "The menu", heading: "À la carte" },
      {
        id: "highlights",
        type: "highlights",
        visible: true,
        variant: "row",
        image: photos.restaurantInterior2,
        items: [
          { title: "1998", text: "Our first evening" },
          { title: "7", text: "Course tasting menu" },
          { title: "120+", text: "Wines in the cellar" },
          { title: "3", text: "Generations of recipes" },
        ],
      },
      {
        id: "gallery",
        type: "gallery",
        visible: true,
        variant: "filmstrip",
        heading: "Inside the house",
        images: [
          { src: photos.restaurantInterior, alt: "Dining room" },
          { src: photos.curry, alt: "Signature curries" },
          { src: photos.vegBiryani, alt: "Royal biryani" },
          { src: photos.chefChopping, alt: "Chef at work" },
          { src: photos.whisky, alt: "The bar" },
        ],
      },
      {
        id: "testimonials",
        type: "testimonials",
        visible: true,
        variant: "press",
        image: photos.fineDining,
        heading: "Kind words",
        items: [
          { quote: "Every course was a quiet surprise. The best dinner we have had this year.", author: "Guest review" },
          { quote: "Impeccable service and a dal I still think about.", author: "Food critic" },
          { quote: "We celebrated our anniversary here. They made it unforgettable.", author: "Anita and Raj" },
        ],
      },
      {
        id: "cta",
        type: "cta",
        visible: true,
        variant: "invitation",
        heading: "Reserve your evening",
        text: "Birthdays, anniversaries or a quiet dinner for two. Tell us when, and we'll have your table ready.",
        ctaLabel: "Book a table",
        image: photos.restaurantInterior,
      },
      // Used by the Offers page (hidden on the home page until switched on).
      {
        id: "offers",
        type: "offers",
        visible: false,
        variant: "cards",
        heading: "Offers",
        items: [
          { title: "Chef's tasting menu", description: "Seven courses with a paired wine flight, Thursday to Saturday.", code: "", image: photos.fineDining },
          { title: "Celebration dinners", description: "A complimentary dessert platter for birthdays and anniversaries.", code: "CELEBRATE", image: photos.caramelDessert },
        ],
      },
      {
        id: "contact",
        type: "contact",
        visible: true,
        variant: "columns",
        heading: "Visit us",
        address: "Your address here",
        phone: "+00 0000 000000",
        whatsapp: "",
        email: "",
        hours: [
          { days: "Tuesday to Sunday", time: "19:00 to 23:30" },
          { days: "Monday", time: "Closed" },
        ],
      },
    ],
  },
};
