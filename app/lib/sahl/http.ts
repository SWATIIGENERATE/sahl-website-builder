import type { SahlClient } from "./client";
import { normalizeMenu } from "./menu";
import type { SahlCategory } from "./types";

/**
 * Live Sahl API client, using the same endpoints as sahl-web-frontend.
 * Not used until the API accepts requests from the website (CORS) and the
 * response mapping below is checked against real responses.
 */
export function createHttpClient(baseURL: string): SahlClient {
  async function request<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetch(new URL(path, baseURL), {
      ...init,
      headers: { "Content-Type": "application/json", ...init?.headers },
    });
    if (!res.ok) throw new Error(`Sahl API ${path} failed with ${res.status}`);
    return (await res.json()) as T;
  }

  const notReady = (name: string) => () =>
    Promise.reject(new Error(`${name} is not wired to the live Sahl API yet`));

  return {
    getStore: (orderingURL) =>
      request(`/stores/getId?orderingURL=${encodeURIComponent(orderingURL)}&orderType=PICKUP`),
    getMenu: async (storeId) => {
      const body = await request<{ data: SahlCategory[] }>(
        `/item/getItemsByCategory?storeId=${encodeURIComponent(storeId)}`,
      );
      return normalizeMenu(body.data);
    },
    getTaxes: notReady("getTaxes"),
    getCharges: notReady("getCharges"),
    sendOtp: async (phone) => {
      await request("/users/sendotp", { method: "POST", body: JSON.stringify({ phone }) });
    },
    verifyOtp: notReady("verifyOtp"),
    placeOrder: notReady("placeOrder"),
    getOrder: notReady("getOrder"),
  };
}
