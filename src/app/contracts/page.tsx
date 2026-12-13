import TopBar from "@/components/TopBar";
import { TableWrap, Th, Td } from "@/components/ui";
import StatusPill from "@/components/StatusPill";
import { db } from "@/lib/db";
import { CONTRACT_STATUS, fmtDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ContractsPage() {
  const contracts = await db.contract.findMany({
    include: { customer: true, shipments: true },
    orderBy: { startDate: "desc" },
  });

  return (
    <div className="pb-12">
      <TopBar title="Contracts" />
      <main className="mx-auto max-w-[1520px] px-7 pt-4">
        <TableWrap>
          <thead>
            <tr>
              <Th>Customer</Th>
              <Th>Lane</Th>
              <Th>Rate</Th>
              <Th>Term</Th>
              <Th>Shipments</Th>
              <Th>Status</Th>
            </tr>
          </thead>
          <tbody>
            {contracts.map((c) => (
              <tr key={c.id}>
                <Td className="font-bold">{c.customer.name}</Td>
                <Td>{c.lane}</Td>
                <Td className="font-mono text-[12px]">{c.rate}</Td>
                <Td className="text-[var(--ink-mute)]">
                  {fmtDate(c.startDate, { month: "short", year: "numeric" })} – {fmtDate(c.endDate, { month: "short", year: "numeric" })}
                </Td>
                <Td className="font-mono text-[12px]">{c.shipments.length}</Td>
                <Td>
                  <StatusPill tone={CONTRACT_STATUS[c.status].pill} label={CONTRACT_STATUS[c.status].label} />
                </Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      </main>
    </div>
  );
}
