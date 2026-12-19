"use client";

import { useState } from "react";

type Option = { id: string; label: string };

export default function TransportSelector({
  trucks,
  carriers,
  defaultValue,
  onChange,
}: {
  trucks: Option[];
  carriers: Option[];
  defaultValue?: string; // "truck:xxx" or "carrier:xxx" or ""
  /** Called with the raw value ("truck:xxx" | "carrier:xxx" | "") whenever the selection changes. */
  onChange?: (value: string) => void,
  /** Accepted for back-compat; the driver-name field has been removed. */
  defaultExternalDriver?: string;
}) {
  const [transport, setTransport] = useState(defaultValue ?? "");

  return (
    <label className="block">
      <span className="mb-[5px] block text-[11.5px] font-bold text-[var(--ink-2)]">
        Transport
      </span>
      <select
        name="transport"
        value={transport}
        onChange={(e) => {
          setTransport(e.target.value);
          onChange?.(e.target.value);
        }}
        className="field"
      >
        <option value="">Unassigned</option>
        {trucks.length > 0 && (
          <optgroup label="🚛 My Fleet">
            {trucks.map((t) => (
              <option key={t.id} value={`truck:${t.id}`}>
                {t.label}
              </option>
            ))}
          </optgroup>
        )}
        {carriers.length > 0 && (
          <optgroup label="🏢 Third-party Carriers">
            {carriers.map((c) => (
              <option key={c.id} value={`carrier:${c.id}`}>
                {c.label}
              </option>
            ))}
          </optgroup>
        )}
      </select>
    </label>
  );
}
