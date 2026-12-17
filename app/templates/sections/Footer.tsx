import { useSite } from "../context";
import { DuoFooter } from "./Verso";
import { BoutiqueFooter } from "./HeaderVelvet";
import { DashFooter } from "./Basket";
import { NorenFooter } from "./Umami";
import { PitFooter } from "./Smoke";
import { BarFooter, BoldFooter, CandyFooter, CenteredFooter, GridFooter, SoftFooter } from "./Footers";

/** The footer that matches the header style (layout.nav). Each one lives in Footers.tsx. */
export function Footer() {
  const { site } = useSite();
  switch (site.layout.nav) {
    case "duo":
      return <DuoFooter />;
    case "boutique":
      return <BoutiqueFooter />;
    case "dash":
      return <DashFooter />;
    case "noren":
      return <NorenFooter />;
    case "pit":
      return <PitFooter />;
    case "centered":
      return <CenteredFooter />;
    case "pill":
      return <BoldFooter />;
    case "split":
      return <GridFooter />;
    case "announce":
      return <SoftFooter />;
    case "chips":
      return <CandyFooter />;
  }
  return <BarFooter />;
}
