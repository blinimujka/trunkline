const PILL_STYLES: Record<string, string> = {
  good: "bg-[var(--good-wash)] [&_svg]:text-[var(--good)]",
  transit: "bg-[var(--accent-wash)] [&_svg]:text-[var(--accent)]",
  warning: "bg-[var(--warning-wash)] [&_svg]:text-[var(--warning)]",
  serious: "bg-[var(--serious-wash)] [&_svg]:text-[var(--serious)]",
  critical: "bg-[var(--critical-wash)] [&_svg]:text-[var(--critical)]",
  neutral: "bg-[var(--surface-2)] [&_svg]:text-[var(--ink-mute)]",
};

const ICONS: Record<string, React.ReactNode> = {
  good: (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
      <path d="M4 12.5 9.5 18 20 6" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  transit: (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
      <path d="M2.5 15.5v-7a1 1 0 0 1 1-1h8.5v8h-9.5Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M12 10.5h4.8a1 1 0 0 1 .83.45L19.5 13.8v1.7a1 1 0 0 1-1 1H12" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  ),
  warning: (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
      <path d="M12 4 21.5 20H2.5L12 4Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M12 10.5v4M12 17h.01" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  ),
  serious: (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="2" />
      <path d="M12 7.5v6M12 16.5h.01" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  ),
  critical: (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="2" />
      <path d="M9 9l6 6M15 9l-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
  neutral: (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="2" />
      <path d="M12 7.5V12l3 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
};

export default function StatusPill({ tone, label }: { tone: string; label: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full py-[3px] pl-[7px] pr-[9px] text-[11px] font-bold whitespace-nowrap text-[var(--ink)] ${PILL_STYLES[tone] ?? PILL_STYLES.neutral}`}
    >
      {ICONS[tone] ?? ICONS.neutral}
      {label}
    </span>
  );
}
