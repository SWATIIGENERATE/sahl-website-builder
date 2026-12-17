import type { PlacedOrder } from "./types";

/**
 * Test mode for demo sites and the builder preview. Orders placed here are
 * kept in memory on this server only and are never sent to Sahl, even when
 * SAHL_API_MODE=live. The menu and prices can still be the real ones.
 */
export const SANDBOX_OTP = "1234";

const storageKey = "sahl-test-orders-v1";
type StoredOrder = PlacedOrder & { storeId: string };
const orders = new Map<string, StoredOrder>();
try {
  for (const o of JSON.parse(localStorage.getItem(storageKey) ?? "[]") as StoredOrder[]) orders.set(o.orderId, o);
} catch {
  // No storage: test orders live until the page reloads.
}

export function placeTestOrder(storeId: string, total: number): PlacedOrder {
  const order = {
    storeId,
    orderId: `TEST-${String(orders.size + 1001)}`,
    status: "PLACED" as const,
    total,
    createdAt: new Date().toISOString(),
    test: true,
  };
  orders.set(order.orderId, order);
  try {
    localStorage.setItem(storageKey, JSON.stringify([...orders.values()].slice(-50)));
  } catch {
    // Ignore: kept in memory.
  }
  return order;
}

export function getTestOrder(storeId: string, orderId: string): PlacedOrder | null {
  const order = orders.get(orderId);
  return order && order.storeId === storeId ? order : null;
}

export function isTestOrderId(orderId: string) {
  return orderId.startsWith("TEST-");
}
