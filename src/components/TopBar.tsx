import ThemeToggle from "./ThemeToggle";

export default function TopBar({
  eyebrow,
  title,
  actions,
}: {
  eyebrow?: string;
  title: string;
  actions?: React.ReactNode;
}) {
  return (
    <header className="flex items-center gap-[14px] px-[28px] pt-[20px]">
      <div>
        {eyebrow && <div className="text-[13px] font-semibold text-[var(--ink-mute)]">{eyebrow}</div>}
        <h1 className="mt-[1px] text-[25px] font-extrabold tracking-tight">{title}</h1>
      </div>
      <div className="flex-1" />
      <input
        placeholder="Search…"
        className="w-[220px] rounded-full border border-[var(--border)] bg-[var(--surface)] px-[14px] py-[9px] text-[12.5px] text-[var(--ink)] placeholder:text-[var(--ink-mute)]"
      />
      <ThemeToggle />
      {actions}
    </header>
  );
}
