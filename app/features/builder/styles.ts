import { css } from "styled-system/css";

/** Builder (dashboard) styles. Neutral, so the restaurant's theme stands out in the preview. */
export const fieldLabel = css({ display: "flex", justifyContent: "space-between", alignItems: "baseline", fontSize: "13px", fontWeight: "600", color: "gray.800", mb: "1.5" });

export const hint = css({ fontSize: "12px", color: "gray.500", mt: "1.5", lineHeight: "1.45" });

export const textInput = css({
  w: "full",
  h: "10",
  px: "3",
  rounded: "lg",
  bg: "white",
  fontSize: "14px",
  color: "gray.900",
  boxShadow: "inset 0 0 0 1px token(colors.gray.300)",
  transition: "box-shadow .15s",
  _placeholder: { color: "gray.400" },
  _hover: { boxShadow: "inset 0 0 0 1px token(colors.gray.400)" },
  _focusVisible: { outline: "none", boxShadow: "inset 0 0 0 2px token(colors.sahl.brand), 0 0 0 4px token(colors.sahl.soft)" },
  "&[aria-invalid=true]": { boxShadow: "inset 0 0 0 2px token(colors.red.500)" },
});

export const textArea = css({ h: "auto", py: "2.5", lineHeight: "1.5", resize: "vertical" });

/** Native select with our own chevron, padded so it never touches the edge. */
export const selectInput = css({
  appearance: "none",
  pr: "10",
  cursor: "pointer",
  bgImage:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%236b7280' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' viewBox='0 0 24 24'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
  bgRepeat: "no-repeat",
  bgPosition: "right 12px center",
});

export const sectionTitle = css({ fontSize: "11px", fontWeight: "700", letterSpacing: "0.08em", textTransform: "uppercase", color: "gray.500", mb: "-1" });

export const group = css({ display: "flex", flexDir: "column", gap: "5", p: "5", borderBottomWidth: "1px", borderColor: "gray.100", _last: { borderBottomWidth: "0" } });

export const smallButton = css({
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "1.5",
  h: "8",
  px: "3",
  rounded: "lg",
  fontSize: "13px",
  fontWeight: "600",
  color: "gray.700",
  bg: "white",
  boxShadow: "inset 0 0 0 1px token(colors.gray.300)",
  cursor: "pointer",
  transition: "background .15s",
  _hover: { bg: "gray.50" },
  _disabled: { opacity: 0.5, cursor: "not-allowed" },
});

export const primaryButton = css({
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "2",
  h: "9",
  px: "4",
  rounded: "lg",
  fontSize: "14px",
  fontWeight: "600",
  color: "white",
  bg: "sahl.fg",
  cursor: "pointer",
  transition: "background .15s",
  _hover: { bg: "sahl.ink" },
  _disabled: { opacity: 0.45, cursor: "not-allowed" },
});

export const iconBtn = css({
  display: "grid",
  placeItems: "center",
  w: "8",
  h: "8",
  rounded: "lg",
  color: "gray.500",
  cursor: "pointer",
  transition: "background .15s, color .15s",
  _hover: { bg: "gray.100", color: "gray.900" },
  _disabled: { opacity: 0.35, cursor: "not-allowed", _hover: { bg: "transparent" } },
  _focusVisible: { outline: "2px solid token(colors.sahl.brand)", outlineOffset: "1px" },
});
