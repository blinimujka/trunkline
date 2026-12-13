import Link from "next/link";

export function Panel({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={`rounded-[18px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-sm)] ${className}`}>
      {children}
    </div>
  );
}

export function PanelHead({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="px-[18px] pt-[16px] pb-[2px]">
      <h2 className="text-[14.5px] font-bold">{title}</h2>
      {sub && <div className="mt-[2px] text-[11.5px] font-medium text-[var(--ink-mute)]">{sub}</div>}
    </div>
  );
}

export function PrimaryLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-[6px] rounded-full bg-[var(--accent-fill)] px-[18px] py-[10px] text-[12.5px] font-bold text-[var(--accent-ink)] hover:bg-[var(--accent-fill-hover)]"
    >
      {children}
    </Link>
  );
}

export function GhostLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-[16px] py-[9px] text-[12.5px] font-bold text-[var(--ink)] hover:bg-[var(--surface-2)]"
    >
      {children}
    </Link>
  );
}

export function FilterChip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className={`rounded-full border px-[14px] py-[7px] text-[12px] font-bold ${
        active
          ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
          : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink-2)] hover:bg-[var(--surface-2)]"
      }`}
    >
      {children}
    </Link>
  );
}

export function TableWrap({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-[18px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-sm)]">
      <table className="w-full min-w-[720px] border-collapse">{children}</table>
    </div>
  );
}

export function Th({ children }: { children: React.ReactNode }) {
  return (
    <th className="whitespace-nowrap border-b border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-left text-[10.5px] font-bold tracking-wider text-[var(--ink-mute)] uppercase first:rounded-tl-[18px] last:rounded-tr-[18px]">
      {children}
    </th>
  );
}

export function Td({ children, className = "", colSpan }: { children: React.ReactNode; className?: string; colSpan?: number }) {
  return <td colSpan={colSpan} className={`border-b border-[var(--border)] px-4 py-3 text-[13px] ${className}`}>{children}</td>;
}
