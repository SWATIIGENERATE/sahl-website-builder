import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { CartLine } from "~/lib/sahl/types";

export interface CartEntry extends CartLine {
  /** Same item with the same add-ons and note shares one line. */
  key: string;
}

interface CartState {
  /** Carts per storeId, so two restaurant sites never share a cart. */
  carts: Record<string, CartEntry[]>;
  add: (storeId: string, line: CartLine) => void;
  setQuantity: (storeId: string, key: string, quantity: number) => void;
  clear: (storeId: string) => void;
}

export function lineKey(line: Pick<CartLine, "itemId" | "addOns" | "instructions">): string {
  const addOns = line.addOns.map((a) => a.optionId).sort().join(",");
  return `${line.itemId}|${addOns}|${line.instructions ?? ""}`;
}

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      carts: {},
      add: (storeId, line) =>
        set((state) => {
          const key = lineKey(line);
          const cart = state.carts[storeId] ?? [];
          const existing = cart.find((l) => l.key === key);
          const next = existing
            ? cart.map((l) => (l.key === key ? { ...l, quantity: l.quantity + line.quantity } : l))
            : [...cart, { ...line, key }];
          return { carts: { ...state.carts, [storeId]: next } };
        }),
      setQuantity: (storeId, key, quantity) =>
        set((state) => {
          const cart = state.carts[storeId] ?? [];
          const next =
            quantity <= 0
              ? cart.filter((l) => l.key !== key)
              : cart.map((l) => (l.key === key ? { ...l, quantity } : l));
          return { carts: { ...state.carts, [storeId]: next } };
        }),
      clear: (storeId) => set((state) => ({ carts: { ...state.carts, [storeId]: [] } })),
    }),
    {
      name: "sahl-website-cart",
      storage: createJSONStorage(() => localStorage),
      // Rehydrated in a client effect so server and client HTML match.
      skipHydration: true,
    },
  ),
);

const EMPTY: CartEntry[] = [];

export function useStoreCart(storeId: string): CartEntry[] {
  return useCart((s) => s.carts[storeId] ?? EMPTY);
}

/** Whether the cart drawer is open. Shared by the header button and the mobile cart bar. */
export const useCartDrawer = create<{ open: boolean; setOpen: (open: boolean) => void }>()((set) => ({
  open: false,
  setOpen: (open) => set({ open }),
}));
