import type { PlacedOrder } from "./types";

/**
 * Test mode for demo sites and the builder preview. Orders placed here are
 * kept in memory on this server only and are never sent to Sahl, even when
 * SAHL_API_MODE=live. The menu and prices can still be the real ones.
 */
export const SANDBOX_OTP = "1234";

const orders = new Map<string, PlacedOrder & { storeId: string }>();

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
  return order;
}

export function getTestOrder(storeId: string, orderId: string): PlacedOrder | null {
  const order = orders.get(orderId);
  return order && order.storeId === storeId ? order : null;
}

export function isTestOrderId(orderId: string) {
  return orderId.startsWith("TEST-");
}
