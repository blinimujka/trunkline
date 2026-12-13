import { HUBS, STATIC_LANES, hubLabel } from "@/lib/hubs";

export default function FleetMap({ activeLanes }: { activeLanes: { from: string; to: string; risk?: boolean }[] }) {
  const activeKeySet = new Set(activeLanes.map((l) => `${l.from}|${l.to}`));

  return (
    <div className="relative">
      <svg viewBox="0 0 640 260" className="block h-[230px] w-full" role="img" aria-label="Schematic map of active truck routes">
        {STATIC_LANES.map(([a, b]) => {
          const active = activeKeySet.has(`${a}|${b}`) || activeKeySet.has(`${b}|${a}`);
          const lane = activeLanes.find((l) => (l.from === a && l.to === b) || (l.from === b && l.to === a));
          const [x1, y1] = HUBS[a];
          const [x2, y2] = HUBS[b];
          return (
            <path
              key={`${a}-${b}`}
              d={`M${x1},${y1} L${x2},${y2}`}
              fill="none"
              stroke={active ? (lane?.risk ? "var(--warning)" : "var(--accent)") : "var(--border-strong)"}
              strokeWidth={active ? 2.3 : 1.6}
              strokeDasharray={active ? "0" : "3,5"}
              opacity={active ? 0.9 : 0.6}
            />
          );
        })}
        {Object.entries(HUBS).map(([name, [x, y]]) => (
          <g key={name}>
            <circle cx={x} cy={y} r={4.5} fill="var(--surface)" stroke="var(--ink-mute)" strokeWidth={1.8} />
            <text x={x} y={y - 11} textAnchor="middle" fontFamily="var(--font-sans)" fontSize={11} fontWeight={700} fill="var(--ink-2)">
              {hubLabel(name)}
            </text>
          </g>
        ))}
        {activeLanes.map((l, i) => {
          if (!(l.from in HUBS) || !(l.to in HUBS)) return null;
          const [x1, y1] = HUBS[l.from];
          const [x2, y2] = HUBS[l.to];
          return (
            <g key={i} style={{ offsetPath: `path('M${x1},${y1} L${x2},${y2}')`, animation: `moveAlong${i} ${6 + (i % 3)}s ease-in-out infinite alternate` }}>
              <circle r={6.5} fill={l.risk ? "var(--warning)" : "var(--accent)"} />
              <circle r={6.5} fill={l.risk ? "var(--warning)" : "var(--accent)"} opacity={0.35}>
                <animate attributeName="r" values="6.5;11;6.5" dur="2.4s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.35;0;0.35" dur="2.4s" repeatCount="indefinite" />
              </circle>
            </g>
          );
        })}
      </svg>
      <style>
        {activeLanes
          .map((_, i) => `@keyframes moveAlong${i}{from{offset-distance:4%;}to{offset-distance:96%;}}`)
          .join("\n")}
      </style>
    </div>
  );
}
