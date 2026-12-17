import { css, cx } from "styled-system/css";
import { MinusIcon, PlusIcon, TrashIcon } from "./icons";

/** Quantity control: − n +. With `removable`, the minus becomes a bin at 1. */
export function Stepper({
  value,
  onChange,
  label,
  min = 1,
  removable = false,
  size = "md",
}: {
  value: number;
  onChange: (n: number) => void;
  label: string;
  min?: number;
  removable?: boolean;
  size?: "sm" | "md";
}) {
  const btn = cx(
    css({
      display: "grid",
      placeItems: "center",
      rounded: "full",
      cursor: "pointer",
      color: "site.text",
      transition: "background .2s",
      _hover: { bg: "color-mix(in srgb, var(--colors-site-text) 8%, transparent)" },
      _disabled: { opacity: 0.35, cursor: "not-allowed" },
    }),
    size === "sm" ? css({ w: "8", h: "8" }) : css({ w: "10", h: "10" }),
  );
  const atMin = value <= min;
  return (
    <div
      className={css({
        display: "inline-flex",
        alignItems: "center",
        gap: "1",
        p: "1",
        rounded: "full",
        boxShadow: "inset 0 0 0 1px var(--colors-site-border)",
        bg: "site.surface",
      })}
    >
      <button
        type="button"
        className={btn}
        onClick={() => onChange(value - 1)}
        disabled={atMin && !removable}
        aria-label={atMin && removable ? `Remove ${label}` : `One less ${label}`}
      >
        {atMin && removable ? <TrashIcon size={16} /> : <MinusIcon size={16} />}
      </button>
      <span aria-live="polite" className={css({ minW: "6", textAlign: "center", fontWeight: "600", fontVariantNumeric: "tabular-nums" })}>
        {value}
      </span>
      <button type="button" className={btn} onClick={() => onChange(value + 1)} aria-label={`One more ${label}`}>
        <PlusIcon size={16} />
      </button>
    </div>
  );
}
