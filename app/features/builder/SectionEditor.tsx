import { css } from "styled-system/css";
import type { Section, SectionOf } from "~/lib/site/schema";
import {
  ImageField,
  LayoutPicker,
  ListEditor,
  Segmented,
  SelectField,
  TextField,
} from "./fields";
import {
  aboutSketches,
  heroSketches,
  menuSketches,
  offerSketches,
} from "./sections";
import { group, hint, sectionTitle } from "./styles";

type Props<T extends Section["type"]> = {
  section: SectionOf<T>;
  update: (patch: Partial<SectionOf<T>>) => void;
};

/** The form for one section. Field limits match the site schema. */
export function SectionEditor({
  section,
  update,
}: {
  section: Section;
  update: (patch: Partial<Section>) => void;
}) {
  switch (section.type) {
    case "hero":
      return <HeroEditor section={section} update={update} />;
    case "highlights":
      return <HighlightsEditor section={section} update={update} />;
    case "marquee":
      return <MarqueeEditor section={section} update={update} />;
    case "offers":
      return <OffersEditor section={section} update={update} />;
    case "menu":
      return <MenuEditor section={section} update={update} />;
    case "about":
      return <AboutEditor section={section} update={update} />;
    case "gallery":
      return <GalleryEditor section={section} update={update} />;
    case "testimonials":
      return <TestimonialsEditor section={section} update={update} />;
    case "cta":
      return <CtaEditor section={section} update={update} />;
    case "contact":
      return <ContactEditor section={section} update={update} />;
  }
}

function Group({
  title,
  children,
}: {
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={group}>
      {title && <p className={sectionTitle}>{title}</p>}
      {children}
    </div>
  );
}

function HeroEditor({ section: s, update }: Props<"hero">) {
  return (
    <>
      <Group title="Layout">
        <LayoutPicker
          label="Hero layout"
          value={s.variant}
          onChange={(variant) => update({ variant })}
          options={[
            {
              value: "image",
              label: "Full-screen photo",
              sketch: heroSketches.image,
            },
            {
              value: "split",
              label: "Text and photo",
              sketch: heroSketches.split,
            },
            {
              value: "product",
              label: "Brand colour",
              sketch: heroSketches.product,
            },
            {
              value: "typographic",
              label: "Big type",
              sketch: heroSketches.typographic,
            },
            {
              value: "showcase",
              label: "Showcase",
              sketch: heroSketches.showcase,
            },
            {
              value: "stage",
              label: "Drinks on stage",
              sketch: heroSketches.stage,
            },
            {
              value: "editorial",
              label: "Editorial",
              sketch: heroSketches.editorial,
            },
            { value: "folio", label: "Split screen", sketch: heroSketches.folio },
            { value: "cloche", label: "Cloche reveal", sketch: heroSketches.cloche },
            { value: "dash", label: "Order card", sketch: heroSketches.dash },
            { value: "ink", label: "Brush ring", sketch: heroSketches.ink },
            { value: "smoke", label: "Smoke and fire", sketch: heroSketches.smoke },
          ]}
        />
      </Group>
      <Group title="Text">
        <TextField
          label="Small text above"
          value={s.eyebrow}
          max={60}
          onChange={(eyebrow) => update({ eyebrow })}
          placeholder="e.g. Est. 1998"
        />
        <TextField
          label="Headline"
          value={s.heading}
          max={80}
          multiline
          rows={2}
          onChange={(heading) => update({ heading })}
        />
        <TextField
          label="Supporting text"
          value={s.subheading}
          max={200}
          multiline
          onChange={(subheading) => update({ subheading })}
        />
        <div
          className={css({
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "3",
          })}
        >
          <TextField
            label="Main button"
            value={s.ctaLabel}
            max={24}
            onChange={(ctaLabel) => update({ ctaLabel })}
          />
          <TextField
            label="Second button"
            value={s.secondaryCtaLabel}
            max={24}
            onChange={(secondaryCtaLabel) => update({ secondaryCtaLabel })}
            placeholder="Optional"
          />
        </div>
        {s.variant !== "image" && s.variant !== "showcase" && (
          <TextField
            label={
              s.variant === "typographic"
                ? "Rotating badge text"
                : s.variant === "stage"
                  ? "Text around the stage"
                  : s.variant === "editorial"
                    ? "Side line"
                    : "Badge"
            }
            value={s.badgeText}
            max={40}
            onChange={(badgeText) => update({ badgeText })}
            hint={
              s.variant === "typographic"
                ? "Shown around the spinning circle. Leave empty to hide it."
                : s.variant === "stage"
                  ? "Turns slowly around the drinks. Leave empty to use your name and tagline."
                  : s.variant === "editorial"
                    ? "Runs down the side of the photo, after your name. Leave empty to use your tagline."
                    : "A small label on the photo. Leave empty to hide it."
            }
          />
        )}
      </Group>
      <Group title="Photo">
        <ImageField
          label="Hero photo"
          value={s.image}
          onChange={(image) => update({ image })}
          hint={
            s.variant === "product"
              ? "A square photo of one product works best, it is shown in a circle."
              : s.variant === "stage"
                ? "The stage shows up to five drinks from your menu, with name, price and Add. This photo is used only if the menu has no photos."
                : undefined
          }
        />
        {s.variant === "editorial" && (
          <>
            <ImageField
              label="Small photo"
              compact
              value={s.slides?.[0] ?? ""}
              onChange={(src) => update({ slides: src ? [src] : [] })}
              hint="A square photo over the corner of the arch. Leave empty to hide it."
            />
            <p className={hint}>
              Today's hours, your phone and address show in a ruled line
              underneath, from Contact.
            </p>
          </>
        )}
        {s.variant === "showcase" && (
          <>
            <ListEditor
              label="More photos"
              max={4}
              items={(s.slides ?? []).map((src) => ({ src }))}
              onChange={(items) => update({ slides: items.map((i) => i.src) })}
              makeNew={() => ({ src: "" })}
              itemLabel={(_, n) => `Photo ${n + 2}`}
              render={(item, set) => (
                <ImageField
                  label="Photo"
                  value={item.src}
                  onChange={(src) => set({ src })}
                />
              )}
            />
            <p className={hint}>
              The photos fade from one to the next. Today's hours, your phone
              and address show along the bottom, from Contact.
            </p>
          </>
        )}
      </Group>
    </>
  );
}

function HighlightsEditor({ section: s, update }: Props<"highlights">) {
  return (
    <>
      <Group title="Layout">
        <SelectField
          label="Style"
          value={s.variant ?? "row"}
          onChange={(variant) => update({ variant })}
          options={[
            ["row", "Between thin lines"],
            ["band", "Big numbers over a photo"],
            ["steps", "Steps story on scroll"],
            ["stickers", "Round tilted stickers"],
            ["tiles", "Ruled tiles"],
            ["pills", "Soft pills"],
            ["folio", "Numbered ruled grid"],
            ["seals", "Scalloped seals, piped line"],
            ["dash", "Numbered how-it-works cards"],
            ["ink", "Red seals between rules"],
            ["smoke", "Big facts on a colour band"],
          ]}
        />
        {s.variant === "band" && (
          <ImageField
            label="Background photo"
            value={s.image ?? ""}
            onChange={(image) => update({ image })}
            hint="Numbers like 25+ count up when guests scroll to them."
          />
        )}
        {s.variant === "steps" && (
          <p className={hint}>
            Each fact becomes a step. The section holds still while guests
            scroll through the steps and a cup fills up. Three steps work best.
          </p>
        )}
      </Group>
      <Group>
        <ListEditor
          label="Facts"
          max={4}
          items={s.items}
          onChange={(items) => update({ items })}
          makeNew={() => ({ title: "New", text: "Describe it" })}
          itemLabel={(i) => i.title || "Untitled"}
          render={(item, set) => (
            <>
              <TextField
                label="Big text"
                value={item.title}
                max={24}
                onChange={(title) => set({ title })}
                placeholder="30 min"
              />
              <TextField
                label="Small text"
                value={item.text}
                max={80}
                onChange={(text) => set({ text })}
                placeholder="Average delivery time"
              />
            </>
          )}
        />
      </Group>
    </>
  );
}

function MarqueeEditor({ section: s, update }: Props<"marquee">) {
  return (
    <Group>
      <Segmented
        label="Style"
        value={s.variant ?? "band"}
        onChange={(variant) => update({ variant })}
        options={[
          { value: "band", label: "One band" },
          { value: "cross", label: "Crossing bands" },
        ]}
      />
      <ListEditor
        label="Words"
        max={8}
        items={s.items.map((text) => ({ text }))}
        onChange={(items) => update({ items: items.map((i) => i.text) })}
        makeNew={() => ({ text: "New word" })}
        itemLabel={(i) => i.text || "Empty"}
        render={(item, set) => (
          <TextField
            label="Text"
            value={item.text}
            max={30}
            onChange={(text) => set({ text })}
          />
        )}
      />
      <p className={hint}>
        Keep words short. They scroll past slowly in a loop.
      </p>
    </Group>
  );
}

function OffersEditor({ section: s, update }: Props<"offers">) {
  return (
    <>
      <Group title="Layout">
        <LayoutPicker
          label="Offers layout"
          value={s.variant}
          onChange={(variant) => update({ variant })}
          options={[
            {
              value: "cards",
              label: "Photo cards",
              sketch: offerSketches.cards,
            },
            {
              value: "banner",
              label: "One big banner",
              sketch: offerSketches.banner,
            },
            { value: "coupon", label: "Coupons", sketch: offerSketches.coupon },
            { value: "sticker", label: "Stickers", sketch: offerSketches.sticker },
            { value: "rows", label: "Photo rows", sketch: offerSketches.rows },
            { value: "folio", label: "Numbered list", sketch: offerSketches.folio },
            { value: "tags", label: "Gift tags", sketch: offerSketches.tags },
            { value: "dash", label: "Deal cards", sketch: offerSketches.dash },
            { value: "ink", label: "Paper slips", sketch: offerSketches.ink },
            { value: "smoke", label: "Butcher paper", sketch: offerSketches.smoke },
          ]}
        />
        {s.variant === "banner" && s.items.length > 1 && (
          <p className={hint}>The banner shows the first offer only.</p>
        )}
      </Group>
      <Group title="Content">
        <TextField
          label="Heading"
          value={s.heading}
          max={60}
          onChange={(heading) => update({ heading })}
        />
        <ListEditor
          label="Offers"
          max={4}
          items={s.items}
          onChange={(items) => update({ items })}
          makeNew={() => ({
            title: "New offer",
            description: "",
            code: "",
            image: "",
          })}
          itemLabel={(i) => i.title || "Untitled offer"}
          render={(item, set) => (
            <>
              <TextField
                label="Title"
                value={item.title}
                max={50}
                onChange={(title) => set({ title })}
              />
              <TextField
                label="Description"
                value={item.description}
                max={140}
                multiline
                rows={2}
                onChange={(description) => set({ description })}
              />
              <TextField
                label="Promo code"
                value={item.code}
                max={16}
                onChange={(code) => set({ code: code.toUpperCase() })}
                placeholder="Optional"
              />
              <ImageField
                label="Photo"
                value={item.image}
                onChange={(image) => set({ image })}
              />
            </>
          )}
        />
      </Group>
    </>
  );
}

function MenuEditor({ section: s, update }: Props<"menu">) {
  return (
    <>
      <Group title="Style">
        <LayoutPicker
          label="Menu style"
          value={s.variant}
          onChange={(variant) => update({ variant })}
          options={[
            { value: "grid", label: "Photo cards", sketch: menuSketches.grid },
            { value: "list", label: "Elegant list", sketch: menuSketches.list },
            {
              value: "tiles",
              label: "Photo tiles",
              sketch: menuSketches.tiles,
            },
            { value: "cups", label: "Cups", sketch: menuSketches.cups },
            { value: "course", label: "Printed menu", sketch: menuSketches.course },
            { value: "rows", label: "Rounded rows", sketch: menuSketches.rows },
            { value: "folio", label: "Numbered categories", sketch: menuSketches.folio },
            { value: "vitrine", label: "Vitrine", sketch: menuSketches.vitrine },
            { value: "dash", label: "Round categories", sketch: menuSketches.dash },
            { value: "ink", label: "Bento box", sketch: menuSketches.ink },
            { value: "smoke", label: "Chalkboard", sketch: menuSketches.smoke },
          ]}
        />
        <p className={hint}>The same style is used on the full menu page.</p>
      </Group>
      <Group title="Text">
        <TextField
          label="Small text above"
          value={s.eyebrow}
          max={40}
          onChange={(eyebrow) => update({ eyebrow })}
        />
        <TextField
          label="Heading"
          value={s.heading}
          max={60}
          onChange={(heading) => update({ heading })}
        />
      </Group>
      <Group title="Dishes">
        <p
          className={css({
            fontSize: "13px",
            color: "gray.600",
            lineHeight: "1.55",
          })}
        >
          Dishes, prices, photos and add-ons come straight from your Sahl menu,
          so you never edit them here. Change them in punching and the website
          updates on its own.
        </p>
      </Group>
    </>
  );
}

function AboutEditor({ section: s, update }: Props<"about">) {
  return (
    <>
      <Group title="Layout">
        <LayoutPicker
          label="About layout"
          value={s.variant}
          onChange={(variant) => update({ variant })}
          options={[
            {
              value: "split",
              label: "Photo and text",
              sketch: aboutSketches.split,
            },
            {
              value: "statement",
              label: "Big statement",
              sketch: aboutSketches.statement,
            },
            {
              value: "collage",
              label: "Photo collage",
              sketch: aboutSketches.collage,
            },
            {
              value: "reveal",
              label: "Lights up on scroll",
              sketch: aboutSketches.reveal,
            },
            {
              value: "chapter",
              label: "Chapter",
              sketch: aboutSketches.chapter,
            },
            {
              value: "overlap",
              label: "Card over photo",
              sketch: aboutSketches.overlap,
            },
            { value: "folio", label: "Numbered story", sketch: aboutSketches.folio },
            { value: "atelier", label: "Atelier", sketch: aboutSketches.atelier },
            { value: "dash", label: "Rounded photo", sketch: aboutSketches.dash },
            { value: "ink", label: "Hanging scroll", sketch: aboutSketches.ink },
            { value: "smoke", label: "Taped photos", sketch: aboutSketches.smoke },
          ]}
        />
      </Group>
      <Group title="Text">
        <TextField
          label="Small text above"
          value={s.eyebrow}
          max={40}
          onChange={(eyebrow) => update({ eyebrow })}
        />
        <TextField
          label="Heading"
          value={s.heading}
          max={80}
          multiline
          rows={2}
          onChange={(heading) => update({ heading })}
        />
        <TextField
          label="Story"
          value={s.body}
          max={800}
          multiline
          rows={6}
          onChange={(body) => update({ body })}
        />
      </Group>
      <Group title="Photo">
        <ImageField
          label="Photo"
          value={s.image}
          onChange={(image) => update({ image })}
          hint={
            s.variant === "statement"
              ? "Shown small, inside the headline."
              : undefined
          }
        />
        {(s.variant === "collage" || s.variant === "chapter" || s.variant === "overlap") && (
          <ImageField
            label="Second photo"
            compact
            value={s.image2 ?? ""}
            onChange={(image2) => update({ image2 })}
            hint="Shown smaller, over the corner of the first."
          />
        )}
      </Group>
      {(s.variant === "collage" || s.variant === "chapter" || s.variant === "overlap") && (
        <Group title="Details">
          <TextField
            label="Badge"
            value={s.badge ?? ""}
            max={24}
            onChange={(badge) => update({ badge })}
            placeholder="Since 1998"
            hint="A round badge on the photos. Leave empty to hide it."
          />
          <TextField
            label="Signature"
            value={s.signature ?? ""}
            max={40}
            onChange={(signature) => update({ signature })}
            placeholder="Chef Marco"
            hint="Written in the handwritten font, beside the button."
          />
        </Group>
      )}
    </>
  );
}

function GalleryEditor({ section: s, update }: Props<"gallery">) {
  return (
    <Group>
      <SelectField
        label="Layout"
        value={s.variant ?? "mosaic"}
        onChange={(variant) => update({ variant })}
        options={[
          ["mosaic", "Mosaic, first photo large"],
          ["filmstrip", "Filmstrip with captions"],
          ["scatter", "Tilted instant photos"],
          ["squares", "Even squares"],
          ["masonry", "Soft masonry"],
          ["marquee", "Two gliding rows"],
          ["folio", "Contact sheet"],
          ["cameo", "Oval cameo frames"],
          ["dash", "Rounded squares"],
          ["ink", "Tatami grid"],
          ["smoke", "Film strip"],
        ]}
      />
      <TextField
        label="Heading"
        value={s.heading}
        max={60}
        onChange={(heading) => update({ heading })}
      />
      <ListEditor
        label="Photos"
        max={8}
        items={s.images}
        onChange={(images) => update({ images })}
        makeNew={() => ({ src: "", alt: "" })}
        itemLabel={(i, n) => i.alt || `Photo ${n + 1}`}
        render={(item, set) => (
          <>
            <ImageField
              label="Photo"
              value={item.src}
              onChange={(src) => set({ src })}
            />
            <TextField
              label="Description"
              value={item.alt}
              max={80}
              onChange={(alt) => set({ alt })}
              hint="Read out by screen readers and used by Google."
            />
          </>
        )}
      />
      <p className={hint}>
        {s.variant === "filmstrip"
          ? "Tall photos in a row that scrolls sideways, each captioned with its description."
          : "The first photo is shown large."}
      </p>
    </Group>
  );
}

function TestimonialsEditor({ section: s, update }: Props<"testimonials">) {
  return (
    <>
      <Group title="Layout">
        <SelectField
          label="Style"
          value={s.variant ?? "cards"}
          onChange={(variant) => update({ variant })}
          options={[
            ["cards", "Quote cards"],
            ["spotlight", "One at a time over a photo"],
            ["press", "One large quote"],
            ["bubbles", "Speech bubbles"],
            ["tickets", "Order tickets"],
            ["avatars", "Soft cards with initials"],
            ["folio", "One large quote, numbered"],
            ["notes", "Deck of thank-you cards"],
            ["dash", "Cards with stars, swipeable"],
            ["ink", "One quote in brackets"],
            ["smoke", "Pinned order slips"],
          ]}
        />
        {s.variant === "spotlight" && (
          <ImageField
            label="Background photo"
            value={s.image ?? ""}
            onChange={(image) => update({ image })}
          />
        )}
      </Group>
      <Group>
        <TextField
          label="Heading"
          value={s.heading}
          max={60}
          onChange={(heading) => update({ heading })}
        />
        <ListEditor
          label="Reviews"
          max={6}
          items={s.items}
          onChange={(items) => update({ items })}
          makeNew={() => ({ quote: "", author: "" })}
          itemLabel={(i, n) => i.author || `Review ${n + 1}`}
          render={(item, set) => (
            <>
              <TextField
                label="Quote"
                value={item.quote}
                max={240}
                multiline
                onChange={(quote) => set({ quote })}
              />
              <TextField
                label="Name"
                value={item.author}
                max={40}
                onChange={(author) => set({ author })}
              />
            </>
          )}
        />
      </Group>
    </>
  );
}

function CtaEditor({ section: s, update }: Props<"cta">) {
  return (
    <>
      <Group title="Layout">
        <SelectField
          label="Style"
          value={s.variant ?? "banner"}
          onChange={(variant) => update({ variant })}
          options={[
            ["banner", "Photo band with a button"],
            ["split", "Half photo, half colour"],
            ["blob", "Colour blob with a button"],
            ["booking", "Booking form over a photo"],
            ["invitation", "Booking form, framed card"],
            ["panel", "Booking form, soft panel"],
            ["folio", "Booking form, ruled"],
            ["preorder", "Request form in a ribboned box"],
            ["dash", "Brand panel, booking card"],
            ["ink", "Ink band, booking on paper"],
            ["smoke", "Neon sign, booking ticket"],
          ]}
        />
        {(s.variant === "booking" || s.variant === "invitation" || s.variant === "panel" || s.variant === "folio" || s.variant === "preorder" || s.variant === "dash" || s.variant === "ink" || s.variant === "smoke") && (
          <p className={hint}>
            Shows your opening hours and the table booking form. It needs a
            phone, WhatsApp or email in Contact.
          </p>
        )}
      </Group>
      <Group title="Text">
        <TextField
          label="Heading"
          value={s.heading}
          max={80}
          multiline
          rows={2}
          onChange={(heading) => update({ heading })}
        />
        <TextField
          label="Text"
          value={s.text}
          max={200}
          multiline
          onChange={(text) => update({ text })}
        />
        {s.variant !== "booking" && (
          <TextField
            label="Button"
            value={s.ctaLabel}
            max={24}
            onChange={(ctaLabel) => update({ ctaLabel })}
          />
        )}
      </Group>
      {s.variant !== "invitation" && (
        <Group title="Photo">
          <ImageField
            label="Background photo"
            value={s.image}
            onChange={(image) => update({ image })}
          />
        </Group>
      )}
    </>
  );
}

function ContactEditor({ section: s, update }: Props<"contact">) {
  return (
    <>
      <Group title="Details">
        <SelectField
          label="Layout"
          value={s.variant ?? "split"}
          onChange={(variant) => update({ variant })}
          options={[
            ["split", "Two columns"],
            ["columns", "Three ruled columns"],
            ["poster", "Colour poster"],
            ["ticket", "Receipt and map"],
            ["mapcard", "Card over a wide map"],
            ["chips", "Colourful cards"],
            ["folio", "Numbered rows and map"],
            ["box", "Cake box and scalloped map"],
            ["dash", "Three cards and a map"],
            ["ink", "Ruled table and sealed map"],
            ["smoke", "Big address, chalk hours"],
          ]}
        />
        <TextField
          label="Heading"
          value={s.heading}
          max={60}
          onChange={(heading) => update({ heading })}
        />
        <TextField
          label="Address"
          value={s.address}
          max={200}
          multiline
          rows={3}
          onChange={(address) => update({ address })}
        />
        <TextField
          label="Phone"
          value={s.phone}
          max={20}
          onChange={(phone) => update({ phone })}
          placeholder="+971 4 000 0000"
        />
        <TextField
          label="WhatsApp"
          value={s.whatsapp}
          max={20}
          onChange={(whatsapp) => update({ whatsapp })}
          placeholder="Optional"
        />
        <TextField
          label="Email"
          value={s.email}
          max={80}
          onChange={(email) => update({ email })}
          placeholder="Optional"
        />
        <Segmented
          label="Map"
          value={s.showMap === false ? "off" : "on"}
          onChange={(v) => update({ showMap: v === "on" })}
          options={[
            { value: "on", label: "Show map" },
            { value: "off", label: "Hide map" },
          ]}
        />
      </Group>
      <Group title="Opening hours">
        <ListEditor
          label="Hours"
          max={7}
          items={s.hours}
          onChange={(hours) => update({ hours })}
          makeNew={() => ({ days: "", time: "" })}
          itemLabel={(h) => (h.days ? `${h.days} · ${h.time}` : "New row")}
          render={(item, set) => (
            <div
              className={css({
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "3",
              })}
            >
              <TextField
                label="Days"
                value={item.days}
                max={30}
                onChange={(days) => set({ days })}
                placeholder="Mon to Fri"
              />
              <TextField
                label="Time"
                value={item.time}
                max={30}
                onChange={(time) => set({ time })}
                placeholder="09:00 to 22:00"
              />
            </div>
          )}
        />
      </Group>
    </>
  );
}
