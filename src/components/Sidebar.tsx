"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/app/authActions";

const NAV = [
  {
    section: "Operate",
    items: [
      { href: "/", label: "Dashboard", icon: "grid" },
      { href: "/shipments", label: "Shipments", icon: "box" },
      { href: "/transportation", label: "Transportation", icon: "truck" },
      { href: "/routes", label: "Route planner", icon: "route" },
    ],
  },
  {
    section: "Manage",
    items: [
      { href: "/employees", label: "Employees", icon: "users" },
      { href: "/customers", label: "Customers", icon: "building" },
      { href: "/tenders", label: "Tenders", icon: "file" },
    ],
  },
  {
    section: "Settings",
    items: [
      { href: "/settings/notifications", label: "WhatsApp", icon: "whatsapp" },
      { href: "/settings/alerts", label: "Alert thresholds", icon: "file" },
    ],
  },
];

const ICONS: Record<string, React.ReactNode> = {
  grid: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="3" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.7" />
      <rect x="13" y="3" width="8" height="5" rx="1.5" stroke="currentColor" strokeWidth="1.7" />
      <rect x="13" y="12" width="8" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.7" />
      <rect x="3" y="15" width="8" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  ),
  box: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
      <path d="M3 8.5 12 4l9 4.5-9 4.5-9-4.5Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M3 8.5V16l9 4.5 9-4.5V8.5" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  ),
  truck: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
      <path d="M2.5 15.5v-7a1 1 0 0 1 1-1h8.5v8h-9.5Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M12 10.5h4.8a1 1 0 0 1 .83.45L19.5 13.8v1.7a1 1 0 0 1-1 1H12" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <circle cx="6.3" cy="16.8" r="1.5" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="16" cy="16.8" r="1.5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  ),
  route: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
      <circle cx="6" cy="6" r="2.3" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="18" cy="18" r="2.3" stroke="currentColor" strokeWidth="1.7" />
      <path d="M8.2 6H15a3 3 0 0 1 3 3v2a3 3 0 0 1-3 3H9a3 3 0 0 0-3 3v.8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeDasharray="2 2.6" />
    </svg>
  ),
  users: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
      <circle cx="9" cy="8" r="3" stroke="currentColor" strokeWidth="1.7" />
      <path d="M3.5 19c.6-3.2 2.9-5 5.5-5s4.9 1.8 5.5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="17" cy="8.5" r="2.3" stroke="currentColor" strokeWidth="1.6" />
      <path d="M15.2 12.3c2.2.2 3.9 1.8 4.3 4.3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  ),
  building: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="4.5" width="18" height="15" rx="2" stroke="currentColor" strokeWidth="1.7" />
      <path d="M3 9.5h18M8 14h3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  ),
  file: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
      <path d="M6 2.8h9l3 3v14.4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V3.8a1 1 0 0 1 1-1Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M8.5 9h7M8.5 12.5h7M8.5 16h4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  ),
  whatsapp: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.5 14.4c-.3-.1-1.7-.8-1.9-.9-.3-.1-.4-.2-.6.1-.2.3-.7.8-.8 1-.2.2-.3.2-.6.1-.3-.1-1.2-.4-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6.1-.1.3-.3.4-.5.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5 0-.1-.6-1.4-.8-2-.2-.5-.5-.4-.6-.4H8.3c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.3 5.2 4.6.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.7-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.1-.3-.2-.6-.3zM12 2a10 10 0 0 0-8.5 15.3L2 22l4.8-1.5A10 10 0 1 0 12 2z"/>
    </svg>
  ),
};

function initials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function Sidebar({
  session,
}: {
  session: { name: string; role: string; username: string } | null;
}) {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 flex h-screen w-[240px] flex-none flex-col gap-[3px] border-r border-[#1c2430] bg-[#0c1119] p-[20px_14px]">
      <div className="flex items-center gap-[9px] px-2 pb-5 pt-1">
        <div className="flex h-[30px] w-[30px] flex-none items-center justify-center rounded-[9px] bg-[#2a5bd6]">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
            <path d="M2 16V7a1 1 0 0 1 1-1h10v10H3a1 1 0 0 1-1-1Z" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M13 10h5.2a1 1 0 0 1 .83.45L21 13.6V16a1 1 0 0 1-1 1h-7" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" />
            <circle cx="7" cy="17.5" r="1.5" fill="#fff" />
            <circle cx="17.5" cy="17.5" r="1.5" fill="#fff" />
          </svg>
        </div>
        <span className="font-display text-[16.5px] font-bold tracking-tight text-[#eef2f7]">Trunkline</span>
      </div>

      {NAV.map((group) => (
        <div key={group.section}>
          <div className="px-[10px] pb-[6px] pt-[14px] text-[10.5px] font-bold tracking-[0.09em] text-[#5c6b7d] uppercase">
            {group.section}
          </div>
          {group.items.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex w-full items-center gap-[10px] rounded-xl px-[11px] py-[9px] text-[13.5px] font-semibold transition-colors ${
                  active ? "bg-[#15233c] text-[#6fa8ff]" : "text-[#c7cfda] hover:bg-[#161d27] hover:text-[#eef2f7]"
                }`}
              >
                {ICONS[item.icon]}
                {item.label}
              </Link>
            );
          })}
        </div>
      ))}

      {/* User card + logout */}
      {session && (
        <div className="mt-auto border-t border-[#1c2430] pt-3">
          <div className="flex items-center gap-[9px] px-[10px] pb-2.5">
            <div className="flex h-[32px] w-[32px] flex-none items-center justify-center rounded-full bg-[#15233c] text-[12.5px] font-bold text-[#6fa8ff]">
              {initials(session.name)}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[13px] font-bold text-[#eef2f7]">{session.name}</div>
              <div className="flex items-center gap-[5px] text-[11.5px] text-[#73808f]">
                <span className="h-[6px] w-[6px] flex-none animate-pulse rounded-full bg-[#2fbf3f]" />
                {session.role.charAt(0) + session.role.slice(1).toLowerCase()} · on duty
              </div>
            </div>
          </div>
          <form action={logoutAction}>
            <button
              type="submit"
              className="flex w-full items-center gap-[8px] rounded-xl px-[11px] py-[8px] text-[12.5px] font-semibold text-[#8a97ab] transition-colors hover:bg-[#161d27] hover:text-[#eef2f7]"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                <polyline points="16 17 21 12 16 7"/>
                <line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
              Sign out
            </button>
          </form>
        </div>
      )}
    </aside>
  );
}
