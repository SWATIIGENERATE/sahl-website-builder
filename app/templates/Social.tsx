import { css, cx } from "styled-system/css";
import type { SiteConfig } from "~/lib/site/schema";

type Network = keyof NonNullable<SiteConfig["social"]>;

export const networks: { key: Network; label: string; path: string }[] = [
  { key: "instagram", label: "Instagram", path: "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm5.5-1.5h.01" },
  { key: "facebook", label: "Facebook", path: "M15 3h-2.5A3.5 3.5 0 0 0 9 6.5V9H6.5v3.5H9V21h3.5v-8.5H15l.5-3.5h-3V7a1 1 0 0 1 1-1H15V3Z" },
  { key: "x", label: "X", path: "M4 4l16 16M20 4 4 20" },
  { key: "youtube", label: "YouTube", path: "M3 8.5A3.5 3.5 0 0 1 6.5 5h11A3.5 3.5 0 0 1 21 8.5v7a3.5 3.5 0 0 1-3.5 3.5h-11A3.5 3.5 0 0 1 3 15.5v-7ZM10 9v6l5-3-5-3Z" },
];

/** Round icon links to the restaurant's social profiles. Renders nothing when none are set. */
export function SocialLinks({ social, className }: { social: SiteConfig["social"]; className?: string }) {
  const items = networks.filter((n) => social?.[n.key]);
  if (items.length === 0) return null;
  return (
    <ul className={cx(css({ display: "flex", flexWrap: "wrap", gap: "2" }), className)} aria-label="Social media">
      {items.map((n) => (
        <li key={n.key}>
          <a
            href={social![n.key]}
            target="_blank"
            rel="noreferrer"
            aria-label={n.label}
            className={css({ display: "grid", placeItems: "center", w: "10", h: "10", rounded: "full", borderWidth: "1px", borderColor: "currentColor/25", transition: "all .2s", _hover: { borderColor: "currentColor", transform: "translateY(-2px)" } })}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d={n.path} />
            </svg>
          </a>
        </li>
      ))}
    </ul>
  );
}
