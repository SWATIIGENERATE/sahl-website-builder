import type { SahlClient } from "../client";
import { calculateTotals } from "../pricing";
import type { PlacedOrder } from "../types";
import { normalizeMenu } from "../menu";
import { MOCK_OTP, mockCharges, mockMenus, mockStores, mockTaxes } from "./data";

const orders = new Map<string, PlacedOrder & { storeId: string }>();

const delay = (ms = 150) => new Promise((r) => setTimeout(r, ms));

function notFound(what: string): never {
  throw new Response(`${what} not found`, { status: 404 });
}

export const mockClient: SahlClient = {
  async getStore(orderingURL) {
    await delay();
    return mockStores[orderingURL] ?? notFound("Store");
  },
  async getMenu(storeId) {
    await delay();
    return normalizeMenu(mockMenus[storeId] ?? []);
  },
  async getTaxes(storeId) {
    return mockTaxes[storeId] ?? [];
  },
  async getCharges(storeId) {
    return mockCharges[storeId] ?? [];
  },
  async sendOtp() {
    await delay();
  },
  async verifyOtp(_phone, otp) {
    await delay();
    return otp === MOCK_OTP;
  },
  async placeOrder(req) {
    await delay(300);
    const menu = mockMenus[req.storeId] ?? [];
    const items = new Map(menu.flatMap((c) => c.itemsData).map((i) => [i._id, i]));
    // Price on the "server" from the menu, never from what the browser sent.
    const lines = req.item.map((line) => {
      const item = items.get(line.itemId);
      if (!item || !item.available) throw new Response("Item unavailable", { status: 400 });
      return { unitPrice: item.price, quantity: line.quantity, addOns: line.addOns };
    });
    const totals = calculateTotals(
      lines,
      mockTaxes[req.storeId] ?? [],
      mockCharges[req.storeId] ?? [],
      req.order_type,
    );
    const order = {
      storeId: req.storeId,
      orderId: `WEB-${String(orders.size + 1001)}`,
      status: "PLACED" as const,
      total: totals.total,
      createdAt: new Date().toISOString(),
    };
    orders.set(order.orderId, order);
    return order;
  },
  async getOrder(storeId, orderId) {
    const order = orders.get(orderId);
    return order && order.storeId === storeId ? order : null;
  },
};
