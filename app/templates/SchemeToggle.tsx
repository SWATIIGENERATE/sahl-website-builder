import { css, cx } from "styled-system/css";
import { useSite } from "./context";
import { MoonIcon, SunIcon } from "./icons";
import { useActiveScheme, useSchemeChoice } from "./theme";

/** Light/dark switch for guests, on sites whose owner offers both. */
export function SchemeToggle({ className }: { className?: string }) {
  const { site } = useSite();
  const active = useActiveScheme();
  const setChoice = useSchemeChoice((s) => s.setChoice);
  if (site.theme.appearance !== "both") return null;
  const next = active === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      onClick={() => setChoice(next)}
      aria-label={`Switch to ${next} colours`}
      title={`Switch to ${next} colours`}
      className={cx(css({
        display: "grid",
        placeItems: "center",
        w: "10",
        h: "10",
        flexShrink: 0,
        rounded: "full",
        cursor: "pointer",
        boxShadow: "inset 0 0 0 1px currentColor",
        opacity: 0.85,
        transition: "opacity .2s, transform .4s cubic-bezier(.2,.7,.2,1)",
        _hover: { opacity: 1, transform: "rotate(-20deg)" },
      }), className)}
    >
      {active === "dark" ? <SunIcon size={18} /> : <MoonIcon size={17} />}
    </button>
  );
}
