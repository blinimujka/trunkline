"use client";

import { useEffect, useState } from "react";

/** Checkbox that reveals its children when ticked (e.g. "Refrigerated" -> ATP / FRC rows). Hidden inputs still submit; the server ignores them. */
export function RefrigeratedToggle({ defaultChecked, children }: { defaultChecked: boolean; children: React.ReactNode }) {
  const [on, setOn] = useState(defaultChecked);
  return (
    <>
      <label className="flex items-center gap-2 text-[12.5px] font-bold text-[var(--ink-2)]">
        <input type="checkbox" name="refrigerated" defaultChecked={defaultChecked} onChange={(e) => setOn(e.target.checked)} />
        Refrigerated truck
      </label>
      <div className={on ? "contents" : "hidden"}>{children}</div>
    </>
  );
}

/** Shows its children only while the form's `role` input says "Driver". */
export function DriverOnly({ defaultRole, children }: { defaultRole: string; children: React.ReactNode }) {
  const [role, setRole] = useState(defaultRole);
  useEffect(() => {
    const input = document.querySelector<HTMLInputElement>('form input[name="role"]');
    if (!input) return;
    const onInput = () => setRole(input.value);
    input.addEventListener("input", onInput);
    return () => input.removeEventListener("input", onInput);
  }, []);
  return <div className={role.trim().toLowerCase() === "driver" ? "contents" : "hidden"}>{children}</div>;
}
