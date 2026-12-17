/**
 * Shapes of the Sahl API responses used by the website, based on what
 * sahl-web-frontend (QR ordering) reads today. Only the fields the website
 * needs are typed; the real responses carry more.
 */

export type OrderType = "PICKUP" | "DINE_IN" | "DRIVE_THROUGH" | "DELIVERY";
/** ONLINE: paid online at checkout (card, Apple Pay, Google Pay) through the store's payment gateway in Sahl. */
export type PaymentType = "CASH" | "CARD" | "ONLINE";
export type FoodType = "veg" | "non-veg" | "egg";

/** GET /stores/getId?orderingURL=... */
export interface SahlStore {
  storeId: string;
  storeName: string;
  storeLogo: string;
  currency: string;
  /** Order types this store accepts from the web. */
  orderTypes: OrderType[];
  /** Payment types punching supports for this store. ONLINE is listed only when the store has online payments set up. */
  paymentTypes: PaymentType[];
  /** Optional cap on cash orders, in store currency. */
  cashOrderLimit?: number;
}

export interface SahlAddOnOption {
  _id: string;
  title: string;
  price: number;
}

/** An item's option group. Sahl's item API calls the list `optionGroupData`; the client maps it to `addOns`. */
export interface SahlAddOnGroup {
  _id: string;
  title: string;
  /** Maximum options a customer can pick in this group. */
  max_selectable: number;
  /** Minimum the customer must pick. 1 or more makes the group required; 0 or missing: optional. */
  min_selectable?: number;
  /** Sahl hides groups switched off in the punching system. Missing means active. */
  active?: boolean;
  options: SahlAddOnOption[];
}

export interface SahlItem {
  _id: string;
  title: string;
  description?: string;
  price: number;
  img_url?: string;
  food_type?: FoodType;
  available: boolean;
  addOns?: SahlAddOnGroup[];
}

/** One entry of GET /item/getItemsByCategory?storeId=... */
export interface SahlCategory {
  _id: string;
  name: string;
  itemsData: SahlItem[];
}

/** GET /tax/getTax and /charge/getCharge, simplified. */
export interface SahlTax {
  name: string;
  /** Percent, e.g. 5 for 5%. */
  rate: number;
  inclusive: boolean;
}

export interface SahlCharge {
  name: string;
  amount: number;
  orderTypes: OrderType[];
}

export interface CartLine {
  itemId: string;
  categoryId: string;
  title: string;
  unitPrice: number;
  quantity: number;
  addOns: { groupId: string; optionId: string; title: string; price: number }[];
  instructions?: string;
}

/** Body sent to POST /cart/addToCartQueue to place an order. */
export interface PlaceOrderRequest {
  storeId: string;
  order_type: OrderType;
  paymentType: PaymentType;
  source: "WEBSITE";
  customer: { name: string; phone: string; address?: string };
  instructions?: string;
  item: Pick<CartLine, "itemId" | "categoryId" | "quantity" | "addOns" | "instructions">[];
}

export interface PlacedOrder {
  orderId: string;
  status: "PLACED" | "ACCEPTED" | "PREPARING" | "READY" | "COMPLETED" | "REJECTED";
  total: number;
  createdAt: string;
  /** Placed in test mode: never sent to the restaurant. */
  test?: boolean;
}
