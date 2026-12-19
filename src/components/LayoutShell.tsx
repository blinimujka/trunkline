"use client";

import { usePathname } from "next/navigation";
import Sidebar from "@/components/Sidebar";

export default function LayoutShell({
  children,
  session,
}: {
  children: React.ReactNode;
  session: { name: string; role: string; username: string } | null;
}) {
  const pathname = usePathname();
  const isAuthPage = pathname?.startsWith("/login");

  if (isAuthPage) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar session={session} />
      <div className="min-w-0 flex-1">
        {children}
      </div>
    </div>
  );
}
