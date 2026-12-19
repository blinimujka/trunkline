import TopBar from "@/components/TopBar";
import Link from "next/link";
import { PrimaryLink, TableWrap, Th, Td } from "@/components/ui";
import StatusPill from "@/components/StatusPill";
import { db } from "@/lib/db";
import { CUSTOMER_STATUS, fmtDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function CustomersPage() {
  const customers = await db.customer.findMany({
    include: { shipments: { select: { status: true } } },
    orderBy: { name: "asc" },
  });

  return (
    <div className="pb-12">
      <TopBar title="Customers" actions={<PrimaryLink href="/customers/new">+ New customer</PrimaryLink>} />
      <main className="mx-auto max-w-[1520px] px-7 pt-4">
        <TableWrap>
          <thead>
            <tr>
              <Th>Customer</Th>
              <Th>Contact</Th>
              <Th>Phone / email</Th>
              <Th>Current shipments</Th>
              <Th>All shipments</Th>
              <Th>Customer since</Th>
              <Th>Status</Th>
              <Th>{""}</Th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c.id}>
                <Td className="font-bold">{c.name}</Td>
                <Td>{c.contactName ?? "—"}</Td>
                <Td>
                  <div>{c.phone ?? "—"}</div>
                  <div className="mt-[1px] text-[11px] text-[var(--ink-mute)]">{c.email ?? ""}</div>
                </Td>
                <Td className="font-mono text-[12px]">
                  <Link href={`/shipments?customer=${c.id}&status=current`} className="font-bold text-[var(--accent)] hover:underline">
                    {c.shipments.filter((s) => s.status !== "DELIVERED" && s.status !== "CANCELLED").length}
                  </Link>
                </Td>
                <Td className="font-mono text-[12px]">
                  <Link href={`/shipments?customer=${c.id}`} className="font-bold text-[var(--accent)] hover:underline">
                    {c.shipments.length}
                  </Link>
                </Td>
                <Td className="text-[var(--ink-mute)]">{fmtDate(c.since, { year: "numeric" })}</Td>
                <Td>
                  <StatusPill tone={CUSTOMER_STATUS[c.status].pill} label={CUSTOMER_STATUS[c.status].label} />
                </Td>
                <Td className="text-right">
                  <div className="flex items-center justify-end gap-3">
                    <Link
                      href={`/shipments?customer=${c.id}`}
                      className="whitespace-nowrap text-[12px] font-bold text-[var(--ink-2)] hover:text-[var(--accent)] hover:underline"
                    >
                      View shipments →
                    </Link>
                    <Link href={`/customers/${c.id}/edit`} className="text-[12px] font-bold text-[var(--accent)] hover:underline">
                      Edit
                    </Link>
                  </div>
                </Td>
              </tr>
            ))}
            {customers.length === 0 && (
              <tr>
                <Td className="text-center text-[var(--ink-mute)]" colSpan={8}>
                  No customers yet.
                </Td>
              </tr>
            )}
          </tbody>
        </TableWrap>
      </main>
    </div>
  );
}
