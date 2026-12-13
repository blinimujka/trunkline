"use client";

import { useState, useTransition } from "react";
import { sendMessage } from "@/app/actions";
import { initials } from "@/lib/format";

type Driver = { id: string; name: string };
type Msg = { id: string; who: string; text: string; auto: boolean };

const TEMPLATES = ["Share ETA update", "Request check-in", "Confirm delivery", "Hold for dispatch"];

export default function NotifyPanel({ drivers, initialMessages }: { drivers: Driver[]; initialMessages: Msg[] }) {
  const [selected, setSelected] = useState(drivers[0]?.id ?? "");
  const [text, setText] = useState("");
  const [log, setLog] = useState(initialMessages);
  const [autoNotify, setAutoNotify] = useState(true);
  const [, startTransition] = useTransition();

  const selectedName = drivers.find((d) => d.id === selected)?.name ?? "driver";

  function send(body: string) {
    if (!body.trim()) return;
    setLog((l) => [...l, { id: `local-${Date.now()}`, who: "out", text: `Sent to ${selectedName}: "${body}."`, auto: false }]);
    setText("");
    startTransition(() => {
      sendMessage(selected, `Sent to ${selectedName}: "${body}."`);
    });
  }

  return (
    <div>
      <div className="mb-[12px] flex flex-wrap gap-[7px]">
        {drivers.map((d) => (
          <button
            key={d.id}
            onClick={() => setSelected(d.id)}
            className={`flex items-center gap-[6px] rounded-full border py-[5px] pl-[5px] pr-[10px] text-[11.5px] font-semibold ${
              d.id === selected
                ? "border-[var(--accent-soft)] bg-[var(--accent-wash)] text-[var(--accent)]"
                : "border-[var(--border)] bg-[var(--surface-2)]"
            }`}
          >
            <span
              className={`flex h-[18px] w-[18px] items-center justify-center rounded-full text-[9px] font-extrabold ${
                d.id === selected ? "bg-[var(--accent)] text-white" : "bg-[var(--accent-wash)] text-[var(--accent)]"
              }`}
            >
              {initials(d.name)}
            </span>
            {d.name.split(" ")[0]}
          </button>
        ))}
      </div>

      <div className="mb-[10px] flex flex-wrap gap-[6px]">
        {TEMPLATES.map((t) => (
          <button
            key={t}
            onClick={() => send(t)}
            className="rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-[9px] py-[5px] text-[11px] font-semibold text-[var(--ink-2)] hover:bg-[var(--surface-hover)]"
          >
            {t}
          </button>
        ))}
      </div>

      <div className="flex gap-[8px]">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") send(text);
          }}
          placeholder={`Message ${selectedName.split(" ")[0]}…`}
          className="flex-1 rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-[9px] text-[12.5px] text-[var(--ink)]"
        />
        <button
          onClick={() => send(text)}
          className="flex h-[38px] w-[38px] flex-none items-center justify-center rounded-[10px] bg-[var(--accent-fill)] text-white hover:bg-[var(--accent-fill-hover)]"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
            <path d="M3 11.5 20.5 3 12 20.5 10 13l-7-1.5Z" fill="currentColor" />
          </svg>
        </button>
      </div>

      <div className="mt-3 flex max-h-[150px] flex-col gap-2 overflow-y-auto">
        {log.map((m) => (
          <div
            key={m.id}
            className={`max-w-[84%] rounded-xl px-[11px] py-[7px] text-[12px] ${
              m.who === "out" || !m.auto
                ? "self-end rounded-br-[3px] bg-[var(--accent-fill)] text-white"
                : "self-start rounded-bl-[3px] bg-[var(--surface-2)] text-[var(--ink)]"
            }`}
          >
            <div className="mb-[2px] text-[9.5px] font-bold tracking-wide uppercase opacity-75">{m.auto ? "Automatic" : "You"}</div>
            {m.text}
          </div>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-[var(--border)] pt-3">
        <div>
          <div className="text-[12px] font-semibold">Auto-notify on delay</div>
          <div className="text-[10.5px] text-[var(--ink-mute)]">Sends an alert the moment a shipment flips to at-risk</div>
        </div>
        <button
          onClick={() => setAutoNotify((v) => !v)}
          className={`relative h-[22px] w-[38px] flex-none rounded-full transition-colors ${autoNotify ? "bg-[var(--accent-fill)]" : "bg-[var(--border-strong)]"}`}
        >
          <span
            className={`absolute top-[2px] h-[18px] w-[18px] rounded-full bg-white transition-transform ${autoNotify ? "translate-x-[16px]" : "translate-x-[2px]"}`}
          />
        </button>
      </div>
    </div>
  );
}
