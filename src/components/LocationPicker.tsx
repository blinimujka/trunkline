"use client";

import { useEffect, useId, useRef, useState } from "react";
import { COUNTRIES } from "@/lib/countries";

/**
 * Country (searchable dropdown, fixed list) + city (free text) + ZIP (optional).
 * Submits `${name}Country`, `${name}City`, `${name}Zip`.
 * `legacyText` = old free-text place of an existing shipment: leaving the fields empty keeps it.
 */
export default function LocationPicker({
  name,
  label,
  defaultCountry = "",
  defaultCity = "",
  defaultZip = "",
  legacyText,
}: {
  name: string;
  label: string;
  defaultCountry?: string;
  defaultCity?: string;
  defaultZip?: string;
  legacyText?: string;
}) {
  const nameOf = (code: string) => COUNTRIES.find((c) => c.code === code)?.name ?? "";
  const [country, setCountry] = useState(defaultCountry);
  const [text, setText] = useState(nameOf(defaultCountry));
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();

  const q = text.trim().toLowerCase();
  const options = COUNTRIES.filter((c) => !q || c.name.toLowerCase().includes(q) || c.code.toLowerCase() === q);

  // Typed text that isn't a pick from the list blocks submit.
  useEffect(() => {
    inputRef.current?.setCustomValidity(text && !country ? "Pick a country from the list" : "");
  }, [text, country]);

  function pick(code: string) {
    setCountry(code);
    setText(nameOf(code));
    setOpen(false);
  }

  return (
    <fieldset className="block min-w-0">
      <legend className="mb-[5px] block text-[11.5px] font-bold text-[var(--ink-2)]">{label}</legend>
      <div className="flex flex-col gap-[6px]">
        <div className="relative">
          <input
            ref={inputRef}
            className="field"
            value={text}
            placeholder="Country"
            required={!legacyText}
            autoComplete="off"
            role="combobox"
            aria-expanded={open}
            aria-controls={listId}
            onChange={(e) => {
              setText(e.target.value);
              setCountry("");
              setActive(0);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onBlur={() => setOpen(false)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setOpen(true);
                setActive((a) => Math.min(a + 1, options.length - 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => Math.max(a - 1, 0));
              } else if (e.key === "Enter" && open && options[active]) {
                e.preventDefault();
                pick(options[active].code);
              } else if (e.key === "Escape") {
                setOpen(false);
              }
            }}
          />
          {open && (
            <ul
              id={listId}
              role="listbox"
              className="absolute z-30 mt-1 max-h-[240px] w-full overflow-auto rounded-[10px] border border-[var(--border)] bg-[var(--surface)] py-1 text-[13px] shadow-[var(--shadow-sm)]"
            >
              {options.map((o, i) => (
                <li
                  key={o.code}
                  role="option"
                  aria-selected={i === active}
                  // mousedown (not click) so the input's blur doesn't close the list first
                  onMouseDown={(e) => {
                    e.preventDefault();
                    pick(o.code);
                  }}
                  onMouseEnter={() => setActive(i)}
                  className={`cursor-pointer px-3 py-[6px] ${i === active ? "bg-[var(--accent-wash)] text-[var(--accent)]" : ""}`}
                >
                  {o.name}
                </li>
              ))}
              {options.length === 0 && <li className="px-3 py-[6px] text-[var(--ink-mute)]">No match in the list</li>}
            </ul>
          )}
        </div>
        <div className="grid grid-cols-[1fr_96px] gap-[6px]">
          <input name={`${name}City`} defaultValue={defaultCity} required={!legacyText} placeholder="City" className="field" />
          <input name={`${name}Zip`} defaultValue={defaultZip} placeholder="ZIP (optional)" className="field" />
        </div>
      </div>
      {legacyText && !defaultCity && <p className="mt-1 text-[11px] text-[var(--ink-mute)]">Current: {legacyText}. Fill in to change it.</p>}
      <input type="hidden" name={`${name}Country`} value={country} />
    </fieldset>
  );
}
