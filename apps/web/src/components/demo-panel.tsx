"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { DemoItem, getDemo, updateDemo } from "../lib/api";
import { Alert, Button, Input } from "./ui";

export function DemoPanel() {
  const [item, setItem] = useState<DemoItem | null>(null);
  const [draft, setDraft] = useState("");
  const [status, setStatus] = useState<"loading" | "ready" | "error" | "saving">("loading");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setStatus("loading");
    setError("");
    try {
      const response = await getDemo();
      setItem(response.data);
      setDraft(response.data.name);
      setStatus("ready");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "سرویس در دسترس نیست.");
      setStatus("error");
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!item || !draft.trim()) return;
    setStatus("saving");
    setError("");
    try {
      const response = await updateDemo(item.id, draft.trim());
      setItem(response.data);
      setDraft(response.data.name);
      setStatus("ready");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "ذخیره‌سازی انجام نشد.");
      setStatus("error");
    }
  }

  if (status === "loading") return <p className="notice" role="status">در حال دریافت داده از سرویس...</p>;
  if (status === "error") return <div className="notice error" role="alert"><Alert title="ارتباط با سرویس برقرار نشد">{error}</Alert><Button type="button" onClick={() => void load()}>تلاش مجدد</Button></div>;
  if (!item) return null;

  return (
    <section className="demo-card" aria-labelledby="demo-title">
      <div className="card-heading"><span className="eyebrow">داده آزمایشی</span><span className="status-dot">API متصل</span></div>
      <h2 id="demo-title">{item.description}</h2>
      <p className="muted">این مقدار از SQLite خوانده شده و از مسیر API قابل تغییر است.</p>
      <form onSubmit={submit}>
        <div className="form-row">
          <Input label="نام رکورد" id="demo-name" value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={120} required />
          <Button data-testid="demo-save" type="submit" disabled={status === "saving"}>{status === "saving" ? "در حال ذخیره..." : "ذخیره تغییر"}</Button>
        </div>
      </form>
      <p className="updated">آخرین تغییر: {new Date(item.updatedAt).toLocaleString("fa-IR")}</p>
    </section>
  );
}
