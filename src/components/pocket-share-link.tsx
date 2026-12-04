"use client";

import { useRef, useState } from "react";
import { Copy } from "lucide-react";

export function CopyTrackerLink() {
  const [status, setStatus] = useState("");
  const [fallback, setFallback] = useState("");
  const field = useRef<HTMLInputElement>(null);
  const copy = async () => {
    const url = new URL("./", document.baseURI).href;
    try {
      await navigator.clipboard.writeText(url);
      setFallback("");
      setStatus("Link copied");
    } catch {
      setFallback(url);
      setStatus("Select and copy the link below.");
      window.requestAnimationFrame(() => field.current?.select());
    }
  };
  return <div className="pj-share-copy">
    <button type="button" className="pj-share-button" onClick={() => void copy()}><Copy size={17} /> Copy tracker link</button>
    {status && <span role="status" className="pj-share-status">{status}</span>}
    {fallback && <input ref={field} className="pj-share-url" aria-label="Shareable tracker link" readOnly value={fallback} />}
  </div>;
}

