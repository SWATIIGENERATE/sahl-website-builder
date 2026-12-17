import { css } from "styled-system/css";
import type { FoodType } from "~/lib/sahl/types";

const labels: Record<FoodType, string> = { veg: "Vegetarian", "non-veg": "Non-vegetarian", egg: "Contains egg" };

/** The square veg / non-veg / egg mark customers in India expect. */
export function FoodTypeMark({ type }: { type?: FoodType }) {
  if (!type) return null;
  return (
    <span
      role="img"
      aria-label={labels[type]}
      title={labels[type]}
      className={css({
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        w: "4",
        h: "4",
        borderWidth: "1.5px",
        flexShrink: 0,
        borderColor: type === "veg" ? "veg" : type === "egg" ? "egg" : "nonVeg",
        "&::after": {
          content: '""',
          w: "2",
          h: "2",
          rounded: "full",
          bg: type === "veg" ? "veg" : type === "egg" ? "egg" : "nonVeg",
        },
      })}
    />
  );
}
