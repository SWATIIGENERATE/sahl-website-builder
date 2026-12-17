import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { css, cx } from "styled-system/css";
import { IconCheck, IconChevronLeft, IconClose, IconExternal } from "~/features/builder/icons";
import { fieldLabel, hint, iconBtn, primaryButton, smallButton, textInput } from "~/features/builder/styles";
import { dnsRecords, domainProblem, normalizeDomain, siteAddress, SITES_DOMAIN, subdomainProblem, suggestSubdomain } from "~/lib/publish/address";
import type { AccountStore, DomainCheck, PublishRecord, PublishResult, SubdomainCheck } from "~/lib/publish/types";
import type { OrderType, PaymentType } from "~/lib/sahl/types";
import { orderingOn } from "~/lib/site/pages";
import { siteSchema, type SiteConfig } from "~/lib/site/schema";

/**
 * Publish steps: connect the Sahl menu, choose how checkout works, choose the
 * web address, review and publish. Every answer is saved in the draft (so it
 * is part of undo and Save), and the server checks everything again on publish.
 */
type StepId = "menu" | "checkout" | "address" | "review";

const stepInfo: Record<StepId, { title: string; about: string }> = {
  menu: { title: "Menu", about: "Order online or browse only" },
  checkout: { title: "Checkout", about: "Order types and payment" },
  address: { title: "Web address", about: "Free address or your domain" },
  review: { title: "Review & publish", about: "Check and go live" },
};

const orderTypeInfo: Record<OrderType, { label: string; about: string }> = {
  DELIVERY: { label: "Delivery", about: "Guests enter an address and you deliver" },
  PICKUP: { label: "Pickup", about: "Guests collect from the restaurant" },
  DINE_IN: { label: "Dine in", about: "Guests order ahead for their table" },
  DRIVE_THROUGH: { label: "Drive-through", about: "Guests collect without leaving the car" },
};
const allOrderTypes: OrderType[] = ["DELIVERY", "PICKUP", "DINE_IN", "DRIVE_THROUGH"];

const paymentInfo: Record<PaymentType, { label: string; about: string; off: string }> = {
  ONLINE: { label: "Pay online", about: "Card, Apple Pay or Google Pay at checkout. Paid through your Sahl payment gateway.", off: "Set up online payments in Sahl to offer this." },
  CASH: { label: "Cash", about: "Guests pay the rider, or at the counter when they collect.", off: "Turn on cash payments in Sahl to offer this." },
  CARD: { label: "Card on delivery", about: "Guests pay by card machine when the order arrives or at the counter.", off: "Turn on card payments in Sahl to offer this." },
};
const allPayments: PaymentType[] = ["ONLINE", "CASH", "CARD"];

async function api<T>(body: object): Promise<T> {
  const res = await fetch("/builder/publish", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!res.ok) throw new Error(await res.text());
  return (await res.json()) as T;
}

const font = "'Geist', system-ui, sans-serif";

export function PublishWizard({
  site,
  account,
  update,
  templateName,
  lastPublish,
  onPublished,
  onClose,
}: {
  site: SiteConfig;
  /** The Sahl store the builder is signed in to. */
  account: AccountStore;
  update: (patch: Partial<SiteConfig>) => void;
  templateName: string;
  lastPublish: PublishRecord | null;
  onPublished: (result: Extract<PublishResult, { ok: true }>, published: SiteConfig) => void;
  onClose: () => void;
}) {
  const ordering = orderingOn(site);
  const steps: StepId[] = ordering ? ["menu", "checkout", "address", "review"] : ["menu", "address", "review"];
  const [step, setStep] = useState<StepId>(lastPublish ? "review" : "menu");
  const shownStep = steps.includes(step) ? step : "menu";
  const index = steps.indexOf(shownStep);
  const [result, setResult] = useState<Extract<PublishResult, { ok: true }> | null>(null);

  const connected = account;

  const publish = site.publish ?? {};
  const setPublish = useCallback((patch: Partial<NonNullable<SiteConfig["publish"]>>) => update({ publish: { ...site.publish, ...patch } }), [site.publish, update]);
  const setOrdering = (patch: Partial<NonNullable<SiteConfig["ordering"]>>) => update({ ordering: { enabled: ordering, ...site.ordering, ...patch } });

  // Free address: suggested from the name the first time.
  const subdomain = publish.subdomain ?? suggestSubdomain(site.name);
  // Keep the suggestion in the draft, so what is published matches the draft.
  useEffect(() => {
    if (publish.subdomain === undefined) setPublish({ subdomain });
  }, [publish.subdomain, subdomain, setPublish]);
  const siteIdForChecks = lastPublish?.siteId ?? site.id;
  const [subCheck, setSubCheck] = useState<(SubdomainCheck & { for: string }) | null>(null);
  useEffect(() => {
    if (subdomainProblem(subdomain)) return;
    const t = setTimeout(() => {
      api<SubdomainCheck>({ intent: "subdomain", subdomain, siteId: siteIdForChecks })
        .then((r) => setSubCheck({ ...r, for: subdomain }))
        .catch(() => setSubCheck({ available: false, reason: "Couldn't check right now. Try again.", for: subdomain }));
    }, 350);
    return () => clearTimeout(t);
  }, [subdomain, siteIdForChecks]);
  const subProblem = subdomainProblem(subdomain) ?? (subCheck?.for === subdomain && !subCheck.available ? subCheck.reason ?? "Not available" : null);
  const subOk = !subdomainProblem(subdomain) && subCheck?.for === subdomain && subCheck.available;

  // Custom domain.
  const [useDomain, setUseDomain] = useState(!!publish.customDomain);
  const [domainInput, setDomainInput] = useState(publish.customDomain ?? "");
  const domain = normalizeDomain(domainInput);
  const domainError = domainInput ? domainProblem(domain) : null;
  const [domainCheck, setDomainCheck] = useState<DomainCheck | null>(null);
  const [checkingDomain, setCheckingDomain] = useState(false);
  useEffect(() => {
    // Save a valid domain in the draft; clear it when the restaurant chooses "Not now".
    const next = useDomain && !domainProblem(domain) ? domain : "";
    if ((publish.customDomain ?? "") !== next) setPublish({ customDomain: next });
  }, [useDomain, domain, publish.customDomain, setPublish]);
  async function checkDns() {
    setCheckingDomain(true);
    try {
      setDomainCheck(await api<DomainCheck>({ intent: "domain", domain }));
    } finally {
      setCheckingDomain(false);
    }
  }

  // What still blocks publishing.
  const validation = useMemo(() => siteSchema.safeParse(site), [site]);
  const issues: { text: string; step?: StepId }[] = [];
  if (subProblem) issues.push({ text: `Web address: ${subProblem}`, step: "address" });
  if (useDomain && (domainError || !domain)) issues.push({ text: domainError ?? "Enter your domain, or choose Not now.", step: "address" });
  if (!validation.success) issues.push({ text: validation.error.issues[0]?.message ?? "Fix the highlighted issue in the editor." });

  const canContinue = shownStep === "address" ? subOk && !(useDomain && (domainError || !domain)) : true;

  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);
  async function doPublish() {
    setPublishing(true);
    setPublishError(null);
    const config: SiteConfig = { ...site, id: lastPublish?.siteId ?? site.id, publish: { ...site.publish, subdomain } };
    try {
      const r = await api<PublishResult>({ intent: "publish", site: config });
      if (r.ok) {
        setResult(r);
        onPublished(r, config);
      } else setPublishError(r.error);
    } catch {
      setPublishError("Couldn't publish right now. Check your connection and try again.");
    } finally {
      setPublishing(false);
    }
  }

  // Close on Escape, and keep focus inside the dialog.
  const dialogRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    dialogRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  const bodyRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 });
  }, [shownStep, result]);

  const go = (s: StepId) => setStep(s);
  const titleId = useId();

  return (
    <div className={css({ position: "fixed", inset: "0", zIndex: 50, bg: "rgba(16,25,20,.45)", backdropFilter: "blur(3px)", display: "grid", placeItems: { md: "center" }, p: { md: "6" } })} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        style={{ fontFamily: font }}
        className={css({ position: "relative", bg: "white", color: "sahl.fg", w: "full", maxW: "960px", h: { base: "100dvh", md: "min(760px, 92dvh)" }, rounded: { md: "2xl" }, boxShadow: "0 30px 80px rgba(0,0,0,.25)", display: "grid", gridTemplateColumns: { base: "1fr", md: "250px 1fr" }, gridTemplateRows: { base: "auto 1fr auto", md: "1fr auto" }, overflow: "hidden", outline: "none" })}
      >
        {/* Steps */}
        <nav aria-label="Publish steps" className={css({ bg: "sahl.bg", borderRightWidth: { md: "1px" }, borderBottomWidth: { base: "1px", md: "0" }, borderColor: "sahl.line", p: { base: "3", md: "6" }, gridRow: { md: "1 / span 2" }, display: "flex", flexDir: { base: "row", md: "column" }, gap: { base: "2", md: "1" }, alignItems: { base: "center", md: "stretch" } })}>
          <p id={titleId} className={css({ fontSize: { base: "15px", md: "18px" }, fontWeight: "700", mb: { md: "5" }, flex: { base: "1", md: "none" }, minW: 0, truncate: true })}>
            {result ? "Published" : lastPublish ? "Publish changes" : "Publish your website"}
          </p>
          <ol className={css({ display: { base: "none", md: "flex" }, flexDir: "column", gap: "1" })}>
            {steps.map((s, i) => {
              const done = !!result || i < index;
              const current = !result && s === shownStep;
              return (
                <li key={s}>
                  <button
                    type="button"
                    disabled={!!result || (i > index && !(s === "review" && lastPublish))}
                    onClick={() => go(s)}
                    aria-current={current ? "step" : undefined}
                    className={cx(css({ w: "full", display: "flex", gap: "3", alignItems: "flex-start", textAlign: "left", p: "2.5", rounded: "xl", cursor: "pointer", _disabled: { cursor: "default" } }), current ? css({ bg: "white", boxShadow: "0 0 0 1px token(colors.sahl.line)" }) : css({ _hover: { _enabled: { bg: "sahl.sunken" } } }))}
                  >
                    <span className={cx(css({ flexShrink: 0, w: "6", h: "6", rounded: "full", display: "grid", placeItems: "center", fontSize: "12px", fontWeight: "700" }), done ? css({ bg: "sahl.brand", color: "white" }) : current ? css({ bg: "sahl.fg", color: "white" }) : css({ bg: "white", color: "gray.500", boxShadow: "inset 0 0 0 1px token(colors.sahl.lineStrong)" }))}>
                      {done ? <IconCheck size={14} /> : i + 1}
                    </span>
                    <span>
                      <span className={css({ display: "block", fontSize: "14px", fontWeight: "600" })}>{stepInfo[s].title}</span>
                      <span className={css({ display: "block", fontSize: "12px", color: "sahl.muted", mt: "0.5" })}>{stepInfo[s].about}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
          {!result && (
            <p className={css({ hideFrom: "md", fontSize: "12px", color: "sahl.muted", whiteSpace: "nowrap" })}>
              Step {index + 1} of {steps.length}
            </p>
          )}
          <div className={css({ mt: { md: "auto" }, display: { base: "none", md: "block" }, fontSize: "12px", color: "sahl.muted", lineHeight: "1.5" })}>
            <p>
              <strong className={css({ color: "sahl.fg" })}>{site.name || "Your site"}</strong> · {templateName}
            </p>
            {lastPublish && (
              <p className={css({ mt: "1" })}>
                Live: version {lastPublish.version}, {new Date(lastPublish.publishedAt).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}
              </p>
            )}
          </div>
          <button type="button" className={cx(iconBtn, css({ position: { md: "absolute" }, top: "4", right: "4", zIndex: 1, bg: "white" }))} onClick={onClose} aria-label="Close">
            <IconClose size={18} />
          </button>
        </nav>

        {/* Step content */}
        <div ref={bodyRef} className={css({ overflowY: "auto", overscrollBehavior: "contain", px: { base: "5", md: "10" }, pt: { base: "5", md: "10" }, pb: "8", minH: 0 })}>
          {result ? (
            <Done result={result} />
          ) : shownStep === "menu" ? (
            <>
              <StepHeading title="Your menu" text="Your website shows your live Sahl menu: dishes, prices, photos and options. When you change something in Sahl, the website updates by itself, so you never type your menu twice." />
              <div className={css({ display: "flex", alignItems: "center", gap: "4", p: "4", rounded: "xl", bg: "sahl.bg", boxShadow: "inset 0 0 0 1px token(colors.sahl.line)", mb: "8" })}>
                <span aria-hidden className={css({ display: "flex", flexShrink: 0 })}>
                  {account.photos.slice(0, 3).map((p, i) => (
                    <img key={p} src={p} alt="" loading="lazy" className={css({ w: "11", h: "11", rounded: "full", objectFit: "cover", ml: i ? "-3" : "0", boxShadow: "0 0 0 2px white", bg: "sahl.sunken" })} />
                  ))}
                </span>
                <span className={css({ minW: 0 })}>
                  <span className={css({ display: "block", fontSize: "15px", fontWeight: "600" })}>{account.name}</span>
                  <span className={css({ display: "block", fontSize: "13px", color: "sahl.muted", mt: "0.5" })}>
                    {account.categories} categories · {account.dishes} dishes · {account.currency} · from your Sahl account
                  </span>
                </span>
              </div>
              <Question title="What can guests do with your menu?">
                <div role="radiogroup" aria-label="Menu use" className={css({ display: "grid", gridTemplateColumns: { sm: "1fr 1fr" }, gap: "2" })}>
                  <ChoiceTile on={ordering} radio title="Order online" text="A cart, checkout and payment. Orders go straight into Sahl like any other order." onClick={() => setOrdering({ enabled: true })} />
                  <ChoiceTile on={!ordering} radio title="Browse only" text="Dishes and prices with a Call button. No orders on the website." onClick={() => setOrdering({ enabled: false })} />
                </div>
              </Question>
            </>
          ) : shownStep === "checkout" ? (
            <CheckoutStep site={site} store={connected} setOrdering={setOrdering} />
          ) : shownStep === "address" ? (
            <>
              <StepHeading title="Choose your web address" text="Every website gets a free address straight away. You can also use a domain you own, like www.myrestaurant.com." />
              <Question title="Free address">
                <label htmlFor="subdomain" className={fieldLabel}>
                  Web address
                </label>
                <div className={css({ display: "flex", alignItems: "stretch", maxW: "520px", bg: "white", rounded: "lg", boxShadow: "inset 0 0 0 1px token(colors.gray.300)", _focusWithin: { boxShadow: "inset 0 0 0 2px token(colors.sahl.brand), 0 0 0 4px token(colors.sahl.soft)" } })}>
                  <input
                    id="subdomain"
                    value={subdomain}
                    aria-invalid={!!subProblem}
                    aria-describedby="subdomain-status"
                    spellCheck={false}
                    autoCapitalize="none"
                    onChange={(e) => setPublish({ subdomain: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 40) })}
                    className={cx(textInput, css({ flex: "1", minW: 0, pr: "0.5", bg: "transparent!", boxShadow: "none!", _hover: { boxShadow: "none!" }, _focusVisible: { boxShadow: "none!" } }))}
                  />
                  <span className={css({ display: "flex", alignItems: "center", pr: "3", fontSize: "14px", color: "gray.500", whiteSpace: "nowrap" })}>.{SITES_DOMAIN}</span>
                </div>
                <p id="subdomain-status" role="status" className={cx(hint, css({ display: "flex", alignItems: "center", gap: "1.5" }), subProblem ? css({ color: "red.600!" }) : subOk ? css({ color: "sahl.ink!" }) : undefined)}>
                  {subProblem ? subProblem : subOk ? (<><IconCheck size={14} /> {siteAddress(subdomain)} is yours if you publish now.</>) : "Checking…"}
                </p>
              </Question>
              <Question title="Your own domain">
                <div role="radiogroup" aria-label="Own domain" className={css({ display: "grid", gridTemplateColumns: { sm: "1fr 1fr" }, gap: "2" })}>
                  <ChoiceTile on={!useDomain} radio title="Not now" text={`Use ${siteAddress(subdomain || "your-name")} only. You can add a domain any time.`} onClick={() => setUseDomain(false)} />
                  <ChoiceTile on={useDomain} radio title="Use my domain" text="Point a domain you own at this website. We set up HTTPS for you." onClick={() => setUseDomain(true)} />
                </div>
                {useDomain && (
                  <div className={css({ mt: "5", display: "grid", gap: "4" })}>
                    <div>
                      <label htmlFor="domain" className={fieldLabel}>
                        Domain
                      </label>
                      <input id="domain" value={domainInput} onChange={(e) => { setDomainInput(e.target.value); setDomainCheck(null); }} placeholder="www.myrestaurant.com" spellCheck={false} autoCapitalize="none" aria-invalid={!!domainError} className={textInput} />
                      <p className={cx(hint, domainError ? css({ color: "red.600!" }) : undefined)}>{domainError ?? "Don't have one yet? Buy it from any domain provider (GoDaddy, Namecheap, Cloudflare and others), then come back."}</p>
                    </div>
                    {domain && !domainError && (
                      <DnsSetup domain={domain} check={domainCheck?.domain === domain ? domainCheck : null} checking={checkingDomain} onCheck={checkDns} />
                    )}
                  </div>
                )}
              </Question>
            </>
          ) : (
            <Review
              site={site}
              templateName={templateName}
              store={connected}
              subdomain={subdomain}
              domain={useDomain && !domainError ? domain : ""}
              domainStatus={domainCheck?.domain === domain ? domainCheck.status : undefined}
              issues={issues}
              go={go}
              error={publishError}
            />
          )}
        </div>

        {/* Footer */}
        <div className={css({ display: "flex", alignItems: "center", gap: "2", px: { base: "4", md: "10" }, py: "3", borderTopWidth: "1px", borderColor: "sahl.line", bg: "white" })}>
          {result ? (
            <>
              <button type="button" className={smallButton} onClick={onClose}>
                Back to editing
              </button>
              <a href={result.path} target="_blank" rel="noreferrer" className={cx(primaryButton, css({ ml: "auto" }))}>
                Open your website <IconExternal size={15} />
              </a>
            </>
          ) : (
            <>
              {index > 0 ? (
                <button type="button" className={smallButton} onClick={() => go(steps[index - 1]!)}>
                  <IconChevronLeft size={15} /> Back
                </button>
              ) : (
                <button type="button" className={smallButton} onClick={onClose}>
                  Cancel
                </button>
              )}
              <span className={css({ ml: "auto" })} />
              {shownStep === "review" ? (
                <button type="button" className={primaryButton} disabled={issues.length > 0 || publishing} onClick={doPublish}>
                  {publishing ? "Publishing…" : lastPublish ? "Publish changes" : "Publish website"}
                </button>
              ) : (
                <button type="button" className={primaryButton} disabled={!canContinue} onClick={() => go(steps[index + 1]!)}>
                  Continue
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function CheckoutStep({ site, store, setOrdering }: { site: SiteConfig; store?: AccountStore; setOrdering: (p: Partial<NonNullable<SiteConfig["ordering"]>>) => void }) {
  const supportedTypes = store?.orderTypes ?? [];
  const supportedPay = store?.paymentTypes ?? [];
  const types = (site.ordering?.orderTypes ?? supportedTypes).filter((t) => supportedTypes.includes(t));
  const pays = (site.ordering?.payments ?? supportedPay).filter((p) => supportedPay.includes(p));
  const toggle = <T extends string>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const min = site.ordering?.minOrder ?? 0;
  return (
    <>
      <StepHeading title="How checkout works" text="Choose how guests get their order and how they pay. Prices, taxes, delivery fees and charges come from Sahl." />
      <Question title="How do guests get their order?">
        <div className={css({ display: "grid", gridTemplateColumns: { sm: "1fr 1fr" }, gap: "2" })}>
          {allOrderTypes.map((t) => {
            const supported = supportedTypes.includes(t);
            return (
              <ChoiceTile
                key={t}
                on={types.includes(t)}
                disabled={!supported}
                title={orderTypeInfo[t].label}
                text={supported ? orderTypeInfo[t].about : "Not set up for this store in Sahl."}
                onClick={() => setOrdering({ orderTypes: toggle(types, t) })}
              />
            );
          })}
        </div>
        {types.length === 0 && <Notice tone="error">Choose at least one.</Notice>}
      </Question>
      <Question title="How do guests pay?">
        <div className={css({ display: "grid", gap: "2" })}>
          {allPayments.map((p) => {
            const supported = supportedPay.includes(p);
            return (
              <ChoiceTile key={p} on={pays.includes(p)} disabled={!supported} title={paymentInfo[p].label} text={supported ? paymentInfo[p].about : paymentInfo[p].off} onClick={() => setOrdering({ payments: toggle(pays, p) })} />
            );
          })}
        </div>
        {pays.length === 0 && <Notice tone="error">Choose at least one.</Notice>}
        {store?.cashOrderLimit && pays.includes("CASH") ? (
          <p className={hint}>
            Cash is accepted up to {store.cashOrderLimit.toLocaleString()} {store.currency} per order, as set in Sahl.
          </p>
        ) : null}
      </Question>
      <Question title="Minimum order">
        <label htmlFor="min-order" className={fieldLabel}>
          <span>
            Smallest order you accept <span className={css({ fontWeight: "400", color: "gray.500" })}>(optional)</span>
          </span>
        </label>
        <div className={css({ display: "flex", alignItems: "center", gap: "2", maxW: "220px" })}>
          <input
            id="min-order"
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            value={min || ""}
            placeholder="No minimum"
            onChange={(e) => {
              const n = Number(e.target.value);
              setOrdering({ minOrder: Number.isFinite(n) && n > 0 ? Math.min(n, 1_000_000) : undefined });
            }}
            className={textInput}
          />
          <span className={css({ fontSize: "14px", color: "gray.500" })}>{store?.currency}</span>
        </div>
        <p className={hint}>Before taxes and delivery fees. Guests see how much more they need to add.</p>
      </Question>
    </>
  );
}

function DnsSetup({ domain, check, checking, onCheck }: { domain: string; check: DomainCheck | null; checking: boolean; onCheck: () => void }) {
  const records: DomainCheck["records"] = check?.records ?? dnsRecords(domain);
  return (
    <div className={css({ rounded: "xl", boxShadow: "0 0 0 1px token(colors.sahl.line)", overflow: "hidden" })}>
      <div className={css({ p: "4", bg: "sahl.bg" })}>
        <p className={css({ fontSize: "14px", fontWeight: "600" })}>Add {records.length === 1 ? "this record" : "these records"} where you bought {domain.replace(/^www\./, "")}</p>
        <p className={hint}>Open your domain provider's DNS settings, add each record exactly as shown, and save. Remove any other A or CNAME record with the same host.</p>
      </div>
      <div className={css({ overflowX: "auto" })}>
        <table className={css({ w: "full", fontSize: "13px", borderCollapse: "collapse", "& th, & td": { textAlign: "left", px: "4", py: "2.5", borderTopWidth: "1px", borderColor: "sahl.line", whiteSpace: "nowrap" }, "& th": { fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.06em", color: "gray.500", fontWeight: "600" } })}>
          <thead>
            <tr>
              <th>Type</th>
              <th>Host / Name</th>
              <th>Value / Points to</th>
              {check && <th>Status</th>}
            </tr>
          </thead>
          <tbody>
            {records.map((r) => (
              <tr key={r.name}>
                <td className={css({ fontWeight: "600" })}>{r.type}</td>
                <td>
                  <Copyable value={r.host} />
                </td>
                <td>
                  <Copyable value={r.value} />
                </td>
                {check && <td>{r.ok ? <span className={css({ color: "sahl.ink", fontWeight: "600" })}>Connected</span> : <span className={css({ color: "amber.700" })}>Not found yet</span>}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className={css({ display: "flex", alignItems: "center", gap: "3", flexWrap: "wrap", p: "4", borderTopWidth: "1px", borderColor: "sahl.line" })}>
        <button type="button" className={smallButton} onClick={onCheck} disabled={checking}>
          {checking ? "Checking…" : check ? "Check again" : "Check connection"}
        </button>
        <p role="status" className={css({ fontSize: "13px", color: check?.status === "connected" ? "sahl.ink" : "sahl.muted", flex: "1", minW: "200px" })}>
          {check?.status === "connected"
            ? "Your domain is connected. HTTPS is set up automatically."
            : check
              ? "Not connected yet. DNS changes usually show within an hour, but can take up to a day. You can publish now: the free address works straight away and your domain starts working by itself."
              : "You don't need to wait. Publish now, and your domain starts working once the records are in place."}
        </p>
      </div>
    </div>
  );
}

function Copyable({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      title="Copy"
      onClick={() => {
        void navigator.clipboard?.writeText(value);
        setCopied(true);
        setTimeout(() => setCopied(false), 1200);
      }}
      className={css({ fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: "13px", px: "2", py: "1", m: "-1", rounded: "md", cursor: "copy", _hover: { bg: "sahl.sunken" } })}
    >
      {value} <span className={css({ fontFamily: font, fontSize: "11px", color: copied ? "sahl.ink" : "gray.400", ml: "1" })}>{copied ? "Copied" : "Copy"}</span>
    </button>
  );
}

function Review({
  site,
  templateName,
  store,
  subdomain,
  domain,
  domainStatus,
  issues,
  go,
  error,
}: {
  site: SiteConfig;
  templateName: string;
  store?: AccountStore;
  subdomain: string;
  domain: string;
  domainStatus?: DomainCheck["status"];
  issues: { text: string; step?: StepId }[];
  go: (s: StepId) => void;
  error: string | null;
}) {
  const ordering = orderingOn(site);
  const types = (site.ordering?.orderTypes ?? store?.orderTypes ?? []).filter((t) => store?.orderTypes.includes(t));
  const pays = (site.ordering?.payments ?? store?.paymentTypes ?? []).filter((p) => store?.paymentTypes.includes(p));
  return (
    <>
      <StepHeading title="Review and publish" text="Check the details below. Publishing puts this version live; you can keep editing and publish changes whenever you like." />
      {issues.length > 0 && (
        <Notice tone="error">
          <p className={css({ fontWeight: "600", mb: "1" })}>Before you publish</p>
          <ul className={css({ listStyle: "disc", pl: "5" })}>
            {issues.map((i) => (
              <li key={i.text}>
                {i.text}{" "}
                {i.step && (
                  <button type="button" onClick={() => go(i.step!)} className={css({ textDecoration: "underline", cursor: "pointer" })}>
                    Fix
                  </button>
                )}
              </li>
            ))}
          </ul>
        </Notice>
      )}
      <dl className={css({ mt: "2", rounded: "xl", boxShadow: "0 0 0 1px token(colors.sahl.line)", "& > div": { display: "grid", gridTemplateColumns: { base: "1fr auto", sm: "160px 1fr auto" }, gap: { base: "1", sm: "4" }, alignItems: "baseline", px: "4", py: "3.5", borderTopWidth: "1px", borderColor: "sahl.line", _first: { borderTopWidth: "0" } }, "& dt": { fontSize: "13px", color: "sahl.muted", gridColumn: { base: "1", sm: "auto" }, gridRow: { base: "1", sm: "auto" } }, "& dd": { fontSize: "14px", fontWeight: "500", minW: 0, overflowWrap: "anywhere", gridColumn: { base: "1", sm: "auto" }, gridRow: { base: "2", sm: "auto" } } })}>
        <ReviewRow label="Website" value={`${site.name || "Untitled"} · ${templateName}`} />
        <ReviewRow label="Menu" value={store ? `${store.name}: ${store.categories} categories, ${store.dishes} dishes` : "Not connected"} bad={!store} />
        <ReviewRow label="Guests can" value={ordering ? "Order online" : "Browse the menu (no online orders)"} onEdit={() => go("menu")} />
        {ordering && (
          <>
            <ReviewRow label="Order types" value={types.map((t) => orderTypeInfo[t].label).join(", ") || "None"} bad={!types.length} onEdit={() => go("checkout")} />
            <ReviewRow label="Payment" value={pays.map((p) => paymentInfo[p].label).join(", ") || "None"} bad={!pays.length} onEdit={() => go("checkout")} />
            <ReviewRow label="Minimum order" value={site.ordering?.minOrder ? `${site.ordering.minOrder.toLocaleString()} ${store?.currency ?? ""}` : "No minimum"} onEdit={() => go("checkout")} />
          </>
        )}
        <ReviewRow label="Web address" value={siteAddress(subdomain)} onEdit={() => go("address")} />
        <ReviewRow
          label="Your domain"
          value={domain ? `${domain}${domainStatus === "connected" ? " (connected)" : " (works once DNS is set up)"}` : "Not now"}
          onEdit={() => go("address")}
        />
      </dl>
      <p className={cx(hint, css({ mt: "4" }))}>
        While the live Sahl connection is being finished, published websites run in test mode: guests can try ordering, but orders don't reach your kitchen yet.
      </p>
      {error && (
        <div className={css({ mt: "4" })}>
          <Notice tone="error">{error}</Notice>
        </div>
      )}
    </>
  );
}

function ReviewRow({ label, value, bad, onEdit }: { label: string; value: string; bad?: boolean; onEdit?: () => void }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd className={bad ? css({ color: "red.600" }) : undefined}>{value}</dd>
      {onEdit ? (
        <button type="button" onClick={onEdit} className={css({ fontSize: "13px", fontWeight: "600", color: "sahl.ink", cursor: "pointer", _hover: { textDecoration: "underline" }, gridRow: { base: "1 / span 2", sm: "auto" }, gridColumn: { base: "2", sm: "auto" }, alignSelf: { base: "center", sm: "auto" } })}>
          Change
        </button>
      ) : (
        <span />
      )}
    </div>
  );
}

function Done({ result }: { result: Extract<PublishResult, { ok: true }> }) {
  const domain = result.customDomain;
  return (
    <div className={css({ textAlign: "center", maxW: "520px", mx: "auto", pt: { md: "8" } })}>
      <span className={css({ display: "inline-grid", placeItems: "center", w: "16", h: "16", rounded: "full", bg: "sahl.soft", color: "sahl.ink" })}>
        <IconCheck size={32} />
      </span>
      <h2 className={css({ fontSize: "26px", fontWeight: "700", mt: "5", letterSpacing: "-0.02em" })}>Your website is live</h2>
      <p className={css({ color: "sahl.muted", mt: "2" })}>Version {result.version} is published. Changes you make from now on stay in your draft until you press Publish changes.</p>
      <a href={result.path} target="_blank" rel="noreferrer" className={css({ display: "inline-flex", alignItems: "center", gap: "2", mt: "6", px: "4", py: "3", rounded: "xl", bg: "sahl.bg", boxShadow: "0 0 0 1px token(colors.sahl.line)", fontWeight: "600", fontSize: "15px", _hover: { bg: "sahl.sunken" } })}>
        https://{result.address} <IconExternal size={15} />
      </a>
      {domain && (
        <p className={css({ mt: "4", fontSize: "14px", color: domain.status === "connected" ? "sahl.ink" : "sahl.muted" })}>
          {domain.status === "connected" ? `${domain.domain} is connected too.` : `${domain.domain} starts working once its DNS records are in place. Nothing else to do here.`}
        </p>
      )}
    </div>
  );
}

/* Small pieces */

const tile = css({
  w: "full",
  textAlign: "left",
  p: "4",
  rounded: "xl",
  bg: "white",
  boxShadow: "inset 0 0 0 1px token(colors.sahl.line)",
  cursor: "pointer",
  transition: "box-shadow .15s, background .15s",
  _hover: { _enabled: { boxShadow: "inset 0 0 0 1px token(colors.sahl.lineStrong)" } },
  _disabled: { cursor: "not-allowed", bg: "sahl.bg", opacity: 0.7 },
  _focusVisible: { outline: "2px solid token(colors.sahl.brand)", outlineOffset: "2px" },
});
const tileOn = css({ bg: "#f4fbf7", boxShadow: "inset 0 0 0 2px token(colors.sahl.brand)!" });

function ChoiceTile({ on, title, text, onClick, disabled, radio }: { on: boolean; title: string; text: string; onClick: () => void; disabled?: boolean; radio?: boolean }) {
  return (
    <button type="button" role={radio ? "radio" : "checkbox"} aria-checked={on} disabled={disabled} onClick={onClick} className={cx(tile, on && !disabled && tileOn, css({ display: "flex", gap: "3", alignItems: "flex-start" }))}>
      {radio ? <Radio on={on} /> : <Check on={on && !disabled} />}
      <span>
        <span className={css({ display: "block", fontSize: "14px", fontWeight: "600" })}>{title}</span>
        <span className={css({ display: "block", fontSize: "13px", color: "sahl.muted", mt: "0.5", lineHeight: "1.45" })}>{text}</span>
      </span>
    </button>
  );
}

function Radio({ on }: { on: boolean }) {
  return <span aria-hidden className={cx(css({ flexShrink: 0, mt: "0.5", w: "5", h: "5", rounded: "full", transition: "box-shadow .15s" }), on ? css({ boxShadow: "inset 0 0 0 6px token(colors.sahl.brand)" }) : css({ boxShadow: "inset 0 0 0 1.5px token(colors.sahl.lineStrong)" }))} />;
}

function Check({ on }: { on: boolean }) {
  return (
    <span aria-hidden className={cx(css({ flexShrink: 0, mt: "0.5", w: "5", h: "5", rounded: "md", display: "grid", placeItems: "center", color: "white" }), on ? css({ bg: "sahl.brand" }) : css({ boxShadow: "inset 0 0 0 1.5px token(colors.sahl.lineStrong)" }))}>
      {on && <IconCheck size={14} />}
    </span>
  );
}

function StepHeading({ title, text }: { title: string; text: string }) {
  return (
    <div className={css({ mb: "7", pr: { md: "8" } })}>
      <h2 className={css({ fontSize: { base: "21px", md: "24px" }, fontWeight: "700", letterSpacing: "-0.02em" })}>{title}</h2>
      <p className={css({ color: "sahl.muted", mt: "1.5", fontSize: "14px", lineHeight: "1.55", maxW: "560px" })}>{text}</p>
    </div>
  );
}

function Question({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={css({ mb: "8" })}>
      <h3 className={css({ fontSize: "15px", fontWeight: "600", mb: "3" })}>{title}</h3>
      {children}
    </section>
  );
}

function Notice({ tone, children }: { tone: "ok" | "error"; children: ReactNode }) {
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cx(css({ p: "3.5", rounded: "xl", fontSize: "13px", lineHeight: "1.5", mt: "3", mb: "6" }), tone === "ok" ? css({ bg: "sahl.soft", color: "sahl.ink" }) : css({ bg: "red.50", color: "red.800" }))}>
      {children}
    </div>
  );
}
