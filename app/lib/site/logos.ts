/**
 * Original demo logos, drawn here as SVG badges so they read on light and
 * dark backgrounds alike. They carry no lettering, so they still fit after
 * the restaurant name is changed in the builder.
 */
const svg = (body: string) => {
  const markup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">${body}</svg>`;
  const b64 = typeof btoa === "function" ? btoa(markup) : Buffer.from(markup).toString("base64");
  return `data:image/svg+xml;base64,${b64}`;
};

export const demoLogos = {
  /** Maison: a black and gold crest with a cloche under three stars. */
  crest: svg(
    `<circle cx="60" cy="60" r="58" fill="#1b1814"/>` +
      `<circle cx="60" cy="60" r="51" fill="none" stroke="#c9a96e" stroke-width="2.2"/>` +
      `<circle cx="60" cy="60" r="46" fill="none" stroke="#c9a96e" stroke-width=".8" opacity=".7"/>` +
      `<path d="M34 76a26 26 0 0 1 52 0Z" fill="#c9a96e"/>` +
      `<path d="M44 70a17 17 0 0 1 10-14" fill="none" stroke="#1b1814" stroke-width="2.4" stroke-linecap="round" opacity=".55"/>` +
      `<circle cx="60" cy="47" r="3.6" fill="#c9a96e"/>` +
      `<rect x="28" y="78" width="64" height="4.5" rx="2.25" fill="#c9a96e"/>` +
      `<path d="M60 24l1.6 3.4 3.7.4-2.8 2.5.8 3.7L60 32.2 56.7 34l.8-3.7-2.8-2.5 3.7-.4Z" fill="#c9a96e"/>` +
      `<path d="M45 29l1.2 2.5 2.7.3-2 1.8.6 2.7-2.5-1.4-2.5 1.4.6-2.7-2-1.8 2.7-.3Z" fill="#c9a96e" opacity=".8"/>` +
      `<path d="M75 29l1.2 2.5 2.7.3-2 1.8.6 2.7-2.5-1.4-2.5 1.4.6-2.7-2-1.8 2.7-.3Z" fill="#c9a96e" opacity=".8"/>` +
      `<path d="M40 92h40" stroke="#c9a96e" stroke-width="1.2" opacity=".7"/>`,
  ),
  /** Slice: a pizza slice sticker on a tomato disc. */
  slice: svg(
    `<circle cx="60" cy="60" r="58" fill="#fff"/>` +
      `<circle cx="60" cy="60" r="52" fill="#ff5a1f"/>` +
      `<path d="M60 100 29 38q31-13 62 0Z" fill="#ffd23f" stroke="#1d1b19" stroke-width="4" stroke-linejoin="round"/>` +
      `<path d="M27 36q33-15 66 0" fill="none" stroke="#1d1b19" stroke-width="13" stroke-linecap="round"/>` +
      `<path d="M27 36q33-15 66 0" fill="none" stroke="#e0913f" stroke-width="7" stroke-linecap="round"/>` +
      `<circle cx="50" cy="52" r="6.5" fill="#ff5a1f" stroke="#1d1b19" stroke-width="3"/>` +
      `<circle cx="70" cy="56" r="5.5" fill="#ff5a1f" stroke="#1d1b19" stroke-width="3"/>` +
      `<circle cx="59" cy="74" r="5" fill="#ff5a1f" stroke="#1d1b19" stroke-width="3"/>` +
      `<path d="M62 86q-2 6 1 10" fill="none" stroke="#ffd23f" stroke-width="4" stroke-linecap="round"/>`,
  ),
  /** Brew: a coffee bean on an espresso tile. */
  bean: svg(
    `<rect x="2" y="2" width="116" height="116" rx="30" fill="#1f1a17"/>` +
      `<rect x="9" y="9" width="102" height="102" rx="24" fill="none" stroke="#f4efe8" stroke-width="1.2" opacity=".28"/>` +
      `<g transform="rotate(-32 60 60)">` +
      `<ellipse cx="60" cy="60" rx="23" ry="33" fill="#ff6b3d"/>` +
      `<path d="M60 28c-12 12 12 20 0 32s12 20 0 32" fill="none" stroke="#1f1a17" stroke-width="5" stroke-linecap="round"/>` +
      `</g>` +
      `<circle cx="92" cy="28" r="4" fill="#f4efe8"/>`,
  ),
  /** Pour: a boba cup with a straw on a pink blob. */
  cup: svg(
    `<path d="M60 4c20 0 30 8 42 18s16 24 14 40-8 30-20 40-24 16-38 14-28-6-38-18S2 76 4 60 12 28 24 18 40 4 60 4Z" fill="#e8175d"/>` +
      `<path d="M66 40l12-26" stroke="#7b5cff" stroke-width="7" stroke-linecap="round"/>` +
      `<path d="M66 40l12-26" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".45"/>` +
      `<path d="M38 46h44l-5.5 50a4 4 0 0 1-4 3.5H47.5a4 4 0 0 1-4-3.5Z" fill="#fff"/>` +
      `<path d="M40.2 64h39.6l-1.3 12H41.5Z" fill="#7b5cff"/>` +
      `<rect x="34" y="38" width="52" height="10" rx="5" fill="#fff" stroke="#1b1320" stroke-width="0"/>` +
      `<g fill="#1b1320"><circle cx="51" cy="88" r="3.4"/><circle cx="60" cy="91" r="3.4"/><circle cx="69" cy="88" r="3.4"/><circle cx="56" cy="82" r="3.4"/><circle cx="65" cy="83" r="3.4"/></g>`,
  ),
};
