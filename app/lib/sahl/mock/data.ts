import { asianPhotos, dessertPhotos, grillPhotos, photos } from "~/lib/site/images";
import type { SahlCategory, SahlCharge, SahlItem, SahlStore, SahlTax } from "../types";

/** Dummy stores, keyed by orderingURL (the same key the QR app uses). */
export const mockStores: Record<string, SahlStore> = {
  "tiffin-and-co": {
    storeId: "store_tiffin",
    storeName: "Tiffin & Co",
    storeLogo: "",
    currency: "INR",
    orderTypes: ["DELIVERY", "PICKUP"],
    paymentTypes: ["CASH", "CARD"],
    cashOrderLimit: 3000,
  },
  "koji-house": {
    storeId: "store_koji",
    storeName: "Koji House",
    storeLogo: "",
    currency: "AED",
    orderTypes: ["PICKUP", "DELIVERY", "DINE_IN"],
    paymentTypes: ["CASH", "CARD"],
  },
  "hickory-pit": {
    storeId: "store_hickory",
    storeName: "Hickory Pit",
    storeLogo: "",
    currency: "AED",
    orderTypes: ["PICKUP", "DELIVERY", "DINE_IN"],
    paymentTypes: ["CASH", "CARD"],
  },
  "rosette-patisserie": {
    storeId: "store_rosette",
    storeName: "Rosette Patisserie",
    storeLogo: "",
    currency: "AED",
    orderTypes: ["PICKUP", "DELIVERY"],
    paymentTypes: ["CASH", "CARD", "ONLINE"],
  },
  "halcyon-kitchen": {
    storeId: "store_halcyon",
    storeName: "Halcyon Kitchen",
    storeLogo: "",
    currency: "AED",
    orderTypes: ["PICKUP", "DELIVERY", "DINE_IN"],
    paymentTypes: ["CASH", "CARD", "ONLINE"],
  },
  "spice-garden": {
    storeId: "store_spice_garden",
    storeName: "Spice Garden",
    storeLogo: "",
    currency: "INR",
    orderTypes: ["PICKUP", "DELIVERY", "DINE_IN"],
    paymentTypes: ["CASH", "CARD", "ONLINE"],
    cashOrderLimit: 3000,
  },
  "al-bait": {
    storeId: "store_al_bait",
    storeName: "Al Bait Kitchen",
    storeLogo: "",
    currency: "AED",
    orderTypes: ["PICKUP", "DELIVERY", "DRIVE_THROUGH"],
    paymentTypes: ["CASH", "CARD"],
  },
  "olive-and-ember": {
    storeId: "store_olive_ember",
    storeName: "Olive & Ember",
    storeLogo: "",
    currency: "AED",
    orderTypes: ["PICKUP", "DELIVERY", "DINE_IN"],
    paymentTypes: ["CASH", "CARD", "ONLINE"],
  },
  "slice-house": {
    storeId: "store_slice_house",
    storeName: "Slice House",
    storeLogo: "",
    currency: "INR",
    orderTypes: ["DELIVERY", "PICKUP"],
    paymentTypes: ["CASH", "CARD"],
    cashOrderLimit: 2500,
  },
  "brew-lab": {
    storeId: "store_brew_lab",
    storeName: "Brew Lab",
    storeLogo: "",
    currency: "AED",
    orderTypes: ["PICKUP", "DELIVERY", "DINE_IN"],
    paymentTypes: ["CASH", "CARD", "ONLINE"],
  },
  "pour-and-go": {
    storeId: "store_pour_go",
    storeName: "Pour & Go",
    storeLogo: "",
    currency: "AED",
    orderTypes: ["PICKUP", "DELIVERY", "DRIVE_THROUGH"],
    paymentTypes: ["CASH", "CARD"],
  },
};

/** Shorthand for a menu item. */
function item(
  _id: string,
  title: string,
  price: number,
  img_url: string,
  description: string,
  extra: Partial<SahlItem> = {},
): SahlItem {
  return { _id, title, price, img_url, description, available: true, ...extra };
}

const breads = {
  _id: "grp_bread",
  title: "Add bread",
  max_selectable: 3,
  options: [
    { _id: "opt_butter_naan", title: "Butter naan", price: 60 },
    { _id: "opt_garlic_naan", title: "Garlic naan", price: 70 },
    { _id: "opt_roti", title: "Tandoori roti", price: 30 },
  ],
};

const crust = {
  _id: "grp_crust",
  title: "Crust and extras",
  max_selectable: 2,
  options: [
    { _id: "opt_cheese_burst", title: "Cheese burst", price: 99 },
    { _id: "opt_thin", title: "Thin crust", price: 0 },
    { _id: "opt_jalapeno", title: "Extra jalapeños", price: 40 },
  ],
};

const milk = {
  _id: "grp_milk",
  title: "Milk and extras",
  max_selectable: 2,
  options: [
    { _id: "opt_oat", title: "Oat milk", price: 3 },
    { _id: "opt_almond", title: "Almond milk", price: 3 },
    { _id: "opt_shot", title: "Extra shot", price: 4 },
    { _id: "opt_vanilla", title: "Vanilla syrup", price: 2 },
  ],
};

const cupSize = {
  _id: "grp_cup_size",
  title: "Cup size",
  max_selectable: 1,
  min_selectable: 1,
  options: [
    { _id: "opt_size_s", title: "Small, 8 oz", price: 0 },
    { _id: "opt_size_m", title: "Medium, 12 oz", price: 3 },
    { _id: "opt_size_l", title: "Large, 16 oz", price: 5 },
  ],
};

const sweetness = {
  _id: "grp_sweet",
  title: "Sweetness",
  max_selectable: 1,
  options: [
    { _id: "opt_sweet_0", title: "No sugar", price: 0 },
    { _id: "opt_sweet_50", title: "Half sweet", price: 0 },
    { _id: "opt_sweet_100", title: "Regular", price: 0 },
  ],
};

const toppings = {
  _id: "grp_toppings",
  title: "Toppings",
  max_selectable: 2,
  options: [
    { _id: "opt_boba", title: "Brown sugar boba", price: 4 },
    { _id: "opt_jelly", title: "Lychee jelly", price: 3 },
    { _id: "opt_cream", title: "Cheese foam", price: 5 },
  ],
};

const doneness = {
  _id: "grp_doneness",
  title: "How would you like it?",
  max_selectable: 1,
  min_selectable: 1,
  options: [
    { _id: "opt_rare", title: "Medium rare", price: 0 },
    { _id: "opt_medium", title: "Medium", price: 0 },
    { _id: "opt_well", title: "Well done", price: 0 },
  ],
};

const grillSides = {
  _id: "grp_sides",
  title: "Sides",
  max_selectable: 2,
  options: [
    { _id: "opt_fries", title: "Rosemary fries", price: 12 },
    { _id: "opt_mash", title: "Truffle mash", price: 16 },
    { _id: "opt_greens", title: "Charred greens", price: 14 },
    { _id: "opt_salad", title: "House salad", price: 12 },
  ],
};

const sauces = {
  _id: "grp_sauce",
  title: "Sauces",
  max_selectable: 2,
  options: [
    { _id: "opt_pepper", title: "Green peppercorn", price: 6 },
    { _id: "opt_chimi", title: "Chimichurri", price: 6 },
    { _id: "opt_garlic_butter", title: "Garlic butter", price: 5 },
  ],
};

const bowlBase = {
  _id: "grp_bowl_base",
  title: "Base",
  max_selectable: 1,
  min_selectable: 1,
  options: [
    { _id: "opt_quinoa", title: "Quinoa", price: 0 },
    { _id: "opt_brown_rice", title: "Brown rice", price: 0 },
    { _id: "opt_leaves", title: "Mixed leaves", price: 0 },
  ],
};

const bowlExtras = {
  _id: "grp_bowl_extras",
  title: "Add-ons",
  max_selectable: 3,
  options: [
    { _id: "opt_halloumi", title: "Grilled halloumi", price: 8 },
    { _id: "opt_avocado", title: "Extra avocado", price: 6 },
    { _id: "opt_egg", title: "Soft-boiled egg", price: 4 },
    { _id: "opt_feta", title: "Feta", price: 5 },
  ],
};

const grillSide = {
  _id: "grp_grill_side",
  title: "Side",
  max_selectable: 1,
  min_selectable: 1,
  options: [
    { _id: "opt_fries", title: "Fries", price: 0 },
    { _id: "opt_rice", title: "Saffron rice", price: 0 },
    { _id: "opt_salad_side", title: "Side salad", price: 0 },
  ],
};

const brunchExtras = {
  _id: "grp_brunch_extras",
  title: "Extras",
  max_selectable: 2,
  options: [
    { _id: "opt_bacon", title: "Beef bacon", price: 9 },
    { _id: "opt_mushrooms", title: "Sautéed mushrooms", price: 6 },
    { _id: "opt_avo_side", title: "Avocado", price: 6 },
  ],
};

// Verso demo (Halcyon Kitchen): option groups with required, ranged and optional picks.
const pastaShape = {
  _id: "grp_pasta_shape",
  title: "Pasta",
  max_selectable: 1,
  min_selectable: 1,
  options: [
    { _id: "opt_tagliatelle", title: "Tagliatelle", price: 0 },
    { _id: "opt_rigatoni", title: "Rigatoni", price: 0 },
    { _id: "opt_gf_penne", title: "Gluten-free penne", price: 8 },
  ],
};

const pizzaExtras = {
  _id: "grp_pizza_extras",
  title: "Extra toppings",
  max_selectable: 3,
  options: [
    { _id: "opt_burrata_top", title: "Burrata", price: 14 },
    { _id: "opt_chilli_honey", title: "Chilli honey", price: 5 },
    { _id: "opt_rocket", title: "Rocket", price: 4 },
    { _id: "opt_olives", title: "Olives", price: 4 },
  ],
};

const twoSides = {
  _id: "grp_two_sides",
  title: "Pick two sides",
  max_selectable: 2,
  min_selectable: 2,
  options: [
    { _id: "opt_fries", title: "Rosemary fries", price: 0 },
    { _id: "opt_mash", title: "Truffle mash", price: 0 },
    { _id: "opt_greens", title: "Charred greens", price: 0 },
    { _id: "opt_salad", title: "House salad", price: 0 },
  ],
};

const espressoMilk = {
  _id: "grp_espresso_milk",
  title: "Milk",
  max_selectable: 1,
  options: [
    { _id: "opt_none", title: "No milk", price: 0 },
    { _id: "opt_oat", title: "Oat", price: 3 },
    { _id: "opt_whole", title: "Whole", price: 0 },
  ],
};

/* Velvet demo: celebration cake choices. */
const cakeSize = {
  _id: "grp_cake_size",
  title: "Cake size",
  max_selectable: 1,
  min_selectable: 1,
  options: [
    { _id: "opt_cake_6", title: "6 inch, serves 8", price: 0 },
    { _id: "opt_cake_8", title: "8 inch, serves 14", price: 70 },
    { _id: "opt_cake_10", title: "10 inch, serves 22", price: 150 },
    { _id: "opt_cake_tiers", title: "Two tiers, serves 35", price: 320 },
  ],
};

const sponge = {
  _id: "grp_sponge",
  title: "Sponge",
  max_selectable: 1,
  min_selectable: 1,
  options: [
    { _id: "opt_sponge_vanilla", title: "Vanilla bean", price: 0 },
    { _id: "opt_sponge_choc", title: "Dark chocolate", price: 0 },
    { _id: "opt_sponge_red", title: "Red velvet", price: 10 },
    { _id: "opt_sponge_pistachio", title: "Pistachio", price: 20 },
  ],
};

const cakeMessage = {
  _id: "grp_cake_message",
  title: "Message on the cake",
  max_selectable: 1,
  options: [
    { _id: "opt_msg_piped", title: "Piped message", price: 0 },
    { _id: "opt_msg_plaque", title: "Chocolate plaque with message", price: 15 },
  ],
};

const candles = {
  _id: "grp_candles",
  title: "Candles and extras",
  max_selectable: 2,
  options: [
    { _id: "opt_candles_gold", title: "Gold candles", price: 8 },
    { _id: "opt_candles_number", title: "Number candles", price: 12 },
    { _id: "opt_sparkler", title: "Cake sparkler", price: 10 },
  ],
};

const macaronBox = {
  _id: "grp_macaron_box",
  title: "Box",
  max_selectable: 1,
  min_selectable: 1,
  options: [
    { _id: "opt_box_6", title: "Box of 6", price: 0 },
    { _id: "opt_box_12", title: "Box of 12", price: 40 },
    { _id: "opt_box_24", title: "Box of 24", price: 110 },
  ],
};

const macaronFlavours = {
  _id: "grp_macaron_flavours",
  title: "Flavours",
  max_selectable: 3,
  min_selectable: 1,
  options: [
    { _id: "opt_mac_pistachio", title: "Pistachio", price: 0 },
    { _id: "opt_mac_caramel", title: "Salted caramel", price: 0 },
    { _id: "opt_mac_raspberry", title: "Raspberry", price: 0 },
    { _id: "opt_mac_rose", title: "Rose and lychee", price: 0 },
    { _id: "opt_mac_vanilla", title: "Vanilla bean", price: 0 },
    { _id: "opt_mac_choc", title: "Dark chocolate", price: 0 },
  ],
};

const cupcakeBox = {
  _id: "grp_cupcake_box",
  title: "Make it a box",
  max_selectable: 1,
  options: [
    { _id: "opt_cup_4", title: "Box of 4", price: 44 },
    { _id: "opt_cup_6", title: "Box of 6", price: 70 },
  ],
};

/* Basket demo (Tiffin & Co): portions, spice, thali bread and extras. */
const tcPortion = {
  _id: "grp_tc_portion",
  title: "Portion",
  max_selectable: 1,
  min_selectable: 1,
  options: [
    { _id: "opt_tc_half", title: "Half, serves 1", price: 0 },
    { _id: "opt_tc_full", title: "Full, serves 2", price: 120 },
  ],
};

const tcSpice = {
  _id: "grp_tc_spice",
  title: "Spice level",
  max_selectable: 1,
  min_selectable: 1,
  options: [
    { _id: "opt_tc_mild", title: "Mild", price: 0 },
    { _id: "opt_tc_medium", title: "Medium", price: 0 },
    { _id: "opt_tc_hot", title: "Extra hot", price: 0 },
  ],
};

const tcBread = {
  _id: "grp_tc_bread",
  title: "Choose your bread",
  max_selectable: 1,
  min_selectable: 1,
  options: [
    { _id: "opt_tc_roti", title: "Two rotis", price: 0 },
    { _id: "opt_tc_naan", title: "Butter naan", price: 20 },
    { _id: "opt_tc_rice", title: "Jeera rice instead", price: 10 },
  ],
};

const tcExtras = {
  _id: "grp_tc_extras",
  title: "Extras",
  max_selectable: 3,
  options: [
    { _id: "opt_tc_raita", title: "Extra raita", price: 30 },
    { _id: "opt_tc_egg", title: "Boiled egg", price: 25 },
    { _id: "opt_tc_papad", title: "Papad", price: 15 },
  ],
};

/* Umami demo (Koji House): noodles, toppings, heat and sushi pieces. */
const umFirmness = {
  _id: "grp_um_firm",
  title: "Noodles",
  max_selectable: 1,
  min_selectable: 1,
  options: [
    { _id: "opt_um_soft", title: "Soft", price: 0 },
    { _id: "opt_um_regular", title: "Regular", price: 0 },
    { _id: "opt_um_firm", title: "Firm", price: 0 },
  ],
};

const umToppings = {
  _id: "grp_um_top",
  title: "Extra toppings",
  max_selectable: 3,
  options: [
    { _id: "opt_um_egg", title: "Soft egg", price: 6 },
    { _id: "opt_um_chashu", title: "Extra chashu", price: 9 },
    { _id: "opt_um_nori", title: "Nori", price: 3 },
    { _id: "opt_um_corn", title: "Butter corn", price: 4 },
  ],
};

const umHeat = {
  _id: "grp_um_heat",
  title: "Heat",
  max_selectable: 1,
  min_selectable: 1,
  options: [
    { _id: "opt_um_none", title: "No chilli", price: 0 },
    { _id: "opt_um_mild", title: "A little", price: 0 },
    { _id: "opt_um_fiery", title: "Fiery", price: 0 },
  ],
};

const umPieces = {
  _id: "grp_um_pieces",
  title: "Pieces",
  max_selectable: 1,
  min_selectable: 1,
  options: [
    { _id: "opt_um_8", title: "8 pieces", price: 0 },
    { _id: "opt_um_12", title: "12 pieces", price: 26 },
  ],
};

/* Smoke demo (Hickory Pit): weights, racks and sauces. */
const pitWeight = {
  _id: "grp_pit_weight",
  title: "How much?",
  max_selectable: 1,
  min_selectable: 1,
  options: [
    { _id: "opt_pit_250", title: "250 g", price: 0 },
    { _id: "opt_pit_500", title: "500 g", price: 62 },
    { _id: "opt_pit_1kg", title: "1 kg, for the table", price: 165 },
  ],
};

const pitRack = {
  _id: "grp_pit_rack",
  title: "Rack",
  max_selectable: 1,
  min_selectable: 1,
  options: [
    { _id: "opt_pit_half", title: "Half rack", price: 0 },
    { _id: "opt_pit_full", title: "Full rack", price: 55 },
  ],
};

const pitSauce = {
  _id: "grp_pit_sauce",
  title: "House sauces",
  max_selectable: 2,
  options: [
    { _id: "opt_pit_sweet", title: "Sweet and smoky", price: 0 },
    { _id: "opt_pit_vinegar", title: "Carolina vinegar", price: 0 },
    { _id: "opt_pit_hot", title: "Ghost pepper", price: 3 },
  ],
};

const pitSides = {
  _id: "grp_pit_sides",
  title: "Pick two sides",
  max_selectable: 2,
  min_selectable: 2,
  options: [
    { _id: "opt_pit_mac", title: "Mac and cheese", price: 0 },
    { _id: "opt_pit_slaw", title: "Coleslaw", price: 0 },
    { _id: "opt_pit_fries", title: "Fries", price: 0 },
    { _id: "opt_pit_beans", title: "Burnt-end beans", price: 0 },
    { _id: "opt_pit_corn", title: "Charred corn", price: 0 },
  ],
};

export const mockMenus: Record<string, SahlCategory[]> = {
  // Basket demo: a busy delivery kitchen with many categories, options and a few dishes without photos.
  store_tiffin: [
    {
      _id: "cat_tc_combos",
      name: "Thalis and combos",
      itemsData: [
        item("tc_veg_thali", "Veg Thali", 249, photos.paneer, "Paneer curry, dal, seasonal sabzi, rice, raita and dessert.", { food_type: "veg", addOns: [tcBread, tcExtras] }),
        item("tc_chicken_combo", "Chicken Curry Combo", 299, photos.curry, "Home-style chicken curry with rice, salad and a gulab jamun.", { food_type: "non-veg", addOns: [tcBread, tcSpice] }),
      ],
    },
    {
      _id: "cat_tc_biryani",
      name: "Biryani",
      itemsData: [
        item("tc_chicken_biryani", "Chicken Dum Biryani", 279, photos.biryani, "Slow-cooked in a sealed pot with saffron and fried onions. With raita.", { food_type: "non-veg", addOns: [tcPortion, tcExtras] }),
        item("tc_veg_biryani", "Veg Biryani", 229, photos.vegBiryani, "Basmati, vegetables and whole spices, layered and steamed.", { food_type: "veg", addOns: [tcPortion] }),
        item("tc_egg_biryani", "Egg Biryani", 239, "", "Two masala eggs in fragrant biryani rice.", { food_type: "egg", addOns: [tcPortion] }),
      ],
    },
    {
      _id: "cat_tc_curries",
      name: "Curries",
      itemsData: [
        item("tc_butter_chicken", "Butter Chicken", 329, photos.curry, "Tandoori chicken in a silky tomato and butter gravy.", { food_type: "non-veg", addOns: [breads, tcSpice] }),
        item("tc_paneer_tikka", "Paneer Tikka Masala", 289, photos.paneer, "Charred paneer in a smoky onion-tomato masala.", { food_type: "veg", addOns: [breads, tcSpice] }),
        item("tc_dal", "Dal Makhani", 219, "", "Black lentils simmered overnight with butter and cream.", { food_type: "veg", addOns: [breads] }),
      ],
    },
    {
      _id: "cat_tc_rolls",
      name: "Rolls and wraps",
      itemsData: [
        item("tc_shawarma", "Chicken Shawarma Roll", 169, photos.shawarma, "Garlic toum, pickles and fries in a warm wrap.", { food_type: "non-veg", addOns: [tcSpice] }),
        item("tc_kathi", "Paneer Kathi Roll", 149, "", "Tandoori paneer, onions and mint chutney in a flaky paratha.", { food_type: "veg" }),
      ],
    },
    {
      _id: "cat_tc_street",
      name: "Street food",
      itemsData: [
        item("tc_pav_bhaji", "Pav Bhaji", 159, grillPhotos.pavBuns, "Spiced mashed vegetables with butter-toasted buns.", { food_type: "veg" }),
        item("tc_samosa", "Samosa, 2 pieces", 59, photos.samosa, "Crisp pastry with spiced potato and peas. With chutneys.", { food_type: "veg" }),
        item("tc_idli", "Idli Vada Plate", 109, photos.idliVada, "Soft idlis and a crisp vada with sambar and chutney.", { food_type: "veg" }),
      ],
    },
    {
      _id: "cat_tc_chinese",
      name: "Indo-Chinese",
      itemsData: [
        item("tc_chilli_chicken", "Chilli Chicken", 249, asianPhotos.orangeChicken, "Crispy chicken tossed with peppers, garlic and soy.", { food_type: "non-veg", addOns: [tcSpice] }),
        item("tc_fried_rice", "Veg Fried Rice", 179, asianPhotos.friedRice, "Wok-tossed rice with vegetables and spring onion.", { food_type: "veg" }),
        item("tc_hakka", "Hakka Noodles", 189, asianPhotos.chowMein, "Thin noodles stir-fried with cabbage and peppers.", { food_type: "veg", addOns: [tcSpice] }),
      ],
    },
    {
      _id: "cat_tc_burgers",
      name: "Burgers and bowls",
      itemsData: [
        item("tc_burger", "Crispy Chicken Burger", 199, photos.burger, "Buttermilk chicken, slaw and spicy mayo.", { food_type: "non-veg", addOns: [tcExtras] }),
        item("tc_bowl", "Warm Protein Bowl", 239, grillPhotos.warmSalad, "Grilled chicken, greens, berries and a honey dressing.", { food_type: "non-veg" }),
      ],
    },
    {
      _id: "cat_tc_desserts",
      name: "Desserts",
      itemsData: [
        item("tc_gulab", "Gulab Jamun, 2 pieces", 79, "", "Warm and soaked in cardamom syrup.", { food_type: "veg" }),
        item("tc_sundae", "Brownie Sundae", 149, photos.sundae, "Fudge brownie, vanilla ice cream and hot chocolate.", { food_type: "egg" }),
      ],
    },
    {
      _id: "cat_tc_drinks",
      name: "Drinks",
      itemsData: [
        item("tc_lassi", "Mango Lassi", 99, photos.mangoSmoothie, "Alphonso mango and fresh yoghurt.", { food_type: "veg" }),
        item("tc_chai", "Masala Chai", 49, "", "Brewed with ginger and cardamom.", { food_type: "veg" }),
        item("tc_cola", "Cola", 49, photos.cola, "Chilled can.", { food_type: "veg", available: false }),
      ],
    },
  ],
  // Umami demo: ramen, sushi, dumplings and wok dishes.
  store_koji: [
    {
      _id: "cat_um_ramen",
      name: "Ramen and noodle soups",
      itemsData: [
        item("um_tonkotsu", "Tonkotsu Ramen", 58, asianPhotos.ramen, "18-hour pork broth, chashu, soft egg, spring onion and nori.", { food_type: "non-veg", addOns: [umFirmness, umToppings] }),
        item("um_spicy_miso", "Spicy Miso Ramen", 56, asianPhotos.prawnNoodles, "Red miso and chilli broth with prawns and greens.", { food_type: "non-veg", addOns: [umFirmness, umHeat, umToppings] }),
        item("um_udon", "Kitsune Udon", 46, asianPhotos.udon, "Thick udon in light dashi with sweet tofu and crab stick.", { food_type: "non-veg", addOns: [umToppings] }),
        item("um_laksa", "Coconut Laksa", 54, asianPhotos.laksa, "Spiced coconut broth, rice noodles, chicken and lime.", { food_type: "non-veg", addOns: [umHeat] }),
      ],
    },
    {
      _id: "cat_um_rolls",
      name: "Sushi rolls",
      itemsData: [
        item("um_salmon_roll", "Salmon Avocado Roll", 42, asianPhotos.sushiRolls, "Salmon, avocado and cucumber, topped with tobiko.", { food_type: "non-veg", addOns: [umPieces] }),
        item("um_dragon", "Dragon Roll", 52, asianPhotos.dragonRoll, "Prawn tempura inside, avocado and unagi sauce on top.", { food_type: "non-veg", addOns: [umPieces] }),
        item("um_spicy_tuna", "Spicy Tuna Roll", 46, "", "Tuna, chilli mayo, spring onion and crunchy tempura bits.", { food_type: "non-veg", addOns: [umPieces] }),
      ],
    },
    {
      _id: "cat_um_nigiri",
      name: "Nigiri and platters",
      itemsData: [
        item("um_salmon_nigiri", "Salmon Nigiri, 2 pieces", 24, asianPhotos.nigiri, "Hand-pressed rice and fresh salmon.", { food_type: "non-veg" }),
        item("um_chef_plate", "Chef's Nigiri Plate", 89, asianPhotos.nigiriPlate, "Eight pieces chosen by the chef from today's market.", { food_type: "non-veg" }),
        item("um_boat", "Sushi Boat for Two", 189, asianPhotos.sushiBoat, "Rolls, nigiri and sashimi for two, with miso soup.", { food_type: "non-veg" }),
      ],
    },
    {
      _id: "cat_um_dumplings",
      name: "Dumplings and bao",
      itemsData: [
        item("um_gyoza", "Pork Gyoza, 5 pieces", 32, asianPhotos.gyoza, "Pan-fried with a crisp skirt. Black vinegar dip.", { food_type: "non-veg" }),
        item("um_har_gow", "Prawn Har Gow, 4 pieces", 34, asianPhotos.dimSum, "Steamed prawn dumplings in thin crystal skins.", { food_type: "non-veg" }),
        item("um_momos", "Vegetable Momos, 6 pieces", 28, asianPhotos.momos, "Cabbage, carrot and ginger with a tomato chilli chutney.", { food_type: "veg", addOns: [umHeat] }),
        item("um_steamed", "Chicken Dumplings, 6 pieces", 30, asianPhotos.dumplings, "Steamed, with chilli oil and soy.", { food_type: "non-veg" }),
      ],
    },
    {
      _id: "cat_um_wok",
      name: "From the wok",
      itemsData: [
        item("um_pad_thai", "Pad Thai", 48, asianPhotos.padThai, "Rice noodles, prawns, egg, peanuts and tamarind.", { food_type: "non-veg", addOns: [umHeat] }),
        item("um_chow_mein", "Vegetable Chow Mein", 38, asianPhotos.chowMein, "Egg noodles tossed with greens and soy.", { food_type: "veg" }),
        item("um_orange_chicken", "Orange Chicken", 46, asianPhotos.orangeChicken, "Crisp chicken in a sticky orange glaze with steamed rice.", { food_type: "non-veg" }),
        item("um_fried_rice", "Egg Fried Rice", 28, asianPhotos.friedRice, "Wok-smoky rice with egg and spring onion.", { food_type: "egg" }),
      ],
    },
    {
      _id: "cat_um_bowls",
      name: "Rice bowls",
      itemsData: [item("um_poke", "Salmon Poke Bowl", 52, asianPhotos.poke, "Salmon, egg, edamame, corn and pickled cabbage on sushi rice.", { food_type: "non-veg" })],
    },
    {
      _id: "cat_um_drinks",
      name: "Tea and drinks",
      itemsData: [
        item("um_matcha", "Iced Matcha Latte", 24, photos.matchaLatte, "Ceremonial matcha and milk over ice.", { food_type: "veg", addOns: [milk] }),
        item("um_boba", "Brown Sugar Boba", 22, photos.bubbleTea, "Fresh milk, tiger stripes and chewy pearls.", { food_type: "veg" }),
        item("um_genmai", "Hot Genmaicha", 14, "", "Green tea with toasted rice.", { food_type: "veg" }),
      ],
    },
  ],
  // Smoke demo: barbecue by weight, platters with required sides, steaks with doneness.
  store_hickory: [
    {
      _id: "cat_pit_meats",
      name: "From the pit",
      itemsData: [
        item("pit_brisket", "Oak-Smoked Brisket", 78, grillPhotos.brisket, "Fourteen hours over oak and hickory, sliced to order.", { food_type: "non-veg", addOns: [pitWeight, pitSauce] }),
        item("pit_ribs", "Pork Spare Ribs", 92, grillPhotos.ribs, "Dry-rubbed, smoked and glazed with sweet and smoky sauce.", { food_type: "non-veg", addOns: [pitRack, pitSauce] }),
        item("pit_sliced", "Burnt Ends", 64, grillPhotos.sliced, "Caramelised brisket point cubes, the pitmaster's favourite.", { food_type: "non-veg", addOns: [pitSauce] }),
        item("pit_pulled", "Pulled Pork", 58, "", "Smoked shoulder, pulled by hand, with vinegar sauce.", { food_type: "non-veg", addOns: [pitWeight] }),
      ],
    },
    {
      _id: "cat_pit_platters",
      name: "Platters",
      itemsData: [
        item("pit_platter", "Pitmaster Platter", 189, photos.grillPlatter, "Brisket, ribs, sausage and pulled pork for two.", { food_type: "non-veg", addOns: [pitSides, pitSauce] }),
        item("pit_skewers", "Mixed Grill Board", 149, grillPhotos.skewers, "Chicken, lamb and prawn skewers off the grill.", { food_type: "non-veg", addOns: [pitSides] }),
      ],
    },
    {
      _id: "cat_pit_steaks",
      name: "Steaks",
      itemsData: [
        item("pit_ribeye", "Ribeye, 350 g", 165, grillPhotos.steak, "Dry-aged ribeye with roast potatoes.", { food_type: "non-veg", addOns: [doneness, grillSide] }),
        item("pit_frites", "Steak Frites", 118, grillPhotos.steakFrites, "Grilled flank, fries and herb butter.", { food_type: "non-veg", addOns: [doneness] }),
        item("pit_chop", "Smoked Pork Chop", 96, grillPhotos.chop, "Brined, smoked and finished on the grill.", { food_type: "non-veg", addOns: [grillSide] }),
      ],
    },
    {
      _id: "cat_pit_handhelds",
      name: "Burgers and tacos",
      itemsData: [
        item("pit_smash", "Double Smash Burger", 62, photos.burgerDark, "Two smashed patties, cheese, pickles and pit sauce.", { food_type: "non-veg", addOns: [pitSauce] }),
        item("pit_tacos", "Brisket Tacos, 3", 54, grillPhotos.tacos, "Chopped brisket, lime, onion and salsa verde.", { food_type: "non-veg" }),
      ],
    },
    {
      _id: "cat_pit_sides",
      name: "Sides",
      itemsData: [
        item("pit_mac", "Mac and Cheese", 26, "", "Three cheeses and a crunchy top.", { food_type: "veg" }),
        item("pit_slaw", "Coleslaw", 16, "", "Crunchy, tangy, made fresh.", { food_type: "veg" }),
        item("pit_beans", "Burnt-End Beans", 22, "", "Slow-cooked beans with brisket ends.", { food_type: "non-veg" }),
        item("pit_cornbread", "Skillet Cornbread", 20, "", "With honey butter.", { food_type: "egg", available: false }),
      ],
    },
    {
      _id: "cat_pit_drinks",
      name: "Drinks",
      itemsData: [
        item("pit_lemonade", "Smoked Lemonade", 22, photos.lemonades, "Fresh lemons and a little smoked honey.", { food_type: "veg" }),
        item("pit_icedtea", "Sweet Iced Tea", 18, photos.icedTea, "Southern style.", { food_type: "veg" }),
        item("pit_cola", "Cola", 12, photos.cola, "Ice cold.", { food_type: "veg" }),
      ],
    },
  ],
  store_halcyon: [
    {
      _id: "cat_hk_small",
      name: "Bread & small plates",
      itemsData: [
        item("hk_bread", "Wood-oven Sourdough", 22, photos.sourdough, "Baked this morning, cultured butter and sea salt.", { food_type: "veg" }),
        item("hk_burrata", "Burrata, Tomato & Basil", 46, photos.salad, "Heirloom tomatoes, basil oil and toasted crumbs.", { food_type: "veg" }),
        item("hk_skewers", "Spiced Lamb Skewers", 44, photos.shawarma, "Charcoal-grilled, garlic toum and pickled onion.", { food_type: "non-veg" }),
        item("hk_paneer", "Charred Paneer, Mint", 38, photos.paneer, "Smoked over the fire, mint yoghurt and lime.", { food_type: "veg" }),
      ],
    },
    {
      _id: "cat_hk_garden",
      name: "Garden & grains",
      itemsData: [
        item("hk_greens", "Green Herb Salad", 34, photos.greenSalad, "Soft leaves, herbs, seeds and lemon dressing.", { food_type: "veg" }),
        item("hk_bowl", "Market Bowl", 52, photos.bowl, "Grilled chicken, avocado and greens on the base you choose.", { food_type: "non-veg", addOns: [bowlBase, bowlExtras] }),
        item("hk_beef_salad", "Seared Beef & Rocket", 54, photos.steakSalad, "Sliced sirloin, parmesan and aged balsamic.", { food_type: "non-veg" }),
      ],
    },
    {
      _id: "cat_hk_pasta",
      name: "Pasta & pizza",
      itemsData: [
        item("hk_ragu", "Slow Beef Ragù", 68, photos.pasta, "Eight-hour ragù, parmesan and hand-rolled pasta.", { food_type: "non-veg", addOns: [pastaShape] }),
        item("hk_margherita", "Margherita", 56, photos.pizzaMargherita, "San Marzano tomato, fior di latte and basil.", { food_type: "veg", addOns: [pizzaExtras] }),
        item("hk_spinach", "Spinach & Ricotta", 58, photos.pizzaSpinach, "White base, garlic, lemon zest and chilli.", { food_type: "veg", addOns: [pizzaExtras] }),
        item("hk_pepperoni", "Spicy Beef Pepperoni", 62, photos.pizzaPepperoni, "Tomato, mozzarella and hot honey.", { food_type: "non-veg", addOns: [pizzaExtras] }),
      ],
    },
    {
      _id: "cat_hk_fire",
      name: "From the fire",
      itemsData: [
        item("hk_ribeye", "Ribeye on the Bone", 132, photos.steakFrites, "300 g grass-fed ribeye, rested and sliced.", { food_type: "non-veg", addOns: [doneness, grillSides, sauces] }),
        item("hk_grill", "Mixed Grill for Two", 168, photos.grillPlatter, "Lamb chops, chicken thigh, kofta and grilled vegetables.", { food_type: "non-veg", addOns: [twoSides, sauces] }),
        item("hk_ribs", "Oak-smoked Short Rib", 118, photos.ribs, "Twelve hours over oak, sticky glaze and slaw.", { food_type: "non-veg", addOns: [grillSides] }),
        item("hk_salmon", "Cedar-plank Salmon", 96, photos.salmon, "Lemon, dill and charred greens.", { food_type: "non-veg", addOns: [grillSides] }),
        item("hk_burger", "Fire Burger", 72, photos.burgerDark, "Dry-aged beef, smoked cheddar and onion jam.", { food_type: "non-veg", addOns: [doneness, grillSides] }),
      ],
    },
    {
      _id: "cat_hk_classics",
      name: "Kitchen classics",
      itemsData: [
        item("hk_curry", "Fire-roasted Chicken Curry", 66, photos.curry, "Charred tomato, cream and fenugreek, with rice.", { food_type: "non-veg" }),
        item("hk_biryani", "Lamb Biryani", 84, photos.biryani, "Aged basmati and lamb, sealed and slow-cooked.", { food_type: "non-veg" }),
        item("hk_veg_biryani", "Garden Biryani", 62, photos.vegBiryani, "Seasonal vegetables, saffron and crisp onions.", { food_type: "veg", available: false }),
      ],
    },
    {
      _id: "cat_hk_brunch",
      name: "Weekend brunch",
      itemsData: [
        item("hk_benedict", "Eggs Benedict", 48, photos.eggsBenedict, "Poached eggs, hollandaise, toasted muffin.", { food_type: "egg", addOns: [brunchExtras] }),
        item("hk_croissants", "Croissant Basket", 28, photos.croissants, "Three butter croissants, jam and butter.", { food_type: "veg" }),
      ],
    },
    {
      _id: "cat_hk_desserts",
      name: "Desserts",
      itemsData: [
        item("hk_panna", "Vanilla Panna Cotta", 36, photos.pannaCotta, "Strawberries and basil syrup.", { food_type: "veg" }),
        item("hk_torte", "Dark Chocolate Torte", 42, photos.chocolateCake, "70% chocolate and salted caramel.", { food_type: "egg" }),
        item("hk_custard", "Burnt Caramel Custard", 34, photos.caramelDessert, "Silky custard, bitter caramel.", { food_type: "egg" }),
        item("hk_sponge", "Raspberry Sponge", 36, photos.raspberryCake, "Light sponge, raspberries and cream.", { food_type: "egg" }),
      ],
    },
    {
      _id: "cat_hk_drinks",
      name: "Drinks",
      itemsData: [
        item("hk_spritz", "Garden Spritz (alcohol-free)", 32, photos.cocktail, "Bitter orange, rosemary and soda.", { food_type: "veg" }),
        item("hk_lemonade", "Mint Lemonade", 24, photos.mintLemonade, "Fresh lemon, mint and a little sugar.", { food_type: "veg" }),
        item("hk_cold_brew", "Cold Brew", 22, photos.coldBrew, "Steeped for 18 hours, served over ice.", { food_type: "veg" }),
        item("hk_espresso", "Espresso", 14, photos.espressoCup, "Our house blend, pulled short.", { food_type: "veg", addOns: [espressoMilk] }),
      ],
    },
  ],
  store_olive_ember: [
    {
      _id: "cat_oe_starters",
      name: "Starters",
      itemsData: [
        item("oe_burrata", "Burrata & Heirloom Tomato", 48, photos.salad, "Creamy burrata, tomatoes, basil oil and toasted sourdough.", { food_type: "veg" }),
        item("oe_steak_salad", "Flame-seared Beef Salad", 52, photos.steakSalad, "Sliced sirloin, rocket, shaved parmesan and balsamic.", { food_type: "non-veg" }),
        item("oe_green", "Garden Greens", 36, photos.greenSalad, "Leaves, herbs, seeds and lemon dressing.", { food_type: "veg" }),
        item("oe_bread", "Wood-oven Bread", 24, photos.sourdough, "Warm sourdough, whipped butter and sea salt.", { food_type: "veg" }),
        item("oe_skewers", "Chicken Skewers", 44, photos.shawarma, "Charcoal-grilled, garlic toum and pickles.", { food_type: "non-veg" }),
        item("oe_tikka", "Smoked Paneer Tikka", 40, photos.paneer, "Tandoor-smoked paneer, mint yoghurt.", { food_type: "veg" }),
      ],
    },
    {
      _id: "cat_oe_grill",
      name: "From the grill",
      itemsData: [
        item("oe_platter", "Ember Mixed Grill", 145, photos.grillPlatter, "Lamb chops, chicken, kofta and grilled vegetables for two.", { food_type: "non-veg", addOns: [grillSides, sauces] }),
        item("oe_steak", "Ribeye Steak Frites", 128, photos.steakFrites, "300 g grain-fed ribeye, fries and peppercorn sauce.", { food_type: "non-veg", addOns: [doneness, grillSides, sauces] }),
        item("oe_ribs", "Slow-smoked Short Ribs", 118, photos.ribs, "Twelve hours over oak, sticky glaze, pickled slaw.", { food_type: "non-veg", addOns: [grillSides] }),
        item("oe_salmon", "Cedar-plank Salmon", 98, photos.salmon, "Lemon, dill and charred greens.", { food_type: "non-veg", addOns: [grillSides] }),
        item("oe_burger", "Ember Burger", 68, photos.burgerDark, "Dry-aged beef, smoked cheddar, onion jam.", { food_type: "non-veg", addOns: [doneness, grillSides] }),
        item("oe_kebab", "Lamb Kofta", 76, photos.shawarma, "Spiced lamb, flatbread, tahini and sumac onions.", { food_type: "non-veg", addOns: [grillSides] }),
      ],
    },
    {
      _id: "cat_oe_mains",
      name: "Pasta & mains",
      itemsData: [
        item("oe_pasta", "Hand-cut Tagliatelle", 72, photos.pasta, "Slow-cooked beef ragù and parmesan.", { food_type: "non-veg" }),
        item("oe_curry", "Fire-roasted Chicken Curry", 68, photos.curry, "Charred tomato, cream and fenugreek, with rice.", { food_type: "non-veg" }),
        item("oe_bowl", "Harvest Bowl", 54, photos.bowl, "Grilled chicken, quinoa, avocado and greens.", { food_type: "non-veg" }),
        item("oe_pizza", "Wood-fired Margherita", 58, photos.pizzaMargherita, "San Marzano tomato, fior di latte, basil.", { food_type: "veg" }),
        item("oe_biryani", "Lamb Biryani", 82, photos.biryani, "Aged basmati and lamb, sealed and slow-cooked.", { food_type: "non-veg" }),
        item("oe_veg_biryani", "Garden Biryani", 62, photos.vegBiryani, "Seasonal vegetables, saffron and crisp onions.", { food_type: "veg", available: false }),
      ],
    },
    {
      _id: "cat_oe_desserts",
      name: "Desserts",
      itemsData: [
        item("oe_panna", "Vanilla Panna Cotta", 38, photos.pannaCotta, "Strawberries and basil syrup.", { food_type: "veg" }),
        item("oe_choc", "Dark Chocolate Torte", 42, photos.chocolateCake, "70% chocolate, salted caramel.", { food_type: "egg" }),
        item("oe_rasp", "Raspberry Sponge", 36, photos.raspberryCake, "Light sponge, raspberries and cream.", { food_type: "egg" }),
        item("oe_caramel", "Burnt Caramel Custard", 34, photos.caramelDessert, "Silky custard, bitter caramel.", { food_type: "egg" }),
        item("oe_sundae", "Ember Sundae", 32, photos.sundae, "Vanilla ice cream, fudge and toasted nuts.", { food_type: "veg" }),
        item("oe_cupcake", "Cupcake Trio", 28, photos.cupcakes, "Vanilla, chocolate and red velvet.", { food_type: "egg" }),
      ],
    },
  ],
  store_spice_garden: [
    {
      _id: "cat_starters",
      name: "Starters",
      itemsData: [
        item("item_paneer_tikka", "Paneer Tikka", 280, photos.paneer, "Cottage cheese marinated in spiced yoghurt, charred in the tandoor.", {
          food_type: "veg",
          addOns: [
            {
              _id: "grp_dip",
              title: "Extra dip",
              max_selectable: 2,
              options: [
                { _id: "opt_mint", title: "Mint chutney", price: 20 },
                { _id: "opt_garlic", title: "Garlic mayo", price: 30 },
              ],
            },
          ],
        }),
        item("item_samosa", "Heritage Samosa", 180, photos.samosa, "Hand-folded pastry, spiced potato and peas, tamarind chutney.", { food_type: "veg" }),
        item("item_idli", "Ghee Podi Idli", 220, photos.idliVada, "Steamed rice cakes tossed in ghee and gunpowder spice.", { food_type: "veg" }),
        item("item_egg_bhurji", "Egg Bhurji Pav", 160, photos.pav, "Spiced scrambled eggs with two buttered pav.", { food_type: "egg", available: false }),
      ],
    },
    {
      _id: "cat_mains",
      name: "Main course",
      itemsData: [
        item("item_butter_chicken", "Butter Chicken", 480, photos.curry, "Tandoori chicken in a velvet tomato and butter gravy.", {
          food_type: "non-veg",
          addOns: [breads],
        }),
        item("item_dal_makhani", "Dal Makhani", 360, photos.curry, "Black lentils slow-cooked for 24 hours with butter and cream.", { food_type: "veg", addOns: [breads] }),
        item("item_biryani", "Dum Gosht Biryani", 620, photos.biryani, "Aged basmati and lamb, sealed and slow-cooked in the pot.", { food_type: "non-veg" }),
        item("item_veg_biryani", "Subz Biryani", 420, photos.vegBiryani, "Seasonal vegetables, saffron and fried onions.", { food_type: "veg" }),
      ],
    },
    {
      _id: "cat_desserts",
      name: "Desserts",
      itemsData: [
        item("item_gulab_jamun", "Gulab Jamun", 180, photos.caramelDessert, "Warm milk dumplings in rose and cardamom syrup.", { food_type: "veg" }),
        item("item_kulfi", "Saffron Kulfi", 220, photos.pannaCotta, "Slow-reduced milk, saffron and pistachio.", { food_type: "veg" }),
      ],
    },
  ],

  store_al_bait: [
    {
      _id: "cat_bowls",
      name: "Bowls and salads",
      itemsData: [
        item("item_power_bowl", "Power Bowl", 42, photos.bowl, "Grilled chicken, quinoa, avocado, greens and tahini.", { food_type: "non-veg", addOns: [bowlBase, bowlExtras] }),
        item("item_fattoush", "Fattoush", 28, photos.greenSalad, "Crisp vegetables, sumac, pomegranate and toasted bread.", { food_type: "veg" }),
        item("item_garden_salad", "Garden Salad", 32, photos.salad, "Leaves, seeds, roasted vegetables and lemon dressing.", { food_type: "veg", addOns: [bowlExtras] }),
      ],
    },
    {
      _id: "cat_grills",
      name: "Grills",
      itemsData: [
        item("item_shish_tawook", "Shish Tawook", 38, photos.shawarma, "Marinated chicken skewers with garlic sauce.", { food_type: "non-veg", addOns: [grillSide] }),
        item("item_mixed_grill", "Mixed Grill", 89, photos.grillPlatter, "Lamb kofta, chicken and beef skewers for two.", { food_type: "non-veg", addOns: [grillSide] }),
        item("item_salmon", "Grilled Salmon", 72, photos.salmon, "Herb-crusted salmon, greens and lemon.", { food_type: "non-veg" }),
      ],
    },
    {
      _id: "cat_brunch",
      name: "Brunch",
      itemsData: [
        item("item_benedict", "Eggs Benedict", 39, photos.eggsBenedict, "Poached eggs, hollandaise, sourdough.", { food_type: "egg", addOns: [brunchExtras] }),
        item("item_sourdough", "Sourdough Toast", 24, photos.sourdough, "House sourdough, cultured butter and jam.", { food_type: "veg" }),
      ],
    },
  ],

  store_slice_house: [
    {
      _id: "cat_pizza",
      name: "Pizza",
      itemsData: [
        item("item_margherita", "Margherita", 349, photos.pizzaMargherita, "San Marzano tomato, fior di latte, basil.", { food_type: "veg", addOns: [crust] }),
        item("item_pepperoni", "Double Pepperoni", 499, photos.pizzaPepperoni, "Two layers of pepperoni and mozzarella.", { food_type: "non-veg", addOns: [crust] }),
        item("item_spinach", "Spinach & Ricotta", 449, photos.pizzaSpinach, "Creamy ricotta, spinach, garlic and chilli oil.", { food_type: "veg", addOns: [crust] }),
        item("item_loaded", "The Loaded", 549, photos.pizzaBoard, "Everything we have, on one pizza.", { food_type: "non-veg", addOns: [crust] }),
      ],
    },
    {
      _id: "cat_burgers",
      name: "Burgers and pasta",
      itemsData: [
        item("item_smash", "Smash Burger", 329, photos.burger, "Double smashed patty, cheese, pickles, house sauce.", { food_type: "non-veg" }),
        item("item_black", "Black Bun Burger", 379, photos.burgerDark, "Crispy chicken, slaw and chipotle mayo.", { food_type: "non-veg" }),
        item("item_pasta", "Penne Arrabbiata", 299, photos.pasta, "Spicy tomato, garlic and parmesan.", { food_type: "veg" }),
      ],
    },
    {
      _id: "cat_drinks",
      name: "Drinks and desserts",
      itemsData: [
        item("item_cola", "Cola", 79, photos.cola, "Ice cold, 330 ml.", { food_type: "veg" }),
        item("item_sundae", "Choco Sundae", 189, photos.sundae, "Vanilla ice cream, fudge and brownie bits.", { food_type: "veg" }),
        item("item_lava", "Chocolate Lava Cake", 149, photos.chocolateCake, "Warm, with a molten centre.", { food_type: "egg", available: false }),
      ],
    },
  ],

  store_brew_lab: [
    {
      _id: "cat_coffee",
      name: "Coffee",
      itemsData: [
        item("item_flat_white", "Flat White", 19, photos.latteArtPour, "Double ristretto, silky milk.", { food_type: "veg", addOns: [milk] }),
        item("item_cappuccino", "Cappuccino", 18, photos.cappuccino, "Equal parts espresso, milk and foam.", { food_type: "veg", addOns: [milk] }),
        item("item_cortado", "Cortado", 17, photos.cortado, "Espresso cut with a little warm milk.", { food_type: "veg", addOns: [milk] }),
        item("item_filter", "Filter of the Week", 21, photos.blackCoffee, "Rotating single origin, brewed to order.", { food_type: "veg" }),
      ],
    },
    {
      _id: "cat_cold",
      name: "Cold drinks",
      itemsData: [
        item("item_iced_latte", "Iced Latte", 21, photos.icedLatte, "Espresso over ice and cold milk.", { food_type: "veg", addOns: [milk] }),
        item("item_cold_brew", "18-hour Cold Brew", 22, photos.coldBrew, "Steeped overnight, smooth and chocolatey.", { food_type: "veg" }),
        item("item_mocha", "Iced Mocha", 24, photos.coffeeTable, "Espresso, dark chocolate and cold milk.", { food_type: "veg", addOns: [milk] }),
        item("item_iced_tea", "Peach Iced Tea", 18, photos.icedTea, "Cold-steeped black tea with peach.", { food_type: "veg" }),
      ],
    },
    {
      _id: "cat_bakes",
      name: "Bakes",
      itemsData: [
        item("item_raspberry", "Raspberry Cake", 26, photos.raspberryCake, "Light sponge, raspberries and cream.", { food_type: "egg" }),
        item("item_choc_cake", "Dark Chocolate Slice", 24, photos.chocolateCake, "70% chocolate ganache.", { food_type: "egg" }),
        item("item_cupcake", "Vanilla Cupcake", 14, photos.cupcakes, "Madagascar vanilla, buttercream.", { food_type: "egg" }),
        item("item_toast", "Sourdough & Butter", 16, photos.sourdough, "Baked this morning.", { food_type: "veg", available: false }),
      ],
    },
  ],
  store_pour_go: [
    {
      _id: "cat_pg_iced",
      name: "Iced coffee",
      itemsData: [
        item("pg_iced_latte", "Iced Caramel Latte", 22, photos.icedLatte, "Double shot, cold milk and burnt caramel over ice.", { food_type: "veg", addOns: [cupSize, milk] }),
        item("pg_cold_brew", "18-hour Cold Brew", 20, photos.coldBrew, "Slow-steeped overnight, smooth and chocolatey.", { food_type: "veg", addOns: [cupSize] }),
        item("pg_mocha_frappe", "Mocha Frappé", 26, photos.mochaFrappe, "Blended espresso, cocoa and cream, with a chocolate swirl.", { food_type: "veg", addOns: [cupSize, milk] }),
        item("pg_glass_latte", "Spanish Latte", 21, photos.glassLatte, "Espresso and condensed milk, hot or iced.", { food_type: "veg", addOns: [cupSize, milk] }),
      ],
    },
    {
      _id: "cat_pg_tea",
      name: "Tea and matcha",
      itemsData: [
        item("pg_matcha", "Ceremonial Matcha Latte", 24, photos.matchaLatte, "Stone-ground matcha whisked to order with your milk.", { food_type: "veg", addOns: [cupSize, milk, sweetness] }),
        item("pg_bubble", "Brown Sugar Boba Milk Tea", 25, photos.bubbleTea, "Black tea, fresh milk and warm brown sugar pearls.", { food_type: "veg", addOns: [cupSize, sweetness, toppings] }),
        item("pg_hibiscus", "Hibiscus Iced Tea", 17, photos.hibiscusTea, "Tart hibiscus, orange peel and a little honey.", { food_type: "veg", addOns: [cupSize, sweetness] }),
      ],
    },
    {
      _id: "cat_pg_fresh",
      name: "Fresh and fizzy",
      itemsData: [
        item("pg_mint_lemonade", "Mint Lemonade", 16, photos.mintLemonade, "Squeezed lemons, crushed mint, a pinch of salt.", { food_type: "veg", addOns: [cupSize, sweetness] }),
        item("pg_strawberry", "Strawberry Cooler", 19, photos.strawberryCooler, "Strawberry, lime and sparkling water.", { food_type: "veg", addOns: [cupSize] }),
        item("pg_orange", "Fresh Orange Juice", 18, photos.orangeJuice, "Just oranges, pressed when you order.", { food_type: "veg", addOns: [cupSize] }),
        item("pg_mango", "Mango Lassi Smoothie", 22, photos.mangoSmoothie, "Alphonso mango, yoghurt and cardamom.", { food_type: "veg" }),
        item("pg_berry_tonic", "Blackberry Tonic", 21, photos.berryTonic, "Blackberries, rosemary and tonic, a little bitter.", { food_type: "veg", available: false }),
      ],
    },
    {
      _id: "cat_pg_treats",
      name: "Treats",
      itemsData: [
        item("pg_freakshake", "Cookie Freakshake", 29, photos.freakshake, "Vanilla shake piled with cream, cookies and fudge.", { food_type: "egg" }),
        item("pg_croissant", "Butter Croissant", 12, photos.croissants, "Laminated for three days, baked every morning.", { food_type: "egg" }),
        item("pg_cookie", "Choc Chunk Cookie", 9, photos.cookies, "Brown butter, dark chocolate, flaky salt.", { food_type: "egg" }),
      ],
    },
  ],
  // Velvet demo: a patisserie with celebration cakes (size, sponge, message and candles), macaron boxes and pastries.
  store_rosette: [
    {
      _id: "cat_ro_cakes",
      name: "Celebration cakes",
      itemsData: [
        item("ro_floral", "Blackberry & Violet Cake", 185, dessertPhotos.floralCake, "Vanilla sponge, blackberry compote and violet cream, crowned with fresh berries and sugar flowers.", { food_type: "egg", addOns: [cakeSize, sponge, cakeMessage, candles] }),
        item("ro_berry_tier", "Summer Berry Tier", 240, dessertPhotos.berryTier, "Two tiers of chiffon sponge and Chantilly cream, dressed in strawberries, blueberries and raspberries.", { food_type: "egg", addOns: [cakeSize, sponge, cakeMessage, candles] }),
        item("ro_black_forest", "Black Forest Gâteau", 165, dessertPhotos.blackForest, "Dark chocolate sponge, kirsch cherries and whipped cream, finished with chocolate curls.", { food_type: "egg", addOns: [cakeSize, cakeMessage, candles] }),
        item("ro_macaron_drip", "Pink Macaron Drip Cake", 210, dessertPhotos.macaronDrip, "Strawberry sponge with white chocolate drip, macarons and meringue kisses.", { food_type: "egg", addOns: [cakeSize, sponge, cakeMessage, candles] }),
        item("ro_ombre", "Chocolate Ombré Rosette", 175, dessertPhotos.piping, "Three chocolates piped into rosettes from dark to milk, over a moist cocoa sponge.", { food_type: "egg", addOns: [cakeSize, cakeMessage, candles] }),
        item("ro_honey", "Russian Honey Cake", 150, dessertPhotos.honeyCake, "Eight thin honey layers and soured cream, finished with honey crumb.", { food_type: "egg", addOns: [cakeSize, cakeMessage] }),
        item("ro_orange", "Blood Orange Mirror Cake", 195, dessertPhotos.orangeCake, "Almond dacquoise, orange cremeux and a glossy citrus glaze.", { food_type: "egg", addOns: [cakeSize, cakeMessage], available: false }),
      ],
    },
    {
      _id: "cat_ro_macarons",
      name: "Macarons",
      itemsData: [
        item("ro_macaron_box", "Macaron Gift Box", 48, dessertPhotos.macarons, "Crisp shells and silky ganache. Choose your box and up to three flavours.", { food_type: "egg", addOns: [macaronBox, macaronFlavours] }),
        item("ro_macaron_pastel", "Pastel Tower", 95, dessertPhotos.macaronStack, "A tower of 24 macarons in pastel colours, for the centre of the table.", { food_type: "egg" }),
        item("ro_macaron_rose", "Rose & Lychee Macarons", 36, dessertPhotos.macaronsRibbon, "Six blush macarons with rose ganache and a lychee heart, tied with a ribbon.", { food_type: "egg" }),
      ],
    },
    {
      _id: "cat_ro_pastries",
      name: "Tarts and pastries",
      itemsData: [
        item("ro_lemon_tart", "Lemon Meringue Tart", 28, dessertPhotos.lemonTart, "Sharp lemon curd, buttery sablé and toasted Italian meringue.", { food_type: "egg" }),
        item("ro_choc_tart", "Dark Chocolate Tart", 30, dessertPhotos.chocolateTart, "70% chocolate ganache, figs and pistachio on a cocoa crust.", { food_type: "egg" }),
        item("ro_tiramisu", "Tiramisu", 26, dessertPhotos.tiramisu, "Espresso-soaked savoiardi and mascarpone cream, dusted with cocoa.", { food_type: "egg" }),
        item("ro_raspberry_slice", "Raspberry Chiffon Slice", 24, dessertPhotos.raspberrySlice, "Light chiffon, raspberry jam and vanilla cream.", { food_type: "egg" }),
        item("ro_crepes", "Strawberry Crêpes", 32, dessertPhotos.crepes, "Folded crêpes with Chantilly and fresh strawberries.", { food_type: "egg" }),
      ],
    },
    {
      _id: "cat_ro_cheesecakes",
      name: "Cheesecakes",
      itemsData: [
        item("ro_blueberry_cheesecake", "Blueberry Cheesecake", 27, dessertPhotos.cheesecake, "New York style, on a digestive base with blueberry compote.", { food_type: "egg" }),
        item("ro_basque", "Burnt Basque Cheesecake", 29, dessertPhotos.basqueCheesecake, "Caramelised outside, creamy inside, with a spoon of berries.", { food_type: "egg" }),
      ],
    },
    {
      _id: "cat_ro_cupcakes",
      name: "Cupcakes",
      itemsData: [
        item("ro_red_velvet", "Red Velvet Cupcake", 16, dessertPhotos.redVelvet, "Cocoa buttermilk sponge and cream cheese frosting.", { food_type: "egg", addOns: [cupcakeBox] }),
        item("ro_strawberry_cupcake", "Strawberry Cream Cupcake", 15, dessertPhotos.pinkCupcakes, "Vanilla sponge, strawberry cream and a white chocolate drizzle.", { food_type: "egg", addOns: [cupcakeBox] }),
        item("ro_mint_cupcake", "Mint Chocolate Cupcake", 15, dessertPhotos.mintCupcake, "Dark chocolate sponge and fresh mint buttercream.", { food_type: "egg", addOns: [cupcakeBox] }),
      ],
    },
    {
      _id: "cat_ro_cookies",
      name: "Cookies and brownies",
      itemsData: [
        item("ro_cookies", "Brown Butter Cookies", 12, dessertPhotos.cookies, "Brown butter, two chocolates and flaky salt. Baked every hour.", { food_type: "egg" }),
        item("ro_brownie", "Fudge Brownie", 14, dessertPhotos.brownie, "Dense, glossy and very chocolatey.", { food_type: "egg" }),
      ],
    },
    {
      _id: "cat_ro_drinks",
      name: "Coffee and tea",
      itemsData: [
        item("ro_cappuccino", "Cappuccino", 18, photos.cappuccino, "Double shot with silky milk.", { food_type: "veg", addOns: [milk] }),
        item("ro_espresso", "Espresso", 12, photos.espressoCup, "Our house blend, chocolate and red fruit.", { food_type: "veg" }),
      ],
    },
  ],
};

export const mockTaxes: Record<string, SahlTax[]> = {
  store_tiffin: [{ name: "GST", rate: 5, inclusive: false }],
  store_koji: [{ name: "VAT", rate: 5, inclusive: true }],
  store_hickory: [{ name: "VAT", rate: 5, inclusive: true }],
  store_rosette: [{ name: "VAT", rate: 5, inclusive: true }],
  store_halcyon: [{ name: "VAT", rate: 5, inclusive: true }],
  store_spice_garden: [{ name: "GST", rate: 5, inclusive: false }],
  store_al_bait: [{ name: "VAT", rate: 5, inclusive: true }],
  store_slice_house: [{ name: "GST", rate: 5, inclusive: false }],
  store_brew_lab: [{ name: "VAT", rate: 5, inclusive: true }],
  store_pour_go: [{ name: "VAT", rate: 5, inclusive: true }],
  store_olive_ember: [{ name: "VAT", rate: 5, inclusive: true }],
};

export const mockCharges: Record<string, SahlCharge[]> = {
  store_tiffin: [
    { name: "Packaging", amount: 15, orderTypes: ["PICKUP", "DELIVERY"] },
    { name: "Delivery fee", amount: 35, orderTypes: ["DELIVERY"] },
  ],
  store_koji: [{ name: "Delivery fee", amount: 8, orderTypes: ["DELIVERY"] }],
  store_hickory: [{ name: "Delivery fee", amount: 12, orderTypes: ["DELIVERY"] }],
  store_rosette: [{ name: "Chilled delivery", amount: 15, orderTypes: ["DELIVERY"] }],
  store_halcyon: [{ name: "Delivery fee", amount: 9, orderTypes: ["DELIVERY"] }],
  store_spice_garden: [
    { name: "Packaging", amount: 20, orderTypes: ["PICKUP", "DELIVERY"] },
    { name: "Delivery fee", amount: 40, orderTypes: ["DELIVERY"] },
  ],
  store_al_bait: [{ name: "Delivery fee", amount: 7, orderTypes: ["DELIVERY"] }],
  store_slice_house: [{ name: "Delivery fee", amount: 30, orderTypes: ["DELIVERY"] }],
  store_brew_lab: [{ name: "Delivery fee", amount: 5, orderTypes: ["DELIVERY"] }],
  store_pour_go: [{ name: "Delivery fee", amount: 6, orderTypes: ["DELIVERY"] }],
  store_olive_ember: [{ name: "Delivery fee", amount: 10, orderTypes: ["DELIVERY"] }],
};

/** The OTP the mock accepts for any phone number. */
export const MOCK_OTP = "1234";
