import { fontStack } from "../fonts";
import { grillPhotos, photos } from "../images";
import { colorSet } from "../palettes";
import type { Template } from "./types";

/**
 * Barbecue joints, smokehouses, steakhouses, grills and bars. Charcoal and
 * butcher-paper colours with rust and an ember glow, tall condensed
 * capitals, a ticker strip, smoke drifting over the hero with a pit
 * thermometer, the menu chalked on a blackboard, offers on torn butcher
 * paper, reviews pinned up like order slips, a film strip of photos and a
 * neon sign over the booking form.
 */
export const smoke: Template = {
  id: "smoke",
  name: "Smoke",
  fits: "BBQ, smokehouses, steakhouses, grills and bars",
  look: "bold",
  demo: "hickory-pit",
  preview: grillPhotos.ribs,
  config: {
    name: "Your Smokehouse",
    tagline: "Low and slow barbecue",
    brand: { header: "name", footer: "name" },
    theme: {
      ...colorSet("Charcoal").light,
      dark: colorSet("Charcoal").dark,
      appearance: "both",
      fontHeading: fontStack("Anton"),
      fontBody: fontStack("Work Sans"),
      radius: "0px",
      headingWeight: "400",
      headingTransform: "uppercase",
      headingTracking: "0em",
      motion: "rich",
      reveal: "rise",
    },
    layout: { header: "solid", nav: "pit", mode: "single" },
    ordering: { enabled: true },
    reservation: { heading: "Grab a table", text: "Big group or date night, tell us when and we'll save you a spot by the pit.", maxGuests: 20 },
    seo: { title: "Your Smokehouse | BBQ and grill", description: "Brisket, ribs and pulled pork smoked low and slow over real wood. Order online or book a table." },
    footer: { legal: "", note: "Low and slow, since day one" },
    sections: [
      {
        id: "hero",
        type: "hero",
        visible: true,
        variant: "smoke",
        eyebrow: "Real wood · Real fire",
        heading: "Smoked for fourteen hours, gone in four minutes",
        subheading: "Brisket, ribs and pulled pork smoked low and slow over oak, with sides made from scratch and a cold one to wash it down.",
        ctaLabel: "Order now",
        secondaryCtaLabel: "Our story",
        image: grillPhotos.brisket,
        badgeText: "Pit at 225°F",
      },
      {
        id: "highlights",
        type: "highlights",
        visible: true,
        variant: "smoke",
        items: [
          { title: "14 hours", text: "Brisket smoked overnight over oak and hickory." },
          { title: "Real wood", text: "No gas, no shortcuts, just fire and smoke." },
          { title: "House rubs", text: "Our own spice rubs and four house sauces." },
          { title: "Till late", text: "Kitchen open until the meat runs out." },
        ],
      },
      { id: "menu", type: "menu", visible: true, variant: "smoke", eyebrow: "Off the pit", heading: "On the board today" },
      {
        id: "offers",
        type: "offers",
        visible: true,
        variant: "smoke",
        heading: "Deals off the pit",
        items: [
          { title: "Pitmaster platter", description: "Brisket, ribs, pulled pork and two sides for two people.", code: "PLATTER", image: grillPhotos.platter },
          { title: "Rib night", description: "Half rack and a side for the price of a sandwich, every Tuesday.", code: "RIBNIGHT", image: grillPhotos.ribs },
          { title: "Game day box", description: "Wings, sliders and fries for six. Order a day ahead.", code: "GAMEDAY", image: photos.burgerDark },
        ],
      },
      {
        id: "about",
        type: "about",
        visible: true,
        variant: "smoke",
        eyebrow: "The pit",
        heading: "It started with one smoker and a lot of smoke",
        body: "We bought our first smoker second-hand and spent a year of weekends learning to keep it at 225 degrees all night. Friends kept coming back, then friends of friends.\n\nToday the pit runs every night of the week. The wood is still oak and hickory, the brisket still gets fourteen hours, and the sauces are still made by hand.",
        image: photos.chefFlames,
        image2: grillPhotos.sliced,
        badge: "Since 2015",
        signature: "The pitmaster",
      },
      {
        id: "testimonials",
        type: "testimonials",
        visible: true,
        variant: "smoke",
        heading: "Pinned to the wall",
        items: [
          { quote: "Brisket with a bark like that is rare. Juicy, smoky, gone in minutes.", author: "Marcus D." },
          { quote: "The ribs fall off the bone and the mac and cheese is dangerous.", author: "Hannah L." },
          { quote: "Best spot for a big group. Order the platter and thank me later.", author: "Tariq B." },
        ],
      },
      {
        id: "gallery",
        type: "gallery",
        visible: true,
        variant: "smoke",
        heading: "Fire and smoke",
        images: [
          { src: grillPhotos.sliced, alt: "Sliced smoked beef" },
          { src: grillPhotos.skewers, alt: "Grilled skewers" },
          { src: photos.ribs, alt: "Ribs" },
          { src: grillPhotos.steak, alt: "Steak with potatoes" },
          { src: photos.whisky, alt: "Whisky at the bar" },
          { src: grillPhotos.chop, alt: "Grilled chop" },
        ],
      },
      { id: "marquee", type: "marquee", visible: false, variant: "band", items: ["Brisket", "Ribs", "Pulled pork", "Cold beer"] },
      {
        id: "cta",
        type: "cta",
        visible: true,
        variant: "smoke",
        heading: "Pull up a chair",
        text: "Big tables, cold drinks and meat straight off the pit. Book a table, or order a platter to share at home.",
        ctaLabel: "Order a platter",
        image: photos.restaurantInterior2,
      },
      {
        id: "contact",
        type: "contact",
        visible: true,
        variant: "smoke",
        heading: "Find the pit",
        address: "Your address here",
        phone: "+00 0000 000000",
        whatsapp: "",
        email: "",
        hours: [
          { days: "Monday to Thursday", time: "17:00 to 23:00" },
          { days: "Friday to Sunday", time: "12:00 to 01:00" },
        ],
        showMap: true,
      },
    ],
  },
};
