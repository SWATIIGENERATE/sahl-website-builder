import { useState } from "react";
import { Link } from "react-router";
import { SahlLogo } from "~/components/SahlLogo";
import { SiteFonts } from "~/templates/SiteRenderer";
import { css } from "styled-system/css";
import { DeviceFrame, DeviceSwitch, type Device } from "~/components/DeviceFrame";
import { getTemplate } from "~/lib/site/templates";
import type { Route } from "./+types/template-preview";

export function clientLoader({ params }: Route.ClientLoaderArgs) {
  const t = getTemplate(params.templateId);
  if (!t) throw new Response("Template not found", { status: 404 });
  return { id: t.id, name: t.name, fits: t.fits, demo: t.demo };
}

export function meta({ loaderData }: Route.MetaArgs) {
  return [{ title: loaderData ? `${loaderData.name} template preview` : "Template preview" }];
}

const toolButton = css({
  display: "inline-flex",
  alignItems: "center",
  gap: "2",
  px: "4",
  py: "2",
  rounded: "full",
  fontSize: "sm",
  fontWeight: "600",
  whiteSpace: "nowrap",
});

/** A template's demo site in a desktop / tablet / mobile frame. */
export default function TemplatePreview({ loaderData }: Route.ComponentProps) {
  const [device, setDevice] = useState<Device>("desktop");
  const t = loaderData;
  return (
    <div className={css({ h: "100dvh", display: "flex", flexDir: "column", bg: "#101914", color: "white", fontFamily: "'Geist', system-ui, sans-serif" })}>
      <SiteFonts families={["Geist"]} />
      <header
        className={css({
          display: "grid",
          gridTemplateColumns: { base: "1fr auto", md: "1fr auto 1fr" },
          alignItems: "center",
          gap: "3",
          px: { base: "3", md: "5" },
          py: "3",
          borderBottomWidth: "1px",
          borderColor: "whiteAlpha.200",
        })}
      >
        <div className={css({ display: "flex", alignItems: "center", gap: "3", minW: "0" })}>
          <Link to="/" aria-label="Sahl Website Builder, all templates" className={css({ display: "flex", alignItems: "center", gap: "2.5", color: "white", flexShrink: 0 })}>
            <SahlLogo title="" className={css({ h: "5", w: "auto" })} />
            <span className={css({ color: "whiteAlpha.700", fontSize: "sm", whiteSpace: "nowrap", _hover: { color: "white" } })}>← Templates</span>
          </Link>
          <span className={css({ fontWeight: "700", truncate: true })}>{t.name}</span>
          <span className={css({ color: "whiteAlpha.600", fontSize: "sm", hideBelow: "lg", truncate: true })}>{t.fits}</span>
        </div>
        <div className={css({ justifySelf: { base: "end", md: "center" } })}>
          <DeviceSwitch value={device} onChange={setDevice} dark />
        </div>
        <div className={css({ display: "flex", gap: "2", justifySelf: "end", gridColumn: { base: "1 / -1", md: "auto" } })}>
          <a href={`/s/${t.demo}`} target="_blank" rel="noreferrer" className={css({ color: "whiteAlpha.800", _hover: { color: "white" } }) + " " + toolButton}>
            Open full site ↗
          </a>
          <Link to={`/builder?template=${t.id}`} className={css({ bg: "sahl.brand", color: "sahl.fg", _hover: { bg: "sahl.hover" } }) + " " + toolButton}>
            Use this template
          </Link>
        </div>
      </header>
      <div className={css({ flex: "1", minH: "0", p: { base: "2", md: "5" } })}>
        <DeviceFrame src={`/s/${t.demo}`} device={device} title={`${t.name} template preview`} />
      </div>
    </div>
  );
}
