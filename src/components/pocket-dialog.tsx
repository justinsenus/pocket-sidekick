"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

export function PocketDialog({ title, children, close }: { title: string; children: ReactNode; close: () => void }) {
  const content = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const closeRef = useRef(close);
  closeRef.current = close;
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const timer = window.setTimeout(() => {
      const first = content.current?.querySelector<HTMLElement>(".modal-content input:not([type=hidden]):not([disabled]), .modal-head button");
      first?.focus();
    }, 40);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); closeRef.current(); return; }
      if (event.key !== "Tab" || !content.current) return;
      const items = Array.from(content.current.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), textarea:not([disabled]), a[href], select:not([disabled])')).filter((item) => item.offsetParent !== null);
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => { window.clearTimeout(timer); document.removeEventListener("keydown", onKey); previous?.focus(); };
  }, []);
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}>
    <div className="modal-card" ref={content} role="dialog" aria-modal="true" aria-labelledby={titleId}>
      <header className="modal-head"><div><h2 id={titleId}>{title}</h2></div><button className="icon-button" type="button" onClick={close} aria-label="Close"><X /></button></header>
      <div className="modal-content">{children}</div>
    </div>
  </div>;
}

