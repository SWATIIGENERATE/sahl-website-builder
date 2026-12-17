import type { CartLine, OrderType, SahlCharge, SahlTax } from "./types";

export interface Totals {
  subtotal: number;
  taxes: { name: string; amount: number; inclusive: boolean }[];
  charges: { name: string; amount: number }[];
  total: number;
}

type PricedLine = Pick<CartLine, "unitPrice" | "quantity" | "addOns">;

const round2 = (n: number) => Math.round(n * 100) / 100;

export function lineTotal(line: PricedLine): number {
  const addOns = line.addOns.reduce((sum, a) => sum + a.price, 0);
  return (line.unitPrice + addOns) * line.quantity;
}

/** Cart totals with the store's taxes and the charges for this order type. */
export function calculateTotals(
  lines: PricedLine[],
  taxes: SahlTax[],
  charges: SahlCharge[],
  orderType: OrderType,
): Totals {
  const subtotal = round2(lines.reduce((sum, l) => sum + lineTotal(l), 0));
  const appliedCharges = charges
    .filter((c) => c.orderTypes.includes(orderType))
    .map((c) => ({ name: c.name, amount: c.amount }));
  const taxLines = taxes.map((t) => ({
    name: `${t.name} ${t.rate}%`,
    inclusive: t.inclusive,
    amount: round2(t.inclusive ? subtotal - subtotal / (1 + t.rate / 100) : (subtotal * t.rate) / 100),
  }));
  const addedTax = taxLines.filter((t) => !t.inclusive).reduce((s, t) => s + t.amount, 0);
  const chargeTotal = appliedCharges.reduce((s, c) => s + c.amount, 0);
  return {
    subtotal,
    taxes: taxLines,
    charges: appliedCharges,
    total: round2(subtotal + chargeTotal + addedTax),
  };
}

export function formatPrice(amount: number, currency: string, locale = "en"): string {
  return new Intl.NumberFormat(locale, { style: "currency", currency }).format(amount);
}
