import { fontStack } from "../fonts";
import { asianPhotos, photos } from "../images";
import { colorSet } from "../palettes";
import type { Template } from "./types";

/**
 * Sushi bars, ramen and noodle houses, dim sum and pan-Asian kitchens.
 * Ink and washi-paper colours with one vermilion accent and a calm Mincho
 * serif. The links hang from the header like a noren curtain, a brush ring
 * is drawn round the bowl, a red seal carries the initial, dishes sit in a
 * lacquered bento box, offers hang on paper slips and the story is framed
 * as a hanging scroll.
 */
export const umami: Template = {
  id: "umami",
  name: "Umami",
  fits: "Sushi, ramen, dim sum and pan-Asian restaurants",
  look: "elegant",
  demo: "koji-house",
  preview: asianPhotos.ramen,
  config: {
    name: "Your Noodle House",
    tagline: "Ramen, sushi and small plates",
    brand: { header: "name", footer: "name" },
    theme: {
      ...colorSet("Sumi").light,
      dark: colorSet("Sumi").dark,
      appearance: "both",
      fontHeading: fontStack("Shippori Mincho"),
      fontBody: fontStack("Zen Kaku Gothic New"),
      radius: "0px",
      headingWeight: "600",
      headingTransform: "none",
      headingTracking: "0em",
      motion: "rich",
      reveal: "focus",
    },
    layout: { header: "solid", nav: "noren", mode: "single" },
    ordering: { enabled: true },
    reservation: { heading: "Reserve a seat", text: "Counter or table, tell us when you'd like to come and we'll confirm shortly.", maxGuests: 10 },
    seo: { title: "Your Noodle House | Ramen and sushi", description: "Slow-simmered ramen, hand-rolled sushi and dumplings. Order online or reserve a seat at the counter." },
    footer: { legal: "", note: "Broth on the stove since sunrise." },
    sections: [
      {
        id: "hero",
        type: "hero",
        visible: true,
        variant: "ink",
        eyebrow: "Slow broth · Hand-pulled noodles",
        heading: "Eighteen hours of broth, one perfect bowl",
        subheading: "Rich ramen simmered overnight, sushi rolled to order and dumplings folded by hand every morning. Eat at the counter or take it home.",
        ctaLabel: "Order online",
        secondaryCtaLabel: "Our story",
        image: asianPhotos.ramen,
        badgeText: "Open till late",
      },
      {
        id: "highlights",
        type: "highlights",
        visible: true,
        variant: "ink",
        items: [
          { title: "18-hour broth", text: "Pork and chicken bones simmered overnight, every night." },
          { title: "Noodles daily", text: "Made in-house each morning, with the right bite." },
          { title: "Fish from the market", text: "Sushi fish chosen at dawn and cut to order." },
          { title: "Ready to travel", text: "Broth and noodles packed apart, so they arrive just right." },
        ],
      },
      { id: "menu", type: "menu", visible: true, variant: "ink", eyebrow: "Menu", heading: "From the kitchen and the sushi bar" },
      {
        id: "about",
        type: "about",
        visible: true,
        variant: "ink",
        eyebrow: "Our story",
        heading: "A small counter, a big pot and a lot of patience",
        body: "We opened with eight seats at a wooden counter and one pot of broth that never left the stove. Guests came for the ramen and stayed for the conversation.\n\nToday the counter is a little longer, but the rules are the same: broth simmered overnight, noodles made each morning, and every bowl finished in front of you.",
        image: asianPhotos.udon,
        image2: asianPhotos.dimSum,
        badge: "Since 2014",
        signature: "Chef and the counter team",
      },
      {
        id: "offers",
        type: "offers",
        visible: true,
        variant: "ink",
        heading: "This week",
        items: [
          { title: "Ramen and gyoza", description: "Any ramen with five pan-fried gyoza, weekdays before 6 pm.", code: "SLURP", image: asianPhotos.gyoza },
          { title: "Sushi for two", description: "Sixteen pieces chosen by the chef, with miso soup.", code: "OMAKASE", image: asianPhotos.sushiSpread },
          { title: "Late-night bowls", description: "15% off every bowl ordered after 10 pm.", code: "LATE15", image: asianPhotos.laksa },
        ],
      },
      {
        id: "testimonials",
        type: "testimonials",
        visible: true,
        variant: "ink",
        heading: "Words from the counter",
        items: [
          { quote: "The tonkotsu is the richest I've had outside Japan. I dream about that broth.", author: "Kenji A." },
          { quote: "Fresh, beautiful sushi and the kindest service. Sit at the counter if you can.", author: "Maya R." },
          { quote: "Delivery arrived with the noodles packed apart from the broth, perfect every time.", author: "Omar F." },
        ],
      },
      {
        id: "gallery",
        type: "gallery",
        visible: true,
        variant: "ink",
        heading: "At the counter",
        images: [
          { src: asianPhotos.sushiBoat, alt: "Sushi boat" },
          { src: asianPhotos.nigiri, alt: "Nigiri with chopsticks" },
          { src: asianPhotos.dumplings, alt: "Steamed dumplings" },
          { src: asianPhotos.padThai, alt: "Pad thai" },
          { src: asianPhotos.dragonRoll, alt: "Dragon roll" },
          { src: asianPhotos.chowMein, alt: "Wok-fried noodles" },
          { src: asianPhotos.sushiRolls, alt: "Salmon rolls" },
          { src: asianPhotos.laksa, alt: "Laksa" },
        ],
      },
      { id: "marquee", type: "marquee", visible: false, variant: "band", items: ["Ramen", "Sushi", "Gyoza", "Bao"] },
      {
        id: "cta",
        type: "cta",
        visible: true,
        variant: "ink",
        heading: "A seat at the counter is waiting",
        text: "Watch your bowl come together in front of you. Reserve a seat, or order a bowl to enjoy at home.",
        ctaLabel: "Order a bowl",
        image: asianPhotos.nigiriPlate,
      },
      {
        id: "contact",
        type: "contact",
        visible: true,
        variant: "ink",
        heading: "Visit the counter",
        address: "Your address here",
        phone: "+00 0000 000000",
        whatsapp: "",
        email: "",
        hours: [
          { days: "Tuesday to Sunday", time: "12:00 to 23:30" },
          { days: "Monday", time: "Closed" },
        ],
        showMap: true,
      },
    ],
  },
};
