import { demoLogos } from "../logos";
import { fontStack } from "../fonts";
import { photos } from "../images";
import { colorSet } from "../palettes";
import type { Template } from "./types";

/**
 * Drinks to go, with the most motion of any template: drinks spin in and
 * out on a round stage, stickers float, content comes into focus as you
 * scroll, a pinned how-it-works story fills a cup, the story lights up word
 * by word, two bands of words cross and speed up with scrolling, and cards
 * tilt toward the pointer and send the drink flying into the cart. Made for
 * coffee to go, bubble tea, juice and smoothie bars, and dessert drinks.
 */
export const pour: Template = {
  id: "pour",
  name: "Pour",
  fits: "Coffee to go, bubble tea, juice and smoothie bars (most animated)",
  look: "bold",
  demo: "pour-and-go",
  preview: photos.icedLatte,
  config: {
    name: "Your Drinks",
    tagline: "Coffee, tea and fresh juice to go",
    logo: demoLogos.cup,
    brand: { header: "both", footer: "both" },
    theme: {
      ...colorSet("Fizz").light,
      dark: colorSet("Fizz").dark,
      appearance: "both",
      fontHeading: fontStack("Bricolage Grotesque"),
      fontBody: fontStack("Plus Jakarta Sans"),
      radius: "24px",
      headingWeight: "800",
      headingTransform: "none",
      headingTracking: "-0.04em",
      motion: "rich",
      reveal: "focus",
    },
    layout: { header: "solid", nav: "chips", mode: "single", pages: { reserve: false } },
    seo: { title: "Your Drinks", description: "Iced coffee, matcha, bubble tea and fresh juice. Order ahead in a tap and pick it up on the way." },
    footer: { legal: "", note: "Poured fresh, ready when you are." },
    sections: [
      {
        id: "hero",
        type: "hero",
        visible: true,
        variant: "stage",
        eyebrow: "Order ahead, skip the line",
        heading: "Your drink, ready before you are",
        subheading: "Iced coffee, matcha, boba and fresh juice. Tap to order, we pour it fresh, you grab it on the way.",
        ctaLabel: "Order a drink",
        secondaryCtaLabel: "Our story",
        image: photos.icedLatte,
        slides: [photos.matchaLatte, photos.bubbleTea, photos.mintLemonade],
        badgeText: "poured fresh • ready in 3 min • ",
      },
      {
        id: "marquee",
        type: "marquee",
        visible: true,
        variant: "cross",
        items: ["Iced latte", "Matcha", "Boba", "Cold brew", "Lemonade", "Smoothies"],
      },
      { id: "menu", type: "menu", visible: true, variant: "cups", eyebrow: "Fresh today", heading: "Pick your pour" },
      {
        id: "highlights",
        type: "highlights",
        visible: true,
        variant: "steps",
        items: [
          { title: "Tap to order", text: "Pick your drink, size and milk on the site. No queue, no shouting." },
          { title: "We pour it fresh", text: "Your order goes straight to the bar and we make it the moment it lands." },
          { title: "Grab and go", text: "Collect it from the counter with your name on it. About three minutes." },
        ],
      },
      {
        id: "about",
        type: "about",
        visible: true,
        variant: "reveal",
        eyebrow: "Why we pour",
        heading: "Good drinks should fit a busy day, so we made the fastest good cup in town.",
        body: "We roast our espresso in small batches, whisk matcha to order, press juice when you ask for it and cook our boba fresh every few hours.\n\nThen we take away everything that makes you wait.",
        image: photos.lemonades,
      },
      {
        id: "offers",
        type: "offers",
        visible: true,
        variant: "sticker",
        heading: "Happy pours",
        items: [
          { title: "Morning double", description: "Any two coffees before 10 am, one price.", code: "EARLY2", image: photos.glassLatte },
          { title: "Boba Wednesdays", description: "Free topping on any milk tea, all day Wednesday.", code: "BOBA", image: photos.bubbleTea },
        ],
      },
      {
        id: "gallery",
        type: "gallery",
        visible: true,
        variant: "marquee",
        heading: "Fresh off the bar",
        images: [
          { src: photos.smoothies, alt: "Smoothies with fruit" },
          { src: photos.strawberryCooler, alt: "Strawberry coolers" },
          { src: photos.matchaLatte, alt: "Matcha latte" },
          { src: photos.hibiscusTea, alt: "Hibiscus iced tea" },
          { src: photos.freakshake, alt: "Cookie freakshake" },
        ],
      },
      {
        id: "testimonials",
        type: "testimonials",
        visible: true,
        variant: "cards",
        heading: "Regulars say",
        items: [
          { quote: "I order on my walk from the metro and it's waiting for me. The iced caramel latte is perfect every time.", author: "Lina, every weekday" },
          { quote: "Real brown sugar boba that's still warm. Nobody else does it this fresh.", author: "Omar, boba fan" },
          { quote: "The mint lemonade saved my summer. Fast, friendly and never watered down.", author: "Priya, office crew" },
        ],
      },
      {
        id: "cta",
        type: "cta",
        visible: true,
        variant: "blob",
        heading: "Thirsty? It's three minutes away",
        text: "Order now and pick it up on your way.",
        ctaLabel: "Order a drink",
        image: photos.orangeJuice,
      },
      {
        id: "contact",
        type: "contact",
        visible: true,
        variant: "chips",
        heading: "Find the bar",
        address: "Your address here",
        phone: "+00 0000 000000",
        whatsapp: "",
        email: "",
        hours: [
          { days: "Sunday to Thursday", time: "07:00 to 23:00" },
          { days: "Friday and Saturday", time: "08:00 to 00:00" },
        ],
        showMap: true,
      },
    ],
  },
};
