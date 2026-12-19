"use client";

import { useState } from "react";
import TransportSelector from "./TransportSelector";
import { PALLET_KG, PALLET_M3, UNIT_LABEL, capacityWarnings, remainingLabel, type LoadLike } from "@/lib/capacity";
import type { LoadUnit } from "@prisma/client";

type Option = { id: string; label: string };
type TruckOption = Option & { maxPallets: number | null; maxWeightKg: number | null; maxVolumeM3: number | null };

const UNITS = Object.keys(UNIT_LABEL) as LoadUnit[];

/**
 * Transport selector + the load of the new shipment. The load is compared live with the selected truck's
 * maximum capacity. Warnings only: the shipment can always be saved.
 */
export default function NewShipmentTransport({ trucks, carriers }: { trucks: TruckOption[]; carriers: Option[] }) {
  const [transport, setTransport] = useState("");
  const [unit, setUnit] = useState<LoadUnit | "">("");
  const [quantity, setQuantity] = useState("");
  const [weight, setWeight] = useState("");
  const [volume, setVolume] = useState("");

  const truck = transport.startsWith("truck:") ? trucks.find((t) => t.id === transport.slice(6)) : undefined;
  const isCarrier = transport.startsWith("carrier:");
  const draft: LoadLike | null =
    unit && (unit === "FTL" || parseFloat(quantity) > 0)
      ? { unit, quantity: unit === "FTL" ? 0 : parseFloat(quantity), weightKg: parseFloat(weight) || null, volumeM3: parseFloat(volume) || null }
      : null;
  const warnings = truck && draft ? capacityWarnings(truck, [], draft) : [];
  const caps = truck ? remainingLabel(truck, []) : "";

  return (
    <>
      <TransportSelector
        trucks={trucks.map((t) => ({
          id: t.id,
          label: `${t.label}${remainingLabel(t, []) ? ` · max ${remainingLabel(t, []).replace(/\d[\d,.]*\//g, "")}` : ""}`,
        }))}
        carriers={carriers}
        onChange={setTransport}
      />

      <fieldset className="flex flex-col gap-2.5 rounded-[12px] border border-[var(--border)] p-3">
        <legend className="px-1 text-[11.5px] font-bold text-[var(--ink-2)]">Load capacity · optional</legend>
        <div className="grid grid-cols-2 gap-2.5">
          <label className="block">
            <span className="mb-[5px] block text-[11.5px] font-bold text-[var(--ink-2)]">Measured in</span>
            <select name="loadUnit" value={unit} onChange={(e) => setUnit(e.target.value as LoadUnit | "")} className="field">
              <option value="">No load yet</option>
              {UNITS.map((u) => (
                <option key={u} value={u}>
                  {UNIT_LABEL[u]}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-[5px] block text-[11.5px] font-bold text-[var(--ink-2)]">Quantity</span>
            <input
              name="loadQuantity"
              type="number"
              min="0"
              step="any"
              value={unit === "FTL" ? "" : quantity}
              onChange={(e) => setQuantity(e.target.value)}
              disabled={!unit || unit === "FTL"}
              placeholder={unit === "FTL" ? "—" : "0"}
              className="field"
            />
          </label>
        </div>

        {(unit === "PLT" || unit === "CL" || unit === "KG" || unit === "M3") && (
          <div className="grid grid-cols-2 gap-2.5">
            {unit !== "KG" && (
              <label className="block">
                <span className="mb-[5px] block text-[11.5px] font-bold text-[var(--ink-2)]">
                  Weight (kg){unit === "CL" ? " · recommended" : unit === "PLT" ? ` · default ${PALLET_KG}/pallet` : " · optional"}
                </span>
                <input name="loadWeightKg" type="number" min="0" step="any" value={weight} onChange={(e) => setWeight(e.target.value)} className="field" />
              </label>
            )}
            {unit !== "M3" && (
              <label className="block">
                <span className="mb-[5px] block text-[11.5px] font-bold text-[var(--ink-2)]">
                  Volume (m³){unit === "PLT" ? ` · default ${PALLET_M3}/pallet` : " · optional"}
                </span>
                <input name="loadVolumeM3" type="number" min="0" step="any" value={volume} onChange={(e) => setVolume(e.target.value)} className="field" />
              </label>
            )}
          </div>
        )}
        {unit === "CL" && (
          <p className="text-[11px] text-[var(--ink-mute)]">Trucks have no max-colli value: enter weight and/or volume so this load can be checked against capacity.</p>
        )}
        {unit === "FTL" && <p className="text-[11px] text-[var(--ink-mute)]">Full truck load: marks the selected truck as full for this shipment.</p>}

        {/* comparison with the selected truck */}
        {truck && (
          <p className="text-[11.5px] text-[var(--ink-2)]">
            Truck capacity <b className="font-mono">{truck.label.split(" — ")[0]}</b>:{" "}
            {caps ? <b>{caps.replace(/\d[\d,.]*\//g, "")}</b> : <span className="text-[var(--ink-mute)]">not set — add it on the truck so loads can be checked</span>}
          </p>
        )}
        {isCarrier && <p className="text-[11.5px] text-[var(--ink-mute)]">Third-party carrier selected: capacity is not checked.</p>}
        {!transport && unit && <p className="text-[11.5px] text-[var(--ink-mute)]">Select a truck to compare this load with its capacity.</p>}
        {warnings.length > 0 ? (
          <p className="rounded-[10px] bg-[var(--serious-wash)] px-3 py-[7px] text-[12px] font-semibold text-[var(--serious)]">⚠ {warnings.join(" · ")} — you can still save.</p>
        ) : (
          truck && draft && caps && <p className="rounded-[10px] bg-[var(--good-wash)] px-3 py-[7px] text-[12px] font-semibold text-[var(--good)]">✓ Fits within the truck&apos;s capacity.</p>
        )}
      </fieldset>
    </>
  );
}
