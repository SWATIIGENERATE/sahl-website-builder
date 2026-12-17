import type { ReactNode } from "react";
import { css, cx } from "styled-system/css";
import type { SiteConfig } from "~/lib/site/schema";
import { useSite } from "./context";

export type BrandShow = "logo" | "name" | "both";

/** What the header or footer shows: the owner's choice, or the logo when there is one, else the name. */
export function brandShow(site: SiteConfig, where: "header" | "footer"): BrandShow {
  if (!site.logo) return "name";
  return site.brand?.[where] ?? "logo";
}

/**
 * The restaurant's mark in a header or footer: the logo, the name, or the
 * logo beside the name. Each header and footer passes its own styled name.
 */
export function BrandMark({
  where,
  name,
  logoClass,
  className,
  stack,
}: {
  where: "header" | "footer";
  /** The name, styled for this header or footer. */
  name: ReactNode;
  logoClass: string;
  className?: string;
  /** Put the logo above the name instead of beside it. */
  stack?: boolean;
}) {
  const { site } = useSite();
  const show = brandShow(site, where);
  if (show === "name") return <>{name}</>;
  const logo = <img src={site.logo} alt={show === "logo" ? site.name : ""} className={cx(css({ w: "auto", objectFit: "contain", flexShrink: 0 }), logoClass)} />;
  if (show === "logo") return logo;
  return (
    <span className={cx(css({ display: "inline-flex", alignItems: "center", gap: "0.6em", minW: "0" }), stack && css({ flexDir: "column", gap: "3" }), className)}>
      {logo}
      {name}
    </span>
  );
}
