import { css } from "styled-system/css";

/** Shown on checkout and order pages of demo sites and previews. */
export function TestModeBanner() {
  return (
    <div
      role="note"
      className={css({
        display: "flex",
        gap: "3",
        alignItems: "flex-start",
        mb: { base: "4", md: "6" },
        px: "4",
        py: "3",
        rounded: "min(var(--radii-site), 14px)",
        bg: "#fff7e0",
        color: "#5c4300",
        boxShadow: "inset 0 0 0 1px #f2d98a",
        fontSize: "sm",
      })}
    >
      <span aria-hidden className={css({ fontWeight: "800", bg: "#f2c94c", color: "#3d2c00", rounded: "full", px: "2", fontSize: "xs", lineHeight: "1.6", flexShrink: 0, mt: "0.5" })}>
        TEST
      </span>
      <span>This is a demo in test mode. You can try the whole order, but it won't be sent to the restaurant and nothing is charged.</span>
    </div>
  );
}
