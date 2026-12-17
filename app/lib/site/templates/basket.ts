import { fontStack } from "../fonts";
import { asianPhotos, photos } from "../images";
import { colorSet } from "../palettes";
import type { Template } from "./types";

/**
 * Simple and delivery-first, like the food apps guests already know: a
 * search-first header with today's hours on a thin strip, a friendly hero
 * with order types and a live "popular" dish card, round category photos
 * that filter the dishes, clean white cards with big Add buttons, bold deal
 * cards, and a full menu with a category sidebar. Made for everyday
 * restaurants, cloud kitchens, tiffin services and multi-cuisine delivery.
 */
export const basket: Template = {
  id: "basket",
  name: "Basket",
  fits: "Delivery kitchens, cloud kitchens and everyday multi-cuisine restaurants",
  look: "simple",
  demo: "tiffin-and-co",
  preview: photos.curry,
  config: {
    name: "Your Kitchen",
    tagline: "Fresh, home-style food, delivered hot",
    brand: { header: "both", footer: "both" },
    theme: {
      ...colorSet("Basil").light,
      dark: colorSet("Basil").dark,
      appearance: "both",
      fontHeading: fontStack("Poppins"),
      fontBody: fontStack("Inter"),
      radius: "12px",
      headingWeight: "700",
      headingTransform: "none",
      headingTracking: "-0.02em",
      motion: "subtle",
      reveal: "rise",
    },
    layout: { header: "solid", nav: "dash", mode: "single" },
    ordering: { enabled: true },
    seo: { title: "Your Kitchen | Order online", description: "Fresh, home-style food delivered hot. Browse the menu and order online for delivery or pickup." },
    footer: { legal: "", note: "Cooked fresh every day and packed with care." },
    sections: [
      {
        id: "hero",
        type: "hero",
        visible: true,
        variant: "dash",
        eyebrow: "Now delivering near you",
        heading: "Good food, right at your door",
        subheading: "Home-style curries, biryani, rolls and more, cooked fresh when you order. Pick delivery or pickup and you're done in a minute.",
        ctaLabel: "Order now",
        secondaryCtaLabel: "About us",
        image: photos.curry,
        badgeText: "Hot and fresh in 30 min",
      },
      {
        id: "highlights",
        type: "highlights",
        visible: true,
        variant: "dash",
        items: [
          { title: "Pick your dishes", text: "Browse by category or search. Choose sizes and extras the way you like." },
          { title: "Pay your way", text: "Pay online or cash on delivery. No account needed." },
          { title: "Cooked fresh", text: "We start cooking the moment your order comes in." },
          { title: "At your door", text: "Delivered hot, or ready for pickup when you arrive." },
        ],
      },
      { id: "menu", type: "menu", visible: true, variant: "dash", eyebrow: "What are you craving?", heading: "Popular right now" },
      {
        id: "offers",
        type: "offers",
        visible: true,
        variant: "dash",
        heading: "Today's deals",
        items: [
          { title: "20% off your first order", description: "New here? Welcome. Use the code at checkout.", code: "HELLO20", image: photos.biryani },
          { title: "Free dessert over 799", description: "A gulab jamun box on us with any order over 799.", code: "SWEET", image: photos.sundae },
          { title: "Lunch combo at 249", description: "Curry, rice, roti and a drink, every weekday till 4 pm.", code: "LUNCH", image: photos.paneer },
        ],
      },
      {
        id: "about",
        type: "about",
        visible: true,
        variant: "dash",
        eyebrow: "About us",
        heading: "A neighbourhood kitchen that cooks like home",
        body: "We started with one stove and our family's recipes, cooking lunch for the office next door. Word spread, and today we cook for thousands of homes a week.\n\nThe recipes haven't changed: fresh vegetables every morning, spices we roast ourselves, and no shortcuts.",
        image: photos.chefChopping,
        image2: photos.samosa,
        badge: "Since 2016",
        signature: "The kitchen team",
      },
      {
        id: "testimonials",
        type: "testimonials",
        visible: true,
        variant: "dash",
        heading: "What our customers say",
        items: [
          { quote: "Always on time and still hot. The dal makhani tastes exactly like home.", author: "Priya S." },
          { quote: "The biryani portions are huge and the raita is perfect. Our Friday night go-to.", author: "Rahul M." },
          { quote: "Ordering takes a minute and paying cash on delivery is so easy.", author: "Anita K." },
          { quote: "Great lunch combos for the whole office. They never miss an item.", author: "Vikram T." },
        ],
      },
      {
        id: "gallery",
        type: "gallery",
        visible: false,
        variant: "dash",
        heading: "From our kitchen",
        images: [
          { src: photos.biryani, alt: "Chicken biryani" },
          { src: photos.paneer, alt: "Paneer tikka" },
          { src: photos.samosa, alt: "Samosas" },
          { src: asianPhotos.friedRice, alt: "Fried rice" },
          { src: photos.burger, alt: "Burger" },
        ],
      },
      { id: "marquee", type: "marquee", visible: false, variant: "band", items: ["Fresh every day", "Delivered hot", "Pay your way"] },
      {
        id: "cta",
        type: "cta",
        visible: true,
        variant: "dash",
        heading: "Hungry? Your order is a minute away",
        text: "Delivery or pickup, cash or online. Your food is cooked fresh the moment you order.",
        ctaLabel: "Order now",
        image: photos.biryani,
      },
      {
        id: "contact",
        type: "contact",
        visible: true,
        variant: "dash",
        heading: "Find us",
        address: "Your address here",
        phone: "+00 0000 000000",
        whatsapp: "",
        email: "",
        hours: [{ days: "Every day", time: "11:00 to 23:00" }],
        showMap: true,
      },
    ],
  },
};
