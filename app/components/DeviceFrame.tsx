import { forwardRef, useEffect, useRef, useState } from "react";
import { css, cx } from "styled-system/css";

export type Device = "desktop" | "tablet" | "mobile";

export const deviceWidths: Record<Device, number> = { desktop: 1440, tablet: 820, mobile: 390 };

const labels: Record<Device, string> = { desktop: "Desktop", tablet: "Tablet", mobile: "Mobile" };

function DeviceIcon({ device }: { device: Device }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (device === "desktop")
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" {...common} aria-hidden>
        <rect x="3" y="4" width="18" height="12" rx="2" />
        <path d="M8 20h8M12 16v4" />
      </svg>
    );
  if (device === "tablet")
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" {...common} aria-hidden>
        <rect x="5" y="3" width="14" height="18" rx="2" />
        <path d="M11 18h2" />
      </svg>
    );
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" {...common} aria-hidden>
      <rect x="7" y="3" width="10" height="18" rx="2" />
      <path d="M11 18h2" />
    </svg>
  );
}

/** Desktop / tablet / mobile toggle. */
export function DeviceSwitch({ value, onChange, dark = false }: { value: Device; onChange: (d: Device) => void; dark?: boolean }) {
  return (
    <div
      role="radiogroup"
      aria-label="Preview size"
      className={cx(
        css({ display: "inline-flex", p: "1", rounded: "full", gap: "1" }),
        dark ? css({ bg: "whiteAlpha.200" }) : css({ bg: "gray.100" }),
      )}
    >
      {(Object.keys(labels) as Device[]).map((d) => (
        <button
          key={d}
          type="button"
          role="radio"
          aria-checked={value === d}
          title={`${labels[d]} (${deviceWidths[d]}px)`}
          onClick={() => onChange(d)}
          className={cx(
            css({ display: "inline-flex", alignItems: "center", gap: "1.5", px: "3", py: "1.5", rounded: "full", fontSize: "xs", fontWeight: "600", cursor: "pointer", transition: "all .2s" }),
            value === d
              ? dark
                ? css({ bg: "white", color: "gray.900" })
                : css({ bg: "white", color: "gray.900", boxShadow: "sm" })
              : dark
                ? css({ color: "whiteAlpha.800" })
                : css({ color: "gray.500" }),
          )}
        >
          <DeviceIcon device={d} />
          <span className={css({ hideBelow: "sm" })}>{labels[d]}</span>
        </button>
      ))}
    </div>
  );
}

/**
 * Shows a page in an iframe at a real device width, scaled down to fit the
 * space, so the site's own responsive layout is what you see.
 */
export const DeviceFrame = forwardRef<HTMLIFrameElement, { src: string; device: Device; title: string }>(function DeviceFrame(
  { src, device, title },
  ref,
) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setBox({ w: entry!.contentRect.width, h: entry!.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const width = deviceWidths[device];
  const scale = box.w ? Math.min(1, box.w / width) : 1;
  const framed = device !== "desktop";

  return (
    <div ref={boxRef} className={css({ position: "relative", w: "full", h: "full", overflow: "hidden" })}>
      {box.w > 0 && (
        <div
          className={cx(
            css({ position: "absolute", top: "0", left: "50%", transformOrigin: "top center", bg: "white", overflow: "hidden", transition: "width .35s" }),
            framed ? css({ rounded: "28px", boxShadow: "0 0 0 10px #111, 0 30px 60px -20px rgba(0,0,0,.5)" }) : css({ rounded: "lg", boxShadow: "lg" }),
          )}
          style={{
            width,
            height: (box.h - (framed ? 24 : 0)) / scale,
            transform: `translateX(-50%) translateY(${framed ? 12 : 0}px) scale(${scale})`,
          }}
        >
          <iframe ref={ref} src={src} title={title} className={css({ w: "full", h: "full", border: "0", display: "block" })} />
        </div>
      )}
    </div>
  );
});
