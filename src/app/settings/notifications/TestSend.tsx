"use client";

import { useState, useTransition } from "react";
import { sendTestWhatsApp } from "@/app/actions";

export default function TestSend() {
  const [phone, setPhone] = useState("");
  const [result, setResult] = useState<{ ok: boolean; message: string; mode?: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData();
    fd.set("to", phone);
    setResult(null);
    startTransition(async () => {
      const r = await sendTestWhatsApp(fd);
      setResult(r);
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="+38344555102"
          disabled={isPending}
          className="min-w-[200px] flex-1 rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-[9px] text-[13px] text-[var(--ink)] placeholder:text-[var(--ink-mute)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
        />
        <button
          type="submit"
          disabled={isPending || !phone.trim()}
          className="flex items-center gap-[6px] rounded-full bg-[var(--accent-fill)] px-[18px] py-[10px] text-[12.5px] font-bold text-[var(--accent-ink)] hover:bg-[var(--accent-fill-hover)] disabled:opacity-50"
        >
          {isPending ? (
            <>
              <span className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              Sending…
            </>
          ) : (
            <>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M2 21l21-9L2 3v7l15 2-15 2z"/>
              </svg>
              Send test
            </>
          )}
        </button>
      </div>

      {result && (
        <div
          className={`flex items-start gap-2 rounded-[10px] border px-3 py-2.5 text-[12.5px] ${
            result.ok
              ? "border-[var(--good)]/40 bg-[var(--good)]/10 text-[var(--good)]"
              : "border-[var(--serious)]/40 bg-[var(--serious)]/10 text-[var(--serious)]"
          }`}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 flex-none">
            {result.ok ? <polyline points="20 6 9 17 4 12"/> : <><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></>}
          </svg>
          <div>
            <div className="font-bold">{result.ok ? "Sent" : "Failed"}{result.mode ? ` · ${result.mode}` : ""}</div>
            <div className="mt-0.5 opacity-90">{result.message}</div>
          </div>
        </div>
      )}
    </form>
  );
}
