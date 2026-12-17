import { createHttpClient } from "./http";
import { mockClient } from "./mock/client";
import type {
  PlaceOrderRequest,
  PlacedOrder,
  SahlCategory,
  SahlCharge,
  SahlStore,
  SahlTax,
} from "./types";

/**
 * Everything the website needs from the Sahl backend. The website only talks
 * to this interface, so switching from dummy data to the real API is one
 * environment variable (SAHL_API_MODE).
 */
export interface SahlClient {
  getStore(orderingURL: string): Promise<SahlStore>;
  getMenu(storeId: string): Promise<SahlCategory[]>;
  getTaxes(storeId: string): Promise<SahlTax[]>;
  getCharges(storeId: string): Promise<SahlCharge[]>;
  sendOtp(phone: string): Promise<void>;
  verifyOtp(phone: string, otp: string): Promise<boolean>;
  placeOrder(order: PlaceOrderRequest): Promise<PlacedOrder>;
  getOrder(storeId: string, orderId: string): Promise<PlacedOrder | null>;
}

let client: SahlClient | undefined;

/** Reads the VITE_SAHL_* build settings and returns the configured client. */
export function getSahlClient(): SahlClient {
  if (client) return client;
  const mode = (import.meta.env.VITE_SAHL_API_MODE as string | undefined) ?? "mock";
  if (mode === "live") {
    const baseURL = import.meta.env.VITE_SAHL_API_URL as string | undefined;
    if (!baseURL) throw new Error("VITE_SAHL_API_URL is required when VITE_SAHL_API_MODE=live");
    client = createHttpClient(baseURL);
  } else {
    client = mockClient;
  }
  return client;
}
