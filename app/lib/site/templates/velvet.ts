import { fontStack } from "../fonts";
import { dessertPhotos, photos } from "../images";
import { colorSet } from "../palettes";
import type { Template } from "./types";

/**
 * An original demo mark: a cake on a stand with a cherry, in gold line on a
 * scalloped bordeaux seal. No lettering, so it still fits after a rename.
 */
const velvetLogo = (() => {
  const n = 22;
  const c = 60;
  const r = 52;
  const bump = r * Math.sin(Math.PI / n) * 1.08;
  const pt = (i: number) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    return `${(c + r * Math.cos(a)).toFixed(2)} ${(c + r * Math.sin(a)).toFixed(2)}`;
  };
  let seal = `M${pt(0)}`;
  for (let i = 1; i <= n; i++) seal += `A${bump.toFixed(2)} ${bump.toFixed(2)} 0 0 1 ${pt(i)}`;
  const markup =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">` +
    `<path d="${seal}Z" fill="#6e2a35"/>` +
    `<circle cx="60" cy="60" r="44" fill="none" stroke="#d6ad7c" stroke-width="1" stroke-dasharray="2 3"/>` +
    `<path d="M38 62h44v14H38Z" fill="none" stroke="#d6ad7c" stroke-width="2.2" stroke-linejoin="round"/>` +
    `<path d="M42 50h36v12H42Z" fill="none" stroke="#d6ad7c" stroke-width="2.2" stroke-linejoin="round"/>` +
    `<path d="M38 66q5.5 5 11 0t11 0 11 0 11 0" fill="none" stroke="#d6ad7c" stroke-width="1.6"/>` +
    `<path d="M42 54q4.5 4 9 0t9 0 9 0 9 0" fill="none" stroke="#d6ad7c" stroke-width="1.6"/>` +
    `<path d="M30 80h60M54 80l-2 8h16l-2-8M46 90h28" fill="none" stroke="#d6ad7c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<circle cx="60" cy="43" r="4.6" fill="#f1dcd3"/>` +
    `<path d="M60 39q2-7 8-9" fill="none" stroke="#d6ad7c" stroke-width="1.6" stroke-linecap="round"/>` +
    `</svg>`;
  const b64 = typeof btoa === "function" ? btoa(markup) : Buffer.from(markup).toString("base64");
  return `data:image/svg+xml;base64,${b64}`;
})();

/**
 * Cakes, desserts and patisserie, in quiet luxury: porcelain and cocoa
 * colours with a bordeaux ribbon, Bodoni Moda with italics, a calligraphy
 * script and the scalloped edge of a cake doily. A glass cloche lifts to
 * reveal each cake, cakes sit on the shelves of a vitrine, offers hang as
 * gift tags, reviews are a deck of thank-you cards, and the custom cake
 * request form comes in a box tied with a ribbon. Made for cake shops,
 * patisseries, dessert bars and home bakers who take celebration orders.
 */
export const velvet: Template = {
  id: "velvet",
  name: "Velvet",
  fits: "Cake shops, patisseries and dessert bars (celebration cake requests)",
  look: "elegant",
  demo: "rosette-patisserie",
  preview: dessertPhotos.floralCake,
  config: {
    name: "Your Patisserie",
    tagline: "Cakes and patisserie, made by hand",
    logo: velvetLogo,
    brand: { header: "name", footer: "name" },
    theme: {
      ...colorSet("Rosewater").light,
      dark: colorSet("Rosewater").dark,
      appearance: "both",
      fontHeading: fontStack("Bodoni Moda"),
      fontBody: fontStack("Montserrat"),
      fontAccent: fontStack("Great Vibes"),
      radius: "24px",
      headingWeight: "500",
      headingTransform: "none",
      headingTracking: "-0.02em",
      motion: "rich",
      reveal: "rise",
    },
    layout: { header: "solid", nav: "boutique", mode: "single" },
    ordering: { enabled: true },
    reservation: {
      kind: "order",
      heading: "Order a celebration cake",
      text: "Tell us the day, how many it should serve and your idea. We'll reply to confirm the design and price.",
      maxGuests: 50,
    },
    seo: { title: "Your Patisserie", description: "Celebration cakes, macarons and French pastries, made by hand every morning. Order online or request a custom cake." },
    footer: { legal: "", note: "Baked with butter, patience and love" },
    sections: [
      {
        id: "hero",
        type: "hero",
        visible: true,
        variant: "cloche",
        eyebrow: "Fresh from the atelier",
        heading: "Cakes for the moments you will remember",
        subheading: "Layer cakes, macarons and French pastries, made by hand every morning. Order today's bakes or ask us for the cake of your dreams.",
        ctaLabel: "Order a cake",
        secondaryCtaLabel: "Our story",
        image: dessertPhotos.floralCake,
        slides: [dessertPhotos.berryTier, dessertPhotos.macaronDrip, photos.chocolateCake, dessertPhotos.blackForest],
        badgeText: "made by hand · every morning · ",
      },
      {
        id: "highlights",
        type: "highlights",
        visible: true,
        variant: "seals",
        items: [
          { title: "Made each morning", text: "Every cake and pastry is baked the day you collect it. Nothing frozen, ever." },
          { title: "Real butter", text: "French butter, Belgian chocolate, Madagascar vanilla and fruit at its best." },
          { title: "Your cake, your way", text: "Choose the size, sponge and message. Custom designs with two days' notice." },
          { title: "Boxed with care", text: "Delivered chilled in our ribboned boxes, or ready for you at the counter." },
        ],
      },
      { id: "menu", type: "menu", visible: true, variant: "vitrine", eyebrow: "In the vitrine today", heading: "Choose your sweet" },
      {
        id: "about",
        type: "about",
        visible: true,
        variant: "atelier",
        eyebrow: "Our atelier",
        heading: "Every cake begins with a little patience",
        body: "We started with one oven, a whisk and a family recipe for sponge so light it barely holds the cream. Today our small team still bakes everything by hand, in small batches, each morning before the doors open.\n\nWe choose our butter, chocolate and fruit the way a chef chooses a wine, and we never rush a ganache. When you take home one of our boxes, you take home the best of our day.",
        image: dessertPhotos.piping,
        image2: dessertPhotos.macaronsRibbon,
        badge: "Since 2012",
        signature: "With love, the bakers",
      },
      {
        id: "offers",
        type: "offers",
        visible: true,
        variant: "tags",
        heading: "Little treats",
        items: [
          { title: "A box of twelve", description: "Pick any twelve macarons and get two more on us.", code: "TWELVE", image: dessertPhotos.macarons },
          { title: "Birthday week", description: "A free message plaque and candles on any celebration cake.", code: "CANDLES", image: dessertPhotos.raspberrySlice },
          { title: "Afternoon tea for two", description: "Two pastries and two drinks, every weekday from 3 pm.", code: "TEATIME", image: dessertPhotos.lemonTart },
        ],
      },
      {
        id: "testimonials",
        type: "testimonials",
        visible: true,
        variant: "notes",
        heading: "Notes from our guests",
        items: [
          { quote: "The most beautiful birthday cake we have ever had, and it tasted even better than it looked. Our guests are still talking about it.", author: "Leila M." },
          { quote: "Their pistachio macarons are perfect: crisp, chewy and not too sweet. I order a box every Friday.", author: "Daniel R." },
          { quote: "They turned my sketch into a three-tier wedding cake. Calm, kind and so talented.", author: "Amira & Josh" },
          { quote: "Light sponge, real cream, berries at their best. This is what cake should be.", author: "Sofia K." },
        ],
      },
      {
        id: "gallery",
        type: "gallery",
        visible: true,
        variant: "cameo",
        heading: "Sweet moments",
        images: [
          { src: dessertPhotos.berryTier, alt: "Berry celebration cake" },
          { src: dessertPhotos.macarons, alt: "Macarons" },
          { src: dessertPhotos.tiramisu, alt: "Tiramisu" },
          { src: dessertPhotos.lemonTart, alt: "Lemon meringue tart" },
          { src: dessertPhotos.honeyCake, alt: "Honey layer cake" },
          { src: dessertPhotos.cheesecake, alt: "Blueberry cheesecake" },
          { src: dessertPhotos.redVelvet, alt: "Red velvet cupcake" },
          { src: dessertPhotos.chocolateTart, alt: "Chocolate tart" },
        ],
      },
      {
        id: "cta",
        type: "cta",
        visible: true,
        variant: "preorder",
        heading: "A cake made just for you",
        text: "Birthdays, weddings, a quiet thank you. Tell us the day and your idea, and our pastry chef will design it with you. Two days' notice is all we need.",
        ctaLabel: "Or shop today's cakes",
        image: dessertPhotos.dripCake,
      },
      {
        id: "contact",
        type: "contact",
        visible: true,
        variant: "box",
        heading: "Visit the atelier",
        address: "Your address here",
        phone: "+00 0000 000000",
        whatsapp: "",
        email: "",
        hours: [
          { days: "Tuesday to Sunday", time: "08:00 to 21:00" },
          { days: "Monday", time: "Closed, we're baking" },
        ],
        showMap: true,
      },
    ],
  },
};
