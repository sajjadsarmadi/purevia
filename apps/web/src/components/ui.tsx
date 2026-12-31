"use client";

import { useEffect, useId, useRef, useState, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type HTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";

const focusable = "a[href],button,textarea,input,select,[tabindex]:not([tabindex='-1'])";

function getFocusable(container: HTMLElement) {
  return [...container.querySelectorAll<HTMLElement>(focusable)].filter((element) => {
    const style = window.getComputedStyle(element);
    return !element.hasAttribute("disabled") && !element.hasAttribute("hidden") && element.getAttribute("aria-hidden") !== "true" && style.display !== "none" && style.visibility !== "hidden" && element.getClientRects().length > 0;
  });
}

export function Button({ variant = "primary", size = "md", loading = false, children, className = "", disabled, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" | "danger" | "outline"; size?: "sm" | "md" | "lg"; loading?: boolean }) {
  return <button className={`ui-button ui-button-${variant} ui-button-${size} ${className}`} disabled={disabled || loading} aria-busy={loading || undefined} {...props}>{loading && <span className="ui-spinner" aria-hidden="true" />}{children}</button>;
}

function helpId(id: string) { return `${id}-help`; }
function generatedId(prefix: string, value: string) { return `${prefix}-${value.replace(/[^a-zA-Z0-9_-]/g, "-")}`; }

export function Input({ label, hint, error, id, required, ...props }: InputHTMLAttributes<HTMLInputElement> & { label?: string; hint?: string; error?: string }) {
  const reactId = useId(); const fieldId = id ?? generatedId("field", reactId);
  return <label className="ui-field" htmlFor={fieldId}>{label && <span className="ui-field-label">{label}{required && <span aria-hidden="true"> *</span>}</span>}<input id={fieldId} className={error ? "ui-input is-error" : "ui-input"} aria-invalid={Boolean(error)} aria-required={required || undefined} aria-describedby={hint || error ? helpId(fieldId) : undefined} required={required} {...props} />{(hint || error) && <small id={helpId(fieldId)} className={error ? "ui-field-error" : "ui-field-hint"}>{error ?? hint}</small>}</label>;
}

export function Textarea({ label, hint, error, id, required, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; hint?: string; error?: string }) {
  const reactId = useId(); const fieldId = id ?? generatedId("textarea", reactId);
  return <label className="ui-field" htmlFor={fieldId}>{label && <span className="ui-field-label">{label}{required && <span aria-hidden="true"> *</span>}</span>}<textarea id={fieldId} className={error ? "ui-input is-error" : "ui-input"} aria-invalid={Boolean(error)} aria-required={required || undefined} aria-describedby={hint || error ? helpId(fieldId) : undefined} required={required} {...props} />{(hint || error) && <small id={helpId(fieldId)} className={error ? "ui-field-error" : "ui-field-hint"}>{error ?? hint}</small>}</label>;
}

export function Select({ label, children, id, required, ...props }: SelectHTMLAttributes<HTMLSelectElement> & { label?: string }) {
  const reactId = useId(); const fieldId = id ?? generatedId("select", reactId);
  return <label className="ui-field" htmlFor={fieldId}>{label && <span className="ui-field-label">{label}{required && <span aria-hidden="true"> *</span>}</span>}<select id={fieldId} className="ui-input" aria-required={required || undefined} required={required} {...props}>{children}</select></label>;
}

export function Check({ label, id, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: ReactNode }) { const reactId = useId(); const checkId = id ?? generatedId("check", reactId); return <label className="ui-check" htmlFor={checkId}><input id={checkId} type="checkbox" {...props} /><span>{label}</span></label>; }
export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "success" | "warning" | "danger" }) { return <span className={`ui-badge ui-badge-${tone}`}>{children}</span>; }
export function Price({ value, currency = "تومان", testId }: { value: number; currency?: string; testId?: string }) { const valid = Number.isFinite(value) && value >= 0; return <span className="ui-price" data-testid={testId} aria-label={valid ? `${value.toLocaleString("fa-IR")} ${currency}` : "قیمت نامعتبر"}><strong>{valid ? value.toLocaleString("fa-IR") : "—"}</strong><small>{currency}</small></span>; }
export function ExpiryDate({ value, warningDays = 30, testId, now }: { value?: string | Date | null; warningDays?: number; testId?: string; now?: string | Date }) {
  const wrap = (content: ReactNode) => <span className="ui-expiry" data-testid={testId}>{content}</span>;
  if (!value) return wrap(<Badge>تاریخ انقضا نامشخص</Badge>);
  const date = new Date(value); if (Number.isNaN(date.getTime())) return wrap(<Badge tone="danger">تاریخ نامعتبر</Badge>);
  const reference = now ? new Date(now).getTime() : Date.now();
  if (!Number.isFinite(reference)) return wrap(<Badge tone="danger">مرجع زمانی نامعتبر</Badge>);
  const difference = date.getTime() - reference;
  const expired = difference < 0;
  const nearExpiry = !expired && difference <= Math.max(0, warningDays) * 86400000;
  const tone = expired ? "danger" : nearExpiry ? "warning" : "success";
  return wrap(<><Badge tone={tone}>{expired ? "منقضی‌شده" : nearExpiry ? "نزدیک به انقضا" : "معتبر"}</Badge><time dateTime={date.toISOString()}>{date.toLocaleDateString("fa-IR")}</time></>);
}
export function Breadcrumbs({ items }: { items: Array<{ label: string; href?: string }> }) { return <nav className="ui-breadcrumbs" aria-label="مسیر صفحه">{items.map((item, index) => <span key={`${item.label}-${index}`}>{item.href ? <a href={item.href}>{item.label}</a> : item.label}{index < items.length - 1 && <b aria-hidden="true">/</b>}</span>)}</nav>; }
export function EmptyState({ title, children }: { title: string; children?: ReactNode }) { return <div className="ui-state ui-state-empty" role="status"><span className="ui-state-icon" aria-hidden="true">◌</span><h3>{title}</h3>{children && <p>{children}</p>}</div>; }
export function Alert({ tone = "error", title, children }: { tone?: "error" | "success" | "info"; title: string; children?: ReactNode }) { return <div className={`ui-alert ui-alert-${tone}`} role={tone === "error" ? "alert" : "status"}><strong>{title}</strong>{children && <p>{children}</p>}</div>; }
export function SectionHeader({ eyebrow, title, action }: { eyebrow?: string; title: string; action?: ReactNode }) { return <div className="ui-section-header"><div>{eyebrow && <span className="eyebrow">{eyebrow}</span>}<h2>{title}</h2></div>{action}</div>; }
export function Link({ children, variant = "default", className = "", ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { variant?: "default" | "muted" | "button" }) { return <a className={`ui-link ui-link-${variant} ${className}`} {...props}>{children}</a>; }
export function Card({ children, className = "", ...props }: HTMLAttributes<HTMLElement> & { children: ReactNode }) { return <section className={`ui-card ${className}`} {...props}>{children}</section>; }
export function Loading({ label = "در حال بارگذاری..." }: { label?: string }) { return <div className="ui-loading" role="status" aria-live="polite"><span className="ui-spinner" aria-hidden="true" />{label}</div>; }
export function Skeleton({ width = "100%", height = "1rem", className = "" }: { width?: string; height?: string; className?: string }) { return <span className={`ui-skeleton ${className}`} style={{ width, height }} aria-hidden="true" />; }

export function Tabs({ items, defaultValue, testId, label = "بخش‌های صفحه" }: { items: Array<{ value: string; label: string; content: ReactNode }>; defaultValue?: string; testId?: string; label?: string }) {
  const groupId = generatedId("tabs", useId()); const initial = items.find((item) => item.value === defaultValue)?.value ?? items[0]?.value ?? ""; const [active, setActive] = useState(initial); const refs = useRef<Array<HTMLButtonElement | null>>([]);
  useEffect(() => { if (!items.some((item) => item.value === active)) setActive(items[0]?.value ?? ""); }, [active, items]);
  function move(index: number) { if (!items.length) return; const next = (index + items.length) % items.length; setActive(items[next]?.value ?? ""); refs.current[next]?.focus(); }
  if (!items.length) return <div className="ui-state" data-testid={testId} role="status">تب‌ای برای نمایش وجود ندارد.</div>;
  const currentIndex = Math.max(0, items.findIndex((item) => item.value === active)); const isRtl = typeof document !== "undefined" && document.documentElement.dir === "rtl";
  return <div className="ui-tabs" data-testid={testId}><div className="ui-tab-list" role="tablist" aria-label={label}>{items.map((item, index) => { const tabId = `${groupId}-tab-${index}`; const panelId = `${groupId}-panel-${index}`; return <button key={item.value} id={tabId} ref={(node) => { refs.current[index] = node; }} className="ui-tab" type="button" role="tab" aria-selected={index === currentIndex} aria-controls={panelId} tabIndex={index === currentIndex ? 0 : -1} onClick={() => setActive(item.value)} onKeyDown={(event) => { if (event.key === "ArrowLeft" || event.key === "ArrowUp") { event.preventDefault(); move(index + (isRtl ? 1 : -1)); } if (event.key === "ArrowRight" || event.key === "ArrowDown") { event.preventDefault(); move(index + (isRtl ? -1 : 1)); } if (event.key === "Home") { event.preventDefault(); move(0); } if (event.key === "End") { event.preventDefault(); move(items.length - 1); } }}>{item.label}</button>; })}</div>{items.map((item, index) => <div key={`${item.value}-panel`} id={`${groupId}-panel-${index}`} className="ui-tab-panel" role="tabpanel" aria-labelledby={`${groupId}-tab-${index}`} tabIndex={index === currentIndex ? 0 : -1} hidden={index !== currentIndex} aria-hidden={index !== currentIndex}>{item.content}</div>)}</div>;
}

function useDialogKeys(open: boolean, onClose: () => void, ref: React.RefObject<HTMLDivElement | null>) {
  const previous = useRef<HTMLElement | null>(null); const onCloseRef = useRef(onClose); useEffect(() => { onCloseRef.current = onClose; }, [onClose]);
  useEffect(() => { if (!open) return; previous.current = document.activeElement as HTMLElement; const node = ref.current; if (!node) return; const oldOverflow = document.body.style.overflow; document.body.style.overflow = "hidden"; const all = getFocusable(node); (all[0] ?? node).focus(); const handler = (event: KeyboardEvent) => { if (event.key === "Escape") { event.preventDefault(); onCloseRef.current(); return; } if (event.key !== "Tab") return; const focusables = getFocusable(node); if (!focusables.length) { event.preventDefault(); node.focus(); return; } const firstEl = focusables[0]!; const lastEl = focusables[focusables.length - 1]!; if (!node.contains(document.activeElement)) { event.preventDefault(); firstEl.focus(); return; } if (event.shiftKey && document.activeElement === firstEl) { event.preventDefault(); lastEl.focus(); } else if (!event.shiftKey && document.activeElement === lastEl) { event.preventDefault(); firstEl.focus(); } }; document.addEventListener("keydown", handler); return () => { document.removeEventListener("keydown", handler); document.body.style.overflow = oldOverflow; if (previous.current?.isConnected) previous.current.focus(); }; }, [open, ref]);
}
export function Dialog({ open, onClose, title, children, testId }: { open: boolean; onClose: () => void; title: string; children: ReactNode; testId?: string }) { const ref = useRef<HTMLDivElement>(null); const id = generatedId("dialog", useId()); useDialogKeys(open, onClose, ref); if (!open) return null; return <div className="ui-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><div ref={ref} tabIndex={-1} className="ui-dialog" data-testid={testId} role="dialog" aria-modal="true" aria-labelledby={`${id}-title`}><div className="ui-dialog-head"><h2 id={`${id}-title`}>{title}</h2><Button variant="ghost" size="sm" aria-label="بستن" onClick={onClose}>×</Button></div>{children}</div></div>; }
export function Drawer({ open, onClose, title, children, testId }: { open: boolean; onClose: () => void; title: string; children: ReactNode; testId?: string }) { const ref = useRef<HTMLDivElement>(null); const id = generatedId("drawer", useId()); useDialogKeys(open, onClose, ref); if (!open) return null; return <div className="ui-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><aside ref={ref} tabIndex={-1} className="ui-drawer" data-testid={testId} role="dialog" aria-modal="true" aria-labelledby={`${id}-title`}><div className="ui-dialog-head"><h2 id={`${id}-title`}>{title}</h2><Button variant="ghost" size="sm" aria-label="بستن" onClick={onClose}>×</Button></div>{children}</aside></div>; }
export function Toast({ open, tone = "success", message, onClose, testId }: { open: boolean; tone?: "success" | "warning" | "error" | "info"; message: string; onClose?: () => void; testId?: string }) { if (!open) return null; const urgent = tone === "error"; return <div className={`ui-toast ui-toast-${tone}`} data-testid={testId} role={urgent ? "alert" : "status"} aria-live={urgent ? "assertive" : "polite"}><span>{message}</span>{onClose && <Button variant="ghost" size="sm" aria-label="بستن پیام" onClick={onClose}>×</Button>}</div>; }
export function Pagination({ page, pageCount, onChange, testId }: { page: number; pageCount: number; onChange: (page: number) => void; testId?: string }) {
  const count = Number.isFinite(pageCount) ? Math.max(0, Math.floor(pageCount)) : 0;
  const current = count === 0 ? 0 : Math.min(count, Math.max(1, Number.isFinite(page) ? Math.floor(page) : 1));
  const change = (next: number) => { if (!count) return; onChange(Math.min(count, Math.max(1, Math.floor(next)))); };
  if (!count) return <nav className="ui-pagination" data-testid={testId} aria-label="صفحه‌بندی"><span role="status">صفحه‌ای برای نمایش نیست.</span></nav>;
  const pages = Array.from({ length: count }, (_, index) => index + 1);
  return <nav className="ui-pagination" data-testid={testId} aria-label="صفحه‌بندی"><Button size="sm" variant="ghost" disabled={current <= 1} onClick={() => change(current - 1)}>قبلی</Button>{pages.map((item) => <Button key={item} size="sm" variant={item === current ? "secondary" : "ghost"} aria-current={item === current ? "page" : undefined} aria-label={`صفحه ${item.toLocaleString("fa-IR")}`} onClick={() => change(item)}>{item.toLocaleString("fa-IR")}</Button>)}<Button size="sm" variant="ghost" disabled={current >= count} onClick={() => change(current + 1)}>بعدی</Button></nav>;
}
export type BatchPreviewItem = { id: string; lot: string; expiresAt: string; priceMinor: number; quantity: number; status: "active" | "expired" | "out_of_stock" };
export function BatchPreview({ items, currency = "IRR", testId }: { items: BatchPreviewItem[]; currency?: string; testId?: string }) {
  const [selected, setSelected] = useState(items.find((item) => item.status === "active" && item.quantity > 0)?.id ?? "");
  const selectedItem = items.find((item) => item.id === selected);
  return <section className="batch-preview-demo" data-testid={testId} aria-labelledby={`${testId ?? "batch"}-title`}><div className="batch-preview-demo-head"><div><span className="eyebrow">نمونه کنترل‌شده Design System</span><h3 id={`${testId ?? "batch"}-title`}>انتخاب سری و تاریخ انقضا</h3></div><span className="batch-preview-demo-note">داده آزمایشی، بدون اثر بر موجودی واقعی</span></div><div className="batch-preview-options">{items.map((item) => { const disabled = item.status !== "active" || item.quantity <= 0; return <button key={item.id} type="button" className={selected === item.id ? "is-selected" : ""} disabled={disabled} onClick={() => setSelected(item.id)}><span>{item.lot}</span><ExpiryDate value={item.expiresAt} warningDays={45} now="2026-01-01T00:00:00Z" /><Price value={item.priceMinor} currency={currency} /><small>{item.status === "expired" ? "منقضی‌شده" : item.quantity <= 0 ? "ناموجود" : `${item.quantity.toLocaleString("fa-IR")} عدد موجود`}</small></button>; })}</div>{selectedItem ? <div className="batch-preview-demo-selected" role="status">سری انتخاب‌شده: <strong>{selectedItem.lot}</strong> · قیمت مستقل: <Price value={selectedItem.priceMinor} currency={currency} /></div> : <div className="batch-preview-demo-selected" role="status">سری قابل فروش انتخاب نشده است.</div>}</section>;
}
export function Table({ headers, rows, caption, testId }: { headers: string[]; rows: ReactNode[][]; caption: string; testId?: string }) { return <div className="ui-table-wrap" data-testid={testId} tabIndex={0}><table className="ui-table"><caption>{caption}</caption><thead><tr>{headers.map((header) => <th scope="col" key={header}>{header}</th>)}</tr></thead><tbody>{rows.map((row, index) => <tr key={index}>{row.map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}</tr>)}</tbody></table></div>; }
