"use client";

import { useMemo, useState, useTransition } from "react";
import { HUBS, hubLabel, estimateRoute } from "@/lib/hubs";
import { sendMessage } from "@/app/actions";

type Truck = { id: string; plate: string; model: string; driverId: string | null; driverName: string | null };

const HUB_KEYS = Object.keys(HUBS);

export default function RoutePlanner({ trucks }: { trucks: Truck[] }) {
  const [origin, setOrigin] = useState(HUB_KEYS[0]);
  const [destination, setDestination] = useState(HUB_KEYS[1]);
  const [truckId, setTruckId] = useState(trucks[0]?.id ?? "");
  const [sent, setSent] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const route = useMemo(() => (origin !== destination ? estimateRoute(origin, destination) : null), [origin, destination]);
  const truck = trucks.find((t) => t.id === truckId);

  function sendRoute() {
    if (!route || !truck) return;
    const text = `Route assigned: ${hubLabel(origin)} → ${hubLabel(destination)} (${route.miles} mi, ~${route.hours} hr, ${route.efficiency}% efficiency).`;
    setSent(`Route sent to ${truck.driverName ?? "driver of " + truck.plate}`);
    startTransition(() => {
      sendMessage(truck.driverId ?? undefined, text);
    });
  }

  const scale = 0.85;
  const [ox, oy] = HUBS[origin];
  const [dx, dy] = HUBS[destination];

  return (
    <div className="grid grid-cols-[1fr_1.6fr] gap-3.5 max-[1080px]:grid-cols-1">
      <div className="rounded-[18px] border border-[var(--border)] bg-[var(--surface)] p-[18px] shadow-[var(--shadow-sm)]">
        <h2 className="mb-1 text-[14.5px] font-bold">Plan a route</h2>
        <div className="mb-4 text-[11.5px] text-[var(--ink-mute)]">Pick lane and truck</div>
        <div className="flex flex-col gap-3">
          <Field label="Origin">
            <select value={origin} onChange={(e) => setOrigin(e.target.value)} className="field">
              {HUB_KEYS.map((h) => (
                <option key={h} value={h}>
                  {hubLabel(h)}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Destination">
            <select value={destination} onChange={(e) => setDestination(e.target.value)} className="field">
              {HUB_KEYS.map((h) => (
                <option key={h} value={h}>
                  {hubLabel(h)}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Truck">
            <select value={truckId} onChange={(e) => setTruckId(e.target.value)} className="field">
              {trucks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.plate} — {t.model}
                </option>
              ))}
            </select>
          </Field>
        </div>
      </div>

      <div className="rounded-[18px] border border-[var(--border)] bg-[var(--surface)] p-[18px] shadow-[var(--shadow-sm)]">
        <h2 className="text-[14.5px] font-bold">Route result</h2>
        <div className="mb-4 text-[11.5px] text-[var(--ink-mute)]">
          {origin === destination ? "Pick two different cities" : `${hubLabel(origin)} → ${hubLabel(destination)}`}
        </div>

        {route && (
          <>
            <div className="mb-3.5 grid grid-cols-3 gap-[10px]">
              <Stat k="Distance" v={`${route.miles} mi`} />
              <Stat k="Est. time" v={`${route.hours} hr`} />
              <Stat k="Efficiency" v={`${route.efficiency}%`} />
            </div>
            <svg viewBox="0 0 560 220" className="mb-3.5 h-[200px] w-full">
              {HUB_KEYS.map((h) => {
                const [x, y] = HUBS[h];
                return <circle key={h} cx={x * scale} cy={y * scale + 10} r={4} fill="var(--surface-2)" stroke="var(--border-strong)" strokeWidth={1.5} />;
              })}
              <path d={`M${ox * scale},${oy * scale + 10} L${dx * scale},${dy * scale + 10}`} stroke="var(--accent)" strokeWidth={3} strokeLinecap="round" />
              <circle cx={ox * scale} cy={oy * scale + 10} r={7} fill="var(--accent)" />
              <circle cx={dx * scale} cy={dy * scale + 10} r={7} fill="var(--good)" />
              <text x={ox * scale} y={oy * scale - 2} fontFamily="var(--font-sans)" fontSize={11} fontWeight={700} fill="var(--ink-2)">
                {hubLabel(origin)}
              </text>
              <text x={dx * scale} y={dy * scale - 2} textAnchor="end" fontFamily="var(--font-sans)" fontSize={11} fontWeight={700} fill="var(--ink-2)">
                {hubLabel(destination)}
              </text>
            </svg>
          </>
        )}

        <div className="flex items-center gap-2">
          <button
            onClick={sendRoute}
            disabled={!route}
            className="rounded-full bg-[var(--accent-fill)] px-[18px] py-[10px] text-[12.5px] font-bold text-white hover:bg-[var(--accent-fill-hover)] disabled:opacity-50"
          >
            Send route to driver
          </button>
          {sent && <span className="text-[12px] font-semibold text-[var(--good)]">{sent}</span>}
        </div>
      </div>

      <style>{`.field{width:100%;padding:9px 11px;border-radius:10px;border:1px solid var(--border);background:var(--surface-2);color:var(--ink);font-size:13px;}`}</style>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-[5px] block text-[11.5px] font-bold text-[var(--ink-2)]">{label}</span>
      {children}
    </label>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded-xl bg-[var(--surface-2)] p-3">
      <div className="text-[10.5px] font-bold tracking-wide text-[var(--ink-mute)] uppercase">{k}</div>
      <div className="mt-[2px] font-display text-[19px] font-extrabold">{v}</div>
    </div>
  );
}
