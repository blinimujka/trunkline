"use client";

import Link from "next/link";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useTransition, useState, useEffect } from "react";

const STATUS_FILTERS = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "current", label: "Current (not completed)" },
  { key: "SCHEDULED", label: "Scheduled" },
  { key: "TRANSIT", label: "In transit" },
  { key: "RISK", label: "At risk" },
  { key: "DELAYED", label: "Delayed" },
  { key: "DELIVERED", label: "Delivered" },
  { key: "CANCELLED", label: "Cancelled" },
];

type Customer = { id: string; name: string };

export default function ShipmentsFilters({ customers }: { customers: Customer[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const currentStatus = searchParams.get("status") ?? "all";
  const currentCustomer = searchParams.get("customer") ?? "";
  const currentOrigin = searchParams.get("origin") ?? "";
  const currentDestination = searchParams.get("destination") ?? "";

  // Local state for text inputs so typing feels instant (debounced URL update)
  const [originInput, setOriginInput] = useState(currentOrigin);
  const [destInput, setDestInput] = useState(currentDestination);

  function pushParams(overrides: Record<string, string>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(overrides)) {
      if (v) params.set(k, v);
      else params.delete(k);
    }
    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  }

  // Debounce origin text input — 380ms after user stops typing
  useEffect(() => {
    const t = setTimeout(() => {
      if (originInput !== currentOrigin) pushParams({ origin: originInput });
    }, 380);
    return () => clearTimeout(t);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [originInput]);

  // Debounce destination text input
  useEffect(() => {
    const t = setTimeout(() => {
      if (destInput !== currentDestination) pushParams({ destination: destInput });
    }, 380);
    return () => clearTimeout(t);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [destInput]);

  // Sync local inputs when URL changes externally (e.g. Clear button)
  useEffect(() => { setOriginInput(currentOrigin); }, [currentOrigin]);
  useEffect(() => { setDestInput(currentDestination); }, [currentDestination]);

  const hasFilter = !!(currentCustomer || currentOrigin || currentDestination);

  function statusHref(key: string) {
    const p = new URLSearchParams(searchParams.toString());
    p.set("status", key);
    return `${pathname}?${p.toString()}`;
  }

  function clearHref() {
    const p = new URLSearchParams();
    if (currentStatus !== "all") p.set("status", currentStatus);
    return `${pathname}${p.toString() ? "?" + p.toString() : ""}`;
  }

  return (
    <div className={isPending ? "pointer-events-none opacity-60 transition-opacity duration-150" : "transition-opacity duration-150"}>
      {/* Status chips */}
      <div className="mb-3.5 flex flex-wrap gap-2.5">
        {STATUS_FILTERS.map((f) => (
          <Link
            key={f.key}
            href={statusHref(f.key)}
            className={`rounded-full border px-[14px] py-[7px] text-[12px] font-bold transition-colors ${
              currentStatus === f.key
                ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink-2)] hover:bg-[var(--surface-2)]"
            }`}
          >
            {f.label}
          </Link>
        ))}
      </div>

      {/* Filter bar */}
      <div className="mb-4 flex flex-wrap items-end gap-3 rounded-[14px] border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5 shadow-[var(--shadow-sm)]">

        {/* Customer dropdown — instant on change */}
        <div className="flex min-w-[200px] flex-col gap-1">
          <label className="text-[10.5px] font-bold uppercase tracking-wider text-[var(--ink-mute)]">
            Customer
          </label>
          <select
            value={currentCustomer}
            onChange={(e) => pushParams({ customer: e.target.value })}
            className="field"
          >
            <option value="">All customers</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        {/* Route: From → To with debounced text inputs */}
        <div className="flex items-end gap-2">
          <div className="flex flex-col gap-1">
            <label className="text-[10.5px] font-bold uppercase tracking-wider text-[var(--ink-mute)]">
              From
            </label>
            <div className="relative">
              <input
                type="text"
                value={originInput}
                onChange={(e) => setOriginInput(e.target.value)}
                placeholder="City or country…"
                className="field w-[185px] pr-7"
              />
              {originInput && (
                <button
                  type="button"
                  onClick={() => setOriginInput("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--ink-mute)] hover:text-[var(--ink)]"
                  aria-label="Clear"
                >
                  ×
                </button>
              )}
            </div>
          </div>

          <span className="mb-[9px] select-none text-[18px] text-[var(--ink-mute)]">→</span>

          <div className="flex flex-col gap-1">
            <label className="text-[10.5px] font-bold uppercase tracking-wider text-[var(--ink-mute)]">
              To
            </label>
            <div className="relative">
              <input
                type="text"
                value={destInput}
                onChange={(e) => setDestInput(e.target.value)}
                placeholder="City or country…"
                className="field w-[185px] pr-7"
              />
              {destInput && (
                <button
                  type="button"
                  onClick={() => setDestInput("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--ink-mute)] hover:text-[var(--ink)]"
                  aria-label="Clear"
                >
                  ×
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Clear all filters */}
        {hasFilter && (
          <div className="flex items-end pb-[1px]">
            <Link
              href={clearHref()}
              className="rounded-full border border-[var(--border)] px-5 py-[9px] text-[12.5px] font-bold text-[var(--ink-2)] hover:bg-[var(--surface-2)]"
            >
              Clear filters
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
