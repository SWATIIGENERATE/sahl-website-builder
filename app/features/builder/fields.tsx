import { Dialog } from "@ark-ui/react/dialog";
import { Portal } from "@ark-ui/react/portal";
import { useId, useRef, useState, type ReactNode } from "react";
import { css, cx } from "styled-system/css";
import { photos, resized } from "~/lib/site/images";
import { IconClose, IconImage, IconPlus, IconTrash, IconUpload } from "./icons";
import {
  fieldLabel,
  hint as hintStyle,
  iconBtn,
  selectInput,
  smallButton,
  textArea,
  textInput,
} from "./styles";

function Counter({ value, max }: { value: string; max?: number }) {
  if (!max) return null;
  const near = value.length > max * 0.85;
  return (
    <span
      className={cx(
        css({
          fontSize: "11px",
          fontWeight: "500",
          fontVariantNumeric: "tabular-nums",
        }),
        near
          ? css({ color: value.length > max ? "red.600" : "amber.600" })
          : css({ color: "gray.400" }),
      )}
    >
      {value.length}/{max}
    </span>
  );
}

export function TextField({
  label,
  value,
  onChange,
  max,
  placeholder,
  hint,
  multiline,
  rows = 3,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  max?: number;
  placeholder?: string;
  hint?: string;
  multiline?: boolean;
  rows?: number;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className={fieldLabel}>
        <span>{label}</span>
        <Counter value={value} max={max} />
      </label>
      {multiline ? (
        <textarea
          id={id}
          rows={rows}
          value={value}
          placeholder={placeholder}
          aria-invalid={!!max && value.length > max}
          onChange={(e) => onChange(e.target.value)}
          className={cx(textInput, textArea)}
        />
      ) : (
        <input
          id={id}
          value={value}
          placeholder={placeholder}
          aria-invalid={!!max && value.length > max}
          onChange={(e) => onChange(e.target.value)}
          className={textInput}
        />
      )}
      {hint && <p className={hintStyle}>{hint}</p>}
    </div>
  );
}

export function SelectField<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: [T, string][];
  onChange: (v: T) => void;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className={fieldLabel}>
        {label}
      </label>
      <select
        id={id}
        className={cx(textInput, selectInput)}
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
      >
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </div>
  );
}

/** Segmented control for 2 to 4 short choices. */
export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: ReactNode; title?: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label}>
      <p className={fieldLabel}>{label}</p>
      <div
        className={css({
          display: "flex",
          p: "1",
          gap: "1",
          bg: "gray.100",
          rounded: "lg",
        })}
      >
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={value === o.value}
            title={o.title}
            onClick={() => onChange(o.value)}
            className={cx(
              css({
                flex: "1",
                h: "8",
                px: "2",
                rounded: "md",
                fontSize: "13px",
                fontWeight: "600",
                cursor: "pointer",
                transition: "all .15s",
                whiteSpace: "nowrap",
              }),
              value === o.value
                ? css({
                    bg: "white",
                    color: "gray.900",
                    boxShadow:
                      "0 1px 2px rgba(0,0,0,.08), 0 0 0 1px rgba(0,0,0,.04)",
                  })
                : css({ color: "gray.500", _hover: { color: "gray.800" } }),
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Large choice cards with a small drawing of the layout. */
export function LayoutPicker<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string; sketch: ReactNode }[];
  onChange: (v: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label}>
      <p className={fieldLabel}>{label}</p>
      <div
        className={css({
          display: "grid",
          gridTemplateColumns: "repeat(2, 1fr)",
          gap: "2",
        })}
      >
        {options.map((o) => {
          const on = value === o.value;
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(o.value)}
              className={cx(
                css({
                  display: "flex",
                  flexDir: "column",
                  gap: "2",
                  p: "2",
                  rounded: "xl",
                  cursor: "pointer",
                  textAlign: "left",
                  transition: "box-shadow .15s, background .15s",
                }),
                on
                  ? css({
                      bg: "sahl.soft",
                      boxShadow: "inset 0 0 0 2px token(colors.sahl.brand)",
                    })
                  : css({
                      bg: "white",
                      boxShadow: "inset 0 0 0 1px token(colors.gray.200)",
                      _hover: {
                        boxShadow: "inset 0 0 0 1px token(colors.gray.400)",
                      },
                    }),
              )}
            >
              <span
                className={css({
                  display: "block",
                  aspectRatio: "16 / 10",
                  rounded: "md",
                  bg: "gray.50",
                  overflow: "hidden",
                  color: on ? "sahl.brand" : "gray.400",
                })}
              >
                {o.sketch}
              </span>
              <span
                className={css({
                  fontSize: "12px",
                  fontWeight: "600",
                  color: on ? "sahl.ink" : "gray.700",
                  px: "1",
                })}
              >
                {o.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const id = useId();
  const [text, setText] = useState(value);
  // Keep the text box in step when the value changes elsewhere (undo, template).
  if (text !== value && /^#[0-9a-f]{6}$/i.test(text)) setText(value);
  return (
    <div className={css({ display: "flex", alignItems: "center", gap: "3" })}>
      <label
        className={css({
          position: "relative",
          w: "9",
          h: "9",
          flexShrink: 0,
          rounded: "lg",
          cursor: "pointer",
          boxShadow: "inset 0 0 0 1px rgba(0,0,0,.12)",
          overflow: "hidden",
        })}
        style={{ background: value }}
      >
        <span className={css({ srOnly: true })}>{label} colour</span>
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={css({
            position: "absolute",
            inset: "0",
            opacity: 0,
            cursor: "pointer",
          })}
        />
      </label>
      <label
        htmlFor={id}
        className={css({
          flex: "1",
          minW: "0",
          fontSize: "13px",
          fontWeight: "500",
          color: "gray.800",
        })}
      >
        {label}
      </label>
      <div className={css({ w: "28", flexShrink: 0 })}>
        <input
          id={id}
          value={text}
          maxLength={7}
          spellCheck={false}
          onChange={(e) => {
            const v = e.target.value.startsWith("#")
              ? e.target.value
              : `#${e.target.value}`;
            setText(v);
            if (/^#[0-9a-f]{6}$/i.test(v)) onChange(v.toLowerCase());
          }}
          className={cx(
            textInput,
            css({
              h: "9",
              fontFamily: "ui-monospace, monospace",
              fontSize: "13px",
              textTransform: "uppercase",
            }),
          )}
        />
      </div>
    </div>
  );
}

/** Reads an image file, scales it down and returns a data URL small enough to save. */
async function fileToDataUrl(file: File, maxWidth: number): Promise<string> {
  if (file.type === "image/svg+xml") {
    if (file.size > 200_000) throw new Error("SVG is larger than 200 KB.");
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result));
      r.onerror = () => reject(new Error("Could not read the file."));
      r.readAsDataURL(file);
    });
  }
  if (!/^image\/(png|jpeg|webp|gif)$/.test(file.type))
    throw new Error("Use a PNG, JPG, WebP or SVG image.");
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxWidth / bitmap.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  let quality = 0.85;
  let url = canvas.toDataURL("image/webp", quality);
  while (url.length > 400_000 && quality > 0.4) {
    quality -= 0.15;
    url = canvas.toDataURL("image/webp", quality);
  }
  if (url.length > 540_000)
    throw new Error(
      "This image is too large even after compressing. Try a smaller one.",
    );
  return url;
}

const library = Object.entries(photos).map(([name, src]) => ({ name, src }));

/** Image picker: upload from the computer, choose a free photo, or paste a link. */
export function ImageField({
  label,
  value,
  onChange,
  maxWidth = 1800,
  hint,
  compact,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  maxWidth?: number;
  hint?: string;
  compact?: boolean;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [dragging, setDragging] = useState(false);

  async function take(file: File | undefined) {
    if (!file) return;
    setError(null);
    setBusy(true);
    try {
      onChange(await fileToDataUrl(file, maxWidth));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not use this image.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <p className={fieldLabel}>{label}</p>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void take(e.dataTransfer.files[0]);
        }}
        className={cx(
          css({
            rounded: "xl",
            overflow: "hidden",
            transition: "box-shadow .15s",
          }),
          css({ borderWidth: "1px" }),
          dragging
            ? css({ borderColor: "sahl.brand", bg: "sahl.soft" })
            : css({ borderColor: "gray.200" }),
        )}
      >
        {value ? (
          <div
            className={css({
              position: "relative",
              bgImage: "repeating-conic-gradient(#f3f4f6 0% 25%, white 0% 50%)",
              bgSize: "16px 16px",
              bgPosition: "50%",
            })}
          >
            <img
              src={value.startsWith("data:") ? value : resized(value, 600)}
              alt=""
              className={cx(
                css({
                  w: "full",
                  objectFit: compact ? "contain" : "cover",
                  display: "block",
                }),
                compact
                  ? css({ h: "24", p: "3" })
                  : css({ aspectRatio: "16 / 9" }),
              )}
            />
            <button
              type="button"
              aria-label="Remove image"
              onClick={() => onChange("")}
              className={cx(
                iconBtn,
                css({
                  position: "absolute",
                  top: "2",
                  right: "2",
                  bg: "white",
                  boxShadow: "0 1px 4px rgba(0,0,0,.2)",
                }),
              )}
            >
              <IconTrash size={16} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className={css({
              w: "full",
              py: compact ? "5" : "7",
              display: "flex",
              flexDir: "column",
              alignItems: "center",
              gap: "1.5",
              color: "gray.500",
              cursor: "pointer",
              _hover: { bg: "gray.50" },
            })}
          >
            <IconUpload size={22} />
            <span
              className={css({
                fontSize: "13px",
                fontWeight: "600",
                color: "gray.700",
              })}
            >
              {busy ? "Processing…" : "Upload or drop an image"}
            </span>
            <span className={css({ fontSize: "12px" })}>
              PNG, JPG, WebP or SVG
            </span>
          </button>
        )}
        {(value || !compact) && (
          <div
            className={css({
              display: "flex",
              gap: "2",
              p: "2",
              borderTopWidth: "1px",
              borderColor: "gray.100",
              bg: "white",
            })}
          >
            <button
              type="button"
              className={smallButton}
              onClick={() => fileRef.current?.click()}
              disabled={busy}
            >
              <IconUpload size={14} /> {value ? "Replace" : "Upload"}
            </button>
            {!compact && (
              <button
                type="button"
                className={smallButton}
                onClick={() => setLibraryOpen(true)}
              >
                <IconImage size={14} /> Free photos
              </button>
            )}
          </div>
        )}
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/svg+xml"
        className={css({ display: "none" })}
        onChange={(e) => void take(e.target.files?.[0])}
      />
      {error && (
        <p
          role="alert"
          className={css({ fontSize: "12px", color: "red.600", mt: "1.5" })}
        >
          {error}
        </p>
      )}
      {hint && !error && <p className={hintStyle}>{hint}</p>}

      <Dialog.Root
        open={libraryOpen}
        onOpenChange={(d) => setLibraryOpen(d.open)}
      >
        <Portal>
          <Dialog.Backdrop
            className={css({
              position: "fixed",
              inset: "0",
              bg: "rgba(15,15,20,.5)",
              zIndex: "100",
            })}
          />
          <Dialog.Positioner
            className={css({
              position: "fixed",
              inset: "0",
              zIndex: "101",
              display: "grid",
              placeItems: "center",
              p: "4",
            })}
          >
            <Dialog.Content
              className={css({
                bg: "white",
                rounded: "2xl",
                w: "full",
                maxW: "3xl",
                maxH: "85vh",
                display: "flex",
                flexDir: "column",
                overflow: "hidden",
                fontFamily: "'Geist', system-ui, sans-serif",
                boxShadow: "2xl",
              })}
            >
              <div
                className={css({
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  p: "5",
                  borderBottomWidth: "1px",
                  borderColor: "gray.100",
                })}
              >
                <div>
                  <Dialog.Title
                    className={css({ fontWeight: "700", fontSize: "lg" })}
                  >
                    Free photos
                  </Dialog.Title>
                  <Dialog.Description
                    className={css({ fontSize: "13px", color: "gray.500" })}
                  >
                    From Unsplash, free to use. Replace them with your own
                    photos when you can.
                  </Dialog.Description>
                </div>
                <Dialog.CloseTrigger className={iconBtn} aria-label="Close">
                  <IconClose />
                </Dialog.CloseTrigger>
              </div>
              <ul
                className={css({
                  display: "grid",
                  gridTemplateColumns: {
                    base: "repeat(2, 1fr)",
                    sm: "repeat(4, 1fr)",
                  },
                  gap: "2",
                  p: "4",
                  overflowY: "auto",
                })}
              >
                {library.map((p) => (
                  <li key={p.name}>
                    <button
                      type="button"
                      onClick={() => {
                        onChange(p.src);
                        setLibraryOpen(false);
                      }}
                      className={css({
                        display: "block",
                        w: "full",
                        aspectRatio: "1",
                        rounded: "lg",
                        overflow: "hidden",
                        cursor: "pointer",
                        _hover: {
                          outline: "3px solid token(colors.sahl.brand)",
                        },
                      })}
                    >
                      <img
                        src={resized(p.src, 300, 300)}
                        alt={p.name}
                        loading="lazy"
                        className={css({
                          w: "full",
                          h: "full",
                          objectFit: "cover",
                        })}
                      />
                    </button>
                  </li>
                ))}
              </ul>
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>
    </div>
  );
}

/** Editable list of small records (highlights, offers, quotes...). */
export function ListEditor<T>({
  label,
  items,
  onChange,
  max,
  makeNew,
  itemLabel,
  render,
}: {
  label: string;
  items: T[];
  onChange: (items: T[]) => void;
  max?: number;
  makeNew: () => T;
  itemLabel: (item: T, i: number) => string;
  render: (item: T, update: (patch: Partial<T>) => void) => ReactNode;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  return (
    <div>
      <p className={fieldLabel}>
        <span>{label}</span>
        {max && (
          <span
            className={css({
              fontSize: "11px",
              color: "gray.400",
              fontWeight: "500",
            })}
          >
            {items.length}/{max}
          </span>
        )}
      </p>
      <ul className={css({ display: "flex", flexDir: "column", gap: "2" })}>
        {items.map((item, i) => (
          <li
            key={i}
            className={css({
              rounded: "xl",
              boxShadow: "inset 0 0 0 1px token(colors.gray.200)",
              bg: "white",
            })}
          >
            <div
              className={css({
                display: "flex",
                alignItems: "center",
                gap: "1",
                pl: "3",
                pr: "1",
                h: "11",
              })}
            >
              <button
                type="button"
                aria-expanded={openIndex === i}
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                className={css({
                  flex: "1",
                  textAlign: "left",
                  fontSize: "13px",
                  fontWeight: "600",
                  color: "gray.800",
                  truncate: true,
                  cursor: "pointer",
                  h: "full",
                })}
              >
                {itemLabel(item, i)}
              </button>
              <button
                type="button"
                aria-label="Remove"
                className={iconBtn}
                onClick={() => onChange(items.filter((_, j) => j !== i))}
              >
                <IconTrash size={15} />
              </button>
            </div>
            {openIndex === i && (
              <div
                className={css({
                  display: "flex",
                  flexDir: "column",
                  gap: "4",
                  p: "3",
                  pt: "1",
                })}
              >
                {render(item, (patch) =>
                  onChange(
                    items.map((it, j) => (j === i ? { ...it, ...patch } : it)),
                  ),
                )}
              </div>
            )}
          </li>
        ))}
      </ul>
      {(!max || items.length < max) && (
        <button
          type="button"
          className={cx(
            smallButton,
            css({ mt: "2", w: "full", h: "9", borderStyle: "dashed" }),
          )}
          onClick={() => {
            onChange([...items, makeNew()]);
            setOpenIndex(items.length);
          }}
        >
          <IconPlus size={15} /> Add
        </button>
      )}
    </div>
  );
}
