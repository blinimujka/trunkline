export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-[5px] block text-[11.5px] font-bold text-[var(--ink-2)]">{label}</span>
      {children}
    </label>
  );
}

export function FieldStyles() {
  return (
    <style>{`.field{width:100%;padding:9px 11px;border-radius:10px;border:1px solid var(--border);background:var(--surface-2);color:var(--ink);font-size:13px;}`}</style>
  );
}

export function SubmitButton({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-1 flex justify-end gap-2">
      <button
        type="submit"
        className="rounded-full bg-[var(--accent-fill)] px-[18px] py-[10px] text-[12.5px] font-bold text-white hover:bg-[var(--accent-fill-hover)]"
      >
        {children}
      </button>
    </div>
  );
}

/** Date -> "YYYY-MM-DD" for <input type="date">. */
export function toDateInput(d: Date | null | undefined) {
  if (!d) return "";
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Date -> "YYYY-MM-DDTHH:mm" (local time) for <input type="datetime-local">. */
export function toDateTimeInput(d: Date | null | undefined) {
  if (!d) return "";
  const p = (n: number) => String(n).padStart(2, "0");
  return `${toDateInput(d)}T${p(d.getHours())}:${p(d.getMinutes())}`;
}
