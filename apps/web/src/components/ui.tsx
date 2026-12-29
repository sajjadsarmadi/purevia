import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from "react";

export function Button({ variant = "primary", size = "md", children, className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" | "danger"; size?: "sm" | "md" | "lg" }) {
  return <button className={`ui-button ui-button-${variant} ui-button-${size} ${className}`} {...props}>{children}</button>;
}

export function Input({ label, hint, error, id, ...props }: InputHTMLAttributes<HTMLInputElement> & { label?: string; hint?: string; error?: string }) {
  const fieldId = id ?? `field-${label?.replace(/\s+/g, "-") ?? "input"}`;
  return <label className="ui-field" htmlFor={fieldId}><span className="ui-field-label">{label}</span><input id={fieldId} className={error ? "ui-input is-error" : "ui-input"} aria-invalid={Boolean(error)} aria-describedby={hint || error ? `${fieldId}-help` : undefined} {...props} />{(hint || error) && <small id={`${fieldId}-help`} className={error ? "ui-field-error" : "ui-field-hint"}>{error ?? hint}</small>}</label>;
}

export function Select({ label, children, id, ...props }: SelectHTMLAttributes<HTMLSelectElement> & { label?: string }) {
  const fieldId = id ?? `select-${label?.replace(/\s+/g, "-") ?? "input"}`;
  return <label className="ui-field" htmlFor={fieldId}><span className="ui-field-label">{label}</span><select id={fieldId} className="ui-input" {...props}>{children}</select></label>;
}

export function Check({ label, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: ReactNode }) {
  return <label className="ui-check"><input type="checkbox" {...props} /><span>{label}</span></label>;
}

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "success" | "warning" | "danger" }) {
  return <span className={`ui-badge ui-badge-${tone}`}>{children}</span>;
}

export function Price({ value, currency = "تومان" }: { value: number; currency?: string }) {
  return <span className="ui-price"><strong>{value.toLocaleString("fa-IR")}</strong><small>{currency}</small></span>;
}

export function Breadcrumbs({ items }: { items: Array<{ label: string; href?: string }> }) {
  return <nav className="ui-breadcrumbs" aria-label="مسیر صفحه">{items.map((item, index) => <span key={`${item.label}-${index}`}>{item.href ? <a href={item.href}>{item.label}</a> : item.label}{index < items.length - 1 && <b aria-hidden="true">/</b>}</span>)}</nav>;
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="ui-state ui-state-empty" role="status"><span className="ui-state-icon" aria-hidden="true">◌</span><h3>{title}</h3>{children && <p>{children}</p>}</div>;
}

export function Alert({ tone = "error", title, children }: { tone?: "error" | "success" | "info"; title: string; children?: ReactNode }) {
  return <div className={`ui-alert ui-alert-${tone}`} role={tone === "error" ? "alert" : "status"}><strong>{title}</strong>{children && <p>{children}</p>}</div>;
}

export function SectionHeader({ eyebrow, title, action }: { eyebrow?: string; title: string; action?: ReactNode }) {
  return <div className="ui-section-header"><div>{eyebrow && <span className="eyebrow">{eyebrow}</span>}<h2>{title}</h2></div>{action}</div>;
}
