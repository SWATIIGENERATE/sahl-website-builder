import { useEffect, useId, useRef, type ReactNode } from "react";
import { css, cx } from "styled-system/css";
import { smallButton } from "./styles";

const confirmButton = css({
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  h: "8",
  px: "3",
  rounded: "lg",
  fontSize: "13px",
  fontWeight: "600",
  color: "white",
  cursor: "pointer",
  transition: "background .15s",
  _focusVisible: { outline: "2px solid", outlineColor: "sahl.brand", outlineOffset: "2px" },
});

/** A small in-app confirmation, used instead of window.confirm. */
export function ConfirmDialog({
  title,
  children,
  confirmLabel,
  cancelLabel = "Cancel",
  danger,
  onConfirm,
  onCancel,
}: {
  title: string;
  children: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const titleId = useId();
  const bodyId = useId();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    cancelRef.current?.focus();
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.stopPropagation();
        onCancel();
      }
      // Keep Tab inside the dialog.
      if (e.key === "Tab" && boxRef.current) {
        const items = [...boxRef.current.querySelectorAll<HTMLElement>("button")];
        const first = items[0];
        const last = items.at(-1);
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    }
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      before?.focus?.();
    };
  }, [onCancel]);

  return (
    <div
      className={css({ position: "fixed", inset: "0", zIndex: 60, bg: "rgba(16,25,20,.45)", backdropFilter: "blur(3px)", display: "grid", placeItems: "center", p: "4" })}
      onMouseDown={(e) => e.target === e.currentTarget && onCancel()}
    >
      <div
        ref={boxRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={bodyId}
        className={css({ bg: "white", color: "sahl.fg", w: "full", maxW: "440px", rounded: "2xl", p: "6", boxShadow: "0 30px 80px rgba(0,0,0,.25)" })}
      >
        <h2 id={titleId} className={css({ fontSize: "18px", fontWeight: "700", mb: "2" })}>
          {title}
        </h2>
        <div id={bodyId} className={css({ fontSize: "14px", color: "gray.600", lineHeight: "1.55", display: "flex", flexDir: "column", gap: "2" })}>
          {children}
        </div>
        <div className={css({ display: "flex", justifyContent: "flex-end", gap: "2", mt: "6" })}>
          <button ref={cancelRef} type="button" className={smallButton} onClick={onCancel}>
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={cx(confirmButton, danger ? css({ bg: "red.600", _hover: { bg: "red.700" } }) : css({ bg: "gray.900", _hover: { bg: "gray.800" } }))}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
