import TopBar from "@/components/TopBar";
import RoutePlanner from "@/components/RoutePlanner";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function RoutesPage() {
  const trucks = await db.truck.findMany({
    where: { status: { in: ["ACTIVE", "IDLE"] } },
    include: { driver: true },
    orderBy: { plate: "asc" },
  });

  return (
    <div className="pb-12">
      <TopBar title="Route planner" />
      <main className="mx-auto max-w-[1520px] px-7 pt-4">
        <RoutePlanner
          trucks={trucks.map((t) => ({ id: t.id, plate: t.plate, model: t.model, driverId: t.driverId, driverName: t.driver?.name ?? null }))}
        />
      </main>
    </div>
  );
}
