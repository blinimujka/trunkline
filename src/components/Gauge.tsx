export default function Gauge({ pct, sub, delta }: { pct: number; sub: string; delta?: string }) {
  const clamped = Math.max(0, Math.min(100, pct));
  return (
    <div className="flex flex-col items-center pt-1">
      <svg width={220} height={130} viewBox="0 0 200 110">
        <path d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke="var(--surface-2)" strokeWidth={16} strokeLinecap="round" pathLength={100} />
        <path
          d="M20 100 A80 80 0 0 1 180 100"
          fill="none"
          stroke="var(--accent)"
          strokeWidth={16}
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray={`${clamped} 100`}
        />
      </svg>
      <div className="-mt-[46px] font-display text-[24px] font-extrabold">{Math.round(clamped)}%</div>
      <div className="mt-[2px] text-[11px] font-semibold text-[var(--ink-mute)]">{sub}</div>
      {delta && <div className="mt-[6px] text-[11.5px] font-bold text-[var(--good)]">{delta}</div>}
    </div>
  );
}
