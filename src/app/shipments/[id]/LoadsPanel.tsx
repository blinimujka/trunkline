"use client";

import { useState } from "react";
import { addLoad, deleteLoad } from "@/app/actions";
import { PALLET_KG, PALLET_M3, UNIT_LABEL, capacityWarnings, remainingLabel, type LoadLike, type TruckCaps } from "@/lib/capacity";
import type { LoadUnit } from "@prisma/client";

export type LoadRow = LoadLike & { id: string; truckId: string | null; description: string | null };
export type TruckOption = TruckCaps & { id: string; plate: string };

const UNITS = Object.keys(UNIT_LABEL) as LoadUnit[];

function describe(l: LoadRow) {
  const main = l.unit === "FTL" ? "FTL" : `${l.quantity.toLocaleString()} ${l.unit === "M3" ? "m³" : l.unit === "KG" ? "kg" : l.unit}`;
  const extra = [l.unit !== "KG" && l.weightKg ? `${l.weightKg.toLocaleString()} kg` : null, l.unit !== "M3" && l.volumeM3 ? `${l.volumeM3} m³` : null].filter(Boolean);
  return extra.length ? `${main} (${extra.join(", ")})` : main;
}

/**
 * Loads of a shipment. Capacity is checked per shipment (D-11); problems are warnings only, saving is never blocked (D-04).
 */
export default function LoadsPanel({
  shipmentId,
  loads,
  trucks,
  defaultTruckId,
}: {
  shipmentId: string;
  loads: LoadRow[];
  trucks: TruckOption[];
  defaultTruckId: string | null;
}) {
  const [unit, setUnit] = useState<LoadUnit>("PLT");
  const [quantity, setQuantity] = useState("");
  const [weight, setWeight] = useState("");
  const [volume, setVolume] = useState("");
  const [truckId, setTruckId] = useState(defaultTruckId ?? "");

  const loadsOf = (id: string) => loads.filter((l) => l.truckId === id);
  const draft: LoadLike = {
    unit,
    quantity: unit === "FTL" ? 0 : parseFloat(quantity) || 0,
    weightKg: parseFloat(weight) || null,
    volumeM3: parseFloat(volume) || null,
  };
  const warningsFor = (t: TruckOption) => capacityWarnings(t, loadsOf(t.id), draft);
  const selected = trucks.find((t) => t.id === truckId);
  const selectedWarnings = selected ? warningsFor(selected) : [];
  const hasDraft = unit === "FTL" || draft.quantity > 0;

  return (
    <div className="rounded-[18px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-sm)]">
      <div className="p-[18px]">
        <h3 className="mb-[12px] text-[11px] font-bold tracking-wider text-[var(--ink-mute)] uppercase">Loads</h3>

        {loads.length === 0 ? (
          <p className="mb-3 text-[12.5px] text-[var(--ink-mute)]">No loads added yet.</p>
        ) : (
          <ul className="mb-4 flex flex-col gap-1.5">
            {loads.map((l) => {
              const truck = trucks.find((t) => t.id === l.truckId);
              return (
                <li key={l.id} className="flex items-center justify-between gap-3 rounded-[10px] bg-[var(--surface-2)] px-3 py-[7px] text-[12.5px]">
                  <span>
                    <b>{describe(l)}</b>
                    {l.description ? ` · ${l.description}` : ""}
                    <span className="ml-2 font-mono text-[11.5px] text-[var(--ink-mute)]">{truck?.plate ?? "no truck"}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteLoad(l.id, shipmentId)}
                    className="text-[11.5px] font-bold text-[var(--critical)] hover:underline"
                  >
                    Remove
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        {/* existing over-capacity situations */}
        {trucks
          .map((t) => ({ t, w: capacityWarnings(t, loadsOf(t.id), null) }))
          .filter((x) => x.w.length > 0)
          .map(({ t, w }) => (
            <p key={t.id} className="mb-3 rounded-[10px] bg-[var(--serious-wash)] px-3 py-[7px] text-[12px] font-semibold text-[var(--serious)]">
              ⚠ {t.plate}: {w.join(" · ")}
            </p>
          ))}

        <form
          action={async (fd) => {
            await addLoad(shipmentId, fd);
            setQuantity("");
            setWeight("");
            setVolume("");
          }}
          className="flex flex-col gap-2.5 border-t border-[var(--border)] pt-3.5"
        >
          <div className="grid grid-cols-[1.2fr_1fr] gap-2.5">
            <label className="block">
              <span className="mb-[5px] block text-[11.5px] font-bold text-[var(--ink-2)]">Measured in</span>
              <select name="unit" value={unit} onChange={(e) => setUnit(e.target.value as LoadUnit)} className="field">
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
                name="quantity"
                type="number"
                min="0"
                step="any"
                value={unit === "FTL" ? "" : quantity}
                onChange={(e) => setQuantity(e.target.value)}
                disabled={unit === "FTL"}
                required={unit !== "FTL"}
                placeholder={unit === "FTL" ? "—" : "0"}
                className="field"
              />
            </label>
          </div>

          {(unit === "PLT" || unit === "CL" || unit === "M3") && (
            <div className="grid grid-cols-2 gap-2.5">
              {unit !== "M3" && (
                <label className="block">
                  <span className="mb-[5px] block text-[11.5px] font-bold text-[var(--ink-2)]">Volume (m³){unit === "CL" ? "" : ` · default ${PALLET_M3} per pallet`}</span>
                  <input name="volumeM3" type="number" min="0" step="any" value={volume} onChange={(e) => setVolume(e.target.value)} className="field" />
                </label>
              )}
              <label className="block">
                <span className="mb-[5px] block text-[11.5px] font-bold text-[var(--ink-2)]">Weight (kg){unit === "CL" ? " · recommended" : ` · default ${PALLET_KG} per pallet`}</span>
                <input name="weightKg" type="number" min="0" step="any" value={weight} onChange={(e) => setWeight(e.target.value)} className="field" />
              </label>
            </div>
          )}
          {unit === "PLT" && (
            <p className="-mt-1 text-[11px] text-[var(--ink-mute)]">
              If left empty, each Euro pallet (120×80 cm) counts as {PALLET_KG} kg and {PALLET_M3} m³.
            </p>
          )}
          {unit === "FTL" && (
            <p className="-mt-1 text-[11px] text-[var(--ink-mute)]">Full truck load: marks the selected truck as full for this shipment.</p>
          )}
          {unit === "CL" && (
            <p className="-mt-1 text-[11px] text-[var(--ink-mute)]">
              Trucks have no max-colli value: enter weight and/or volume so this load can be checked against capacity.
            </p>
          )}
          {unit === "KG" && (
            <label className="block">
              <span className="mb-[5px] block text-[11.5px] font-bold text-[var(--ink-2)]">Volume (m³) · optional</span>
              <input name="volumeM3" type="number" min="0" step="any" value={volume} onChange={(e) => setVolume(e.target.value)} className="field" />
            </label>
          )}

          <label className="block">
            <span className="mb-[5px] block text-[11.5px] font-bold text-[var(--ink-2)]">Truck</span>
            <select name="truckId" value={truckId} onChange={(e) => setTruckId(e.target.value)} className="field">
              <option value="">No truck</option>
              {trucks.map((t) => {
                const over = hasDraft && warningsFor(t).length > 0;
                const rem = remainingLabel(t, loadsOf(t.id));
                return (
                  <option key={t.id} value={t.id} style={over ? { color: "var(--serious)" } : undefined}>
                    {t.plate}
                    {rem ? ` · ${rem}` : " · no capacity set"}
                    {over ? "  ⚠" : ""}
                  </option>
                );
              })}
            </select>
          </label>
          {hasDraft && selectedWarnings.length > 0 && (
            <p className="rounded-[10px] bg-[var(--serious-wash)] px-3 py-[7px] text-[12px] font-semibold text-[var(--serious)]">
              ⚠ {selectedWarnings.join(" · ")} — you can still save.
            </p>
          )}

          <label className="block">
            <span className="mb-[5px] block text-[11.5px] font-bold text-[var(--ink-2)]">Description · optional</span>
            <input name="description" className="field" placeholder="e.g. Electronics, fragile" />
          </label>

          <div className="flex justify-end">
            <button type="submit" className="rounded-full bg-[var(--accent-fill)] px-[18px] py-[9px] text-[12.5px] font-bold text-white hover:bg-[var(--accent-fill-hover)]">
              Add load
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
