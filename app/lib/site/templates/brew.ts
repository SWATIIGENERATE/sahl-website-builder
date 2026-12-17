import { demoLogos } from "../logos";
import { colorSet } from "../palettes";
import { fontStack } from "../fonts";
import { photos } from "../images";
import type { Template } from "./types";

/**
 * Animated, minimal coffee and drinks template. Big typography, rotating
 * badge, marquee and staggered tiles. Works for juice bars, bakeries and
 * dessert shops by swapping colours and photos.
 */
export const brew: Template = {
  id: "brew",
  name: "Brew",
  fits: "Coffee, drinks, desserts and bakeries (animated)",
  look: "bold",
  demo: "brew-lab",
  preview: photos.coffeeCheers,
  config: {
    name: "Your Coffee",
    tagline: "Specialty coffee",
    logo: demoLogos.bean,
    brand: { header: "both", footer: "both" },
    theme: {
      ...colorSet("Espresso").light,
      dark: colorSet("Espresso").dark,
      appearance: "both",
      fontHeading: fontStack("Space Grotesk"),
      fontBody: fontStack("DM Sans"),
      radius: "24px",
      headingWeight: "700",
      headingTransform: "none",
      headingTracking: "-0.04em",
      fontAccent: fontStack("Caveat"),
      motion: "rich",
    },
    layout: { header: "solid", nav: "split", mode: "single", pages: { reserve: false } },
    seo: { title: "Your Coffee", description: "Specialty coffee and pastries. Order ahead and skip the queue." },
    footer: { legal: "", note: "Roasted small, brewed slow." },
    sections: [
      {
        id: "hero",
        type: "hero",
        visible: true,
        variant: "typographic",
        eyebrow: "Order ahead, skip the queue",
        heading: "Good coffee changes the whole day",
        subheading: "Single-origin beans, roasted every week, brewed by people who care.",
        ctaLabel: "Order now",
        secondaryCtaLabel: "See drinks",
        image: photos.coffeeCheers,
        badgeText: "freshly roasted • every week • ",
      },
      {
        id: "marquee",
        type: "marquee",
        visible: true,
        items: ["Espresso", "Flat white", "Cold brew", "Iced latte", "Pastries", "Single origin"],
      },
      { id: "menu", type: "menu", visible: true, variant: "tiles", eyebrow: "Today", heading: "Drinks and bakes" },
      {
        id: "about",
        type: "about",
        visible: true,
        variant: "statement",
        eyebrow: "Our way",
        heading: "We roast in small batches, so every cup tastes like it should.",
        body: "Direct trade beans from farms we know by name. Roasted on Mondays, gone by Sunday.",
        image: photos.coffeeBeans,
      },
      {
        id: "highlights",
        type: "highlights",
        visible: true,
        variant: "tiles",
        image: photos.coffeeBeans,
        items: [
          { title: "12", text: "Single origins a year" },
          { title: "18 h", text: "Cold brew steep" },
          { title: "93°", text: "Every pour, every time" },
          { title: "400+", text: "Cups a day" },
        ],
      },
      {
        id: "gallery",
        type: "gallery",
        visible: true,
        variant: "squares",
        heading: "Moments",
        images: [
          { src: photos.latteArtPour, alt: "Latte art" },
          { src: photos.coffeeTable, alt: "Coffee with friends" },
          { src: photos.raspberryCake, alt: "Raspberry cake" },
          { src: photos.coldBrew, alt: "Cold brew" },
        ],
      },
      {
        id: "testimonials",
        type: "testimonials",
        visible: true,
        variant: "tickets",
        image: photos.coffeeTable,
        heading: "Regulars say",
        items: [
          { quote: "The flat white is the best in town and the team remembers my order.", author: "Daily regular" },
          { quote: "Cold brew that actually tastes like coffee. Ordering ahead saves my mornings.", author: "Office crew" },
          { quote: "Come for the coffee, stay for the raspberry cake.", author: "Weekend guest" },
        ],
      },
      {
        id: "cta",
        type: "cta",
        visible: true,
        variant: "split",
        heading: "Your usual, ready when you arrive",
        text: "Order ahead for pickup and skip the line.",
        ctaLabel: "Order ahead",
        image: photos.icedLatte,
      },
      // Used by the Offers page (hidden on the home page until switched on).
      {
        id: "offers",
        type: "offers",
        visible: false,
        variant: "coupon",
        heading: "Offers",
        items: [
          { title: "Morning combo", description: "Any coffee and a pastry before 10 am.", code: "EARLY", image: photos.cappuccino },
          { title: "Bring your cup", description: "A little off every drink when you bring your own cup.", code: "", image: photos.coffeeBeans },
        ],
      },
      {
        id: "contact",
        type: "contact",
        visible: true,
        variant: "ticket",
        heading: "Come by",
        address: "Your address here",
        phone: "+00 0000 000000",
        whatsapp: "",
        email: "",
        hours: [
          { days: "Weekdays", time: "07:00 to 20:00" },
          { days: "Weekends", time: "08:00 to 22:00" },
        ],
      },
    ],
  },
};
