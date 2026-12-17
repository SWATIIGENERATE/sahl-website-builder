/** Dashboard icons (stroke, currentColor). */
const p = (size = 18) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
});
type I = { size?: number };
export const IconSections = ({ size }: I) => (
  <svg {...p(size)}>
    <rect x="4" y="4" width="16" height="5" rx="1.5" />
    <rect x="4" y="11" width="16" height="9" rx="1.5" />
  </svg>
);
export const IconPalette = ({ size }: I) => (
  <svg {...p(size)}>
    <path d="M12 21a9 9 0 1 1 9-9c0 2-1.5 3-3 3h-2a2 2 0 0 0-1.5 3.3c.6.7.2 2.7-2.5 2.7Z" />
    <circle cx="7.5" cy="11" r="1" />
    <circle cx="12" cy="7.5" r="1" />
    <circle cx="16.5" cy="11" r="1" />
  </svg>
);
export const IconBrand = ({ size }: I) => (
  <svg {...p(size)}>
    <path d="M4 20V8l8-4 8 4v12" />
    <path d="M9 20v-6h6v6" />
  </svg>
);
export const IconSearch = ({ size }: I) => (
  <svg {...p(size)}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);
export const IconGrip = ({ size }: I) => (
  <svg {...p(size)} strokeWidth={2.4}>
    <path d="M9 6h.01M9 12h.01M9 18h.01M15 6h.01M15 12h.01M15 18h.01" />
  </svg>
);
export const IconEye = ({ size }: I) => (
  <svg {...p(size)}>
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);
export const IconEyeOff = ({ size }: I) => (
  <svg {...p(size)}>
    <path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6C3.8 8.4 2 12 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6" />
    <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
  </svg>
);
export const IconChevronLeft = ({ size }: I) => (
  <svg {...p(size)}>
    <path d="m15 6-6 6 6 6" />
  </svg>
);
export const IconChevronRight = ({ size }: I) => (
  <svg {...p(size)}>
    <path d="m9 6 6 6-6 6" />
  </svg>
);
export const IconUndo = ({ size }: I) => (
  <svg {...p(size)}>
    <path d="M9 14 4 9l5-5" />
    <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
  </svg>
);
export const IconRedo = ({ size }: I) => (
  <svg {...p(size)}>
    <path d="m15 14 5-5-5-5" />
    <path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13" />
  </svg>
);
export const IconPlus = ({ size }: I) => (
  <svg {...p(size)}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);
export const IconTrash = ({ size }: I) => (
  <svg {...p(size)}>
    <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
  </svg>
);
export const IconUpload = ({ size }: I) => (
  <svg {...p(size)}>
    <path d="M12 16V4m0 0-4 4m4-4 4 4" />
    <path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
  </svg>
);
export const IconImage = ({ size }: I) => (
  <svg {...p(size)}>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <circle cx="9" cy="10" r="2" />
    <path d="m21 16-5-5-9 9" />
  </svg>
);
export const IconExternal = ({ size }: I) => (
  <svg {...p(size)}>
    <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
  </svg>
);
export const IconCheck = ({ size }: I) => (
  <svg {...p(size)}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
);
export const IconClose = ({ size }: I) => (
  <svg {...p(size)}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);
export const IconPages = ({ size }: I) => (
  <svg {...p(size)}>
    <path d="M8 3h8l4 4v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
    <path d="M16 3v4h4" />
    <path d="M4 7v12a2 2 0 0 0 2 2h9" />
  </svg>
);
export const IconLock = ({ size }: I) => (
  <svg {...p(size)}>
    <rect x="5" y="11" width="14" height="9" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </svg>
);
