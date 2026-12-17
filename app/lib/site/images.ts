/**
 * Free stock photos from Unsplash (https://unsplash.com/license), used for
 * demo sites and template defaults. Restaurants replace them with their own.
 */
export function unsplash(id: string, width = 1200): string {
  return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=80`;
}

/** Smaller, cropped version of any Unsplash URL, for cards and thumbnails. */
export function resized(url: string, width: number, height?: number): string {
  if (!url.startsWith("https://images.unsplash.com/")) return url;
  const u = new URL(url);
  u.searchParams.set("w", String(width));
  if (height) u.searchParams.set("h", String(height));
  return u.toString();
}

export const photos = {
  fineDining: unsplash("photo-1414235077428-338989a2e8c0", 2000),
  restaurantInterior: unsplash("photo-1517248135467-4c7edcad34c4"),
  restaurantInterior2: unsplash("photo-1555396273-367ea4eb4db5"),
  terrace: unsplash("photo-1559339352-11d035aa65de"),
  chefFlames: unsplash("photo-1600565193348-f74bd3c7ccdf"),
  chefChopping: unsplash("photo-1551218808-94e220e084d2"),
  brunchTable: unsplash("photo-1424847651672-bf20a4b0982b"),
  curry: unsplash("photo-1585937421612-70a008356fbe"),
  paneer: unsplash("photo-1588166524941-3bf61a9c41db"),
  samosa: unsplash("photo-1601050690597-df0568f70950"),
  biryani: unsplash("photo-1631515243349-e0cb75fb8d3a"),
  vegBiryani: unsplash("photo-1563379091339-03b21ab4a4f8"),
  idliVada: unsplash("photo-1630383249896-424e482df921"),
  idli: unsplash("photo-1589301760014-d929f3979dbc"),
  pav: unsplash("photo-1606491956689-2ea866880c84"),
  grillPlatter: unsplash("photo-1555939594-58d7cb561ad1"),
  shawarma: unsplash("photo-1529006557810-274b9b2fc783"),
  steakFrites: unsplash("photo-1600891964092-4316c288032e"),
  ribs: unsplash("photo-1544025162-d76694265947"),
  steakSalad: unsplash("photo-1504674900247-0877df9cc836"),
  salmon: unsplash("photo-1467003909585-2f8a72700288"),
  salad: unsplash("photo-1512621776951-a57141f2eefd"),
  greenSalad: unsplash("photo-1540189549336-e6e99c3679fe"),
  bowl: unsplash("photo-1546069901-ba9599a7e63c"),
  eggsBenedict: unsplash("photo-1608039829572-78524f79c4c7"),
  pizzaOrange: unsplash("photo-1604382354936-07c5d9983bd3", 1600),
  pizzaMargherita: unsplash("photo-1574071318508-1cdbab80d002"),
  pizzaPepperoni: unsplash("photo-1594007654729-407eedc4be65"),
  pizzaSpinach: unsplash("photo-1593560708920-61dd98c46a4e"),
  pizzaShare: unsplash("photo-1571407970349-bc81e7e96d47"),
  pizzaSlices: unsplash("photo-1513104890138-7c749659a591"),
  pizzaBoard: unsplash("photo-1565299624946-b28f40a0ae38"),
  pasta: unsplash("photo-1621996346565-e3dbc646d9a9"),
  burger: unsplash("photo-1568901346375-23c9450c58cd"),
  burgerDark: unsplash("photo-1586190848861-99aa4a171e90"),
  coffeeCheers: unsplash("photo-1495474472287-4d71bcdd2085", 1600),
  coffeeTable: unsplash("photo-1509042239860-f550ce710b93"),
  coldBrew: unsplash("photo-1461023058943-07fcbe16d735"),
  coffeeBeans: unsplash("photo-1497935586351-b67a49e012bf"),
  latteArtPour: unsplash("photo-1541167760496-1628856ab772"),
  cappuccino: unsplash("photo-1572442388796-11668a67e53d"),
  icedLatte: unsplash("photo-1517701604599-bb29b565090c"),
  blackCoffee: unsplash("photo-1514432324607-a09d9b4aefdd"),
  cortado: unsplash("photo-1559496417-e7f25cb247f3"),
  icedTea: unsplash("photo-1556679343-c7306c1976bc"),
  cola: unsplash("photo-1517959105821-eaf2591984ca"),
  raspberryCake: unsplash("photo-1565958011703-44f9829ba187"),
  chocolateCake: unsplash("photo-1578985545062-69928b1d9587"),
  cupcakes: unsplash("photo-1486427944299-d1955d23e34d"),
  sourdough: unsplash("photo-1509440159596-0249088772ff"),
  pannaCotta: unsplash("photo-1488477181946-6428a0291777"),
  caramelDessert: unsplash("photo-1551024506-0bccd828d307"),
  sundae: unsplash("photo-1563805042-7684c019e1cb"),
  cocktail: unsplash("photo-1514362545857-3bc16c4c7d1b"),
  cocktails: unsplash("photo-1544145945-f90425340c7e"),
  whisky: unsplash("photo-1470337458703-46ad1756a187"),
  // Drinks to go (Pour template).
  strawberryCooler: unsplash("photo-1497534446932-c925b458314e"),
  cookies: unsplash("photo-1499636136210-6f4ee915583e"),
  smoothies: unsplash("photo-1505252585461-04db1eb84625"),
  matchaLatte: unsplash("photo-1515823064-d6e0c04616a7"),
  lemonades: unsplash("photo-1523677011781-c91d1bbe2f9e"),
  mangoSmoothie: unsplash("photo-1525385133512-2f3bdd039054"),
  pineappleJuice: unsplash("photo-1534353473418-4cfa6c56fd38"),
  berryTonic: unsplash("photo-1536935338788-846bb9981813"),
  freakshake: unsplash("photo-1541658016709-82535e94bc69"),
  espressoCup: unsplash("photo-1551030173-122aabc4489c"),
  croissants: unsplash("photo-1555507036-ab1f4038808a"),
  bubbleTea: unsplash("photo-1558857563-b371033873b8"),
  hibiscusTea: unsplash("photo-1563227812-0ea4c22e6cc8"),
  glassLatte: unsplash("photo-1570968915860-54d5c301fa9f"),
  mochaFrappe: unsplash("photo-1572490122747-3968b75cc699"),
  orangeJuice: unsplash("photo-1600271886742-f049cd451bba"),
  mintLemonade: unsplash("photo-1621263764928-df1444c5e859"),
};

/** Cakes and patisserie (Velvet template), also from Unsplash. */
export const dessertPhotos = {
  floralCake: unsplash("photo-1559620192-032c4bc4674e"),
  berryTier: unsplash("photo-1535141192574-5d4897c12636"),
  macaronDrip: unsplash("photo-1562440499-64c9a111f713"),
  blackForest: unsplash("photo-1606890737304-57a1ca8a5b62"),
  piping: unsplash("photo-1586985289688-ca3cf47d3e6e"),
  macaronsRibbon: unsplash("photo-1612201142855-7873bc1661b4"),
  macarons: unsplash("photo-1569864358642-9d1684040f43"),
  macaronStack: unsplash("photo-1558326567-98ae2405596b"),
  raspberrySlice: unsplash("photo-1565958011703-44f9829ba187"),
  lemonTart: unsplash("photo-1519915028121-7d3463d20b13"),
  tiramisu: unsplash("photo-1571877227200-a0d98ea607e9"),
  honeyCake: unsplash("photo-1571115177098-24ec42ed204d"),
  cheesecake: unsplash("photo-1533134242443-d4fd215305ad"),
  basqueCheesecake: unsplash("photo-1567171466295-4afa63d45416"),
  redVelvet: unsplash("photo-1614707267537-b85aaf00c4b7"),
  chocolateTart: unsplash("photo-1626803775151-61d756612f97"),
  dripCake: unsplash("photo-1627834377411-8da5f4f09de8"),
  orangeCake: unsplash("photo-1542826438-bd32f43d626f"),
  pinkCupcakes: unsplash("photo-1563729784474-d77dbb933a9e"),
  mintCupcake: unsplash("photo-1587668178277-295251f900ce"),
  cookies: unsplash("photo-1558961363-fa8fdf82db35"),
  brownie: unsplash("photo-1606313564200-e75d5e30476c"),
  crepes: unsplash("photo-1587314168485-3236d6710814"),
};

/** Sushi, ramen, noodles and dumplings (Umami template), also from Unsplash. */
export const asianPhotos = {
  ramen: unsplash("photo-1569718212165-3a8278d5f624"),
  udon: unsplash("photo-1552611052-33e04de081de"),
  laksa: unsplash("photo-1617093727343-374698b1b08d"),
  sushiRolls: unsplash("photo-1579871494447-9811cf80d66c"),
  sushiBoat: unsplash("photo-1553621042-f6e147245754"),
  sushiSpread: unsplash("photo-1611143669185-af224c5e3252"),
  nigiriPlate: unsplash("photo-1617196034796-73dfa7b1fd56"),
  nigiri: unsplash("photo-1615361200141-f45040f367be"),
  dragonRoll: unsplash("photo-1582450871972-ab5ca641643d"),
  dimSum: unsplash("photo-1563245372-f21724e3856d"),
  dumplings: unsplash("photo-1496116218417-1a781b1c416c"),
  gyoza: unsplash("photo-1541696432-82c6da8ce7bf"),
  momos: unsplash("photo-1534422298391-e4f8c172dddb"),
  padThai: unsplash("photo-1559314809-0d155014e29e"),
  chowMein: unsplash("photo-1585032226651-759b368d7246"),
  prawnNoodles: unsplash("photo-1563379926898-05f4575a45d8"),
  orangeChicken: unsplash("photo-1525755662778-989d0524087e"),
  friedRice: unsplash("photo-1512058564366-18510be2db19"),
  poke: unsplash("photo-1546069901-ba9599a7e63c"),
};

/** Barbecue, steaks and grills (Smoke template), also from Unsplash. */
export const grillPhotos = {
  brisket: unsplash("photo-1529193591184-b1d58069ecdd"),
  ribs: unsplash("photo-1544025162-d76694265947"),
  skewers: unsplash("photo-1555939594-58d7cb561ad1"),
  sliced: unsplash("photo-1558030006-450675393462"),
  steak: unsplash("photo-1594041680534-e8c8cdebd659"),
  steakFrites: unsplash("photo-1600891964092-4316c288032e"),
  chop: unsplash("photo-1432139555190-58524dae6a55"),
  tacos: unsplash("photo-1504544750208-dc0358e63f7f"),
  platter: photos.grillPlatter,
  pavBuns: unsplash("photo-1606491956689-2ea866880c84"),
  warmSalad: unsplash("photo-1514516345957-556ca7d90a29"),
};
