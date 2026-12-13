import Link from "next/link";
import TopBar from "@/components/TopBar";
import { TableWrap, Th, Td } from "@/components/ui";
import StatusPill from "@/components/StatusPill";
import { db } from "@/lib/db";
import { EMPLOYEE_STATUS } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function EmployeesPage() {
  const employees = await db.employee.findMany({ include: { trucks: true }, orderBy: { name: "asc" } });

  return (
    <div className="pb-12">
      <TopBar title="Employees" />
      <main className="mx-auto max-w-[1520px] px-7 pt-4">
        <TableWrap>
          <thead>
            <tr>
              <Th>Name</Th>
              <Th>Role</Th>
              <Th>Assigned to</Th>
              <Th>Phone</Th>
              <Th>Status</Th>
              <Th>{""}</Th>
            </tr>
          </thead>
          <tbody>
            {employees.map((e) => (
              <tr key={e.id}>
                <Td className="font-bold">{e.name}</Td>
                <Td>{e.role}</Td>
                <Td className="text-[var(--ink-mute)]">{e.trucks[0]?.plate ?? (e.role === "Dispatcher" ? "Dispatch desk" : "—")}</Td>
                <Td className="font-mono text-[12px]">{e.phone ?? "—"}</Td>
                <Td>
                  <StatusPill tone={EMPLOYEE_STATUS[e.status].pill} label={EMPLOYEE_STATUS[e.status].label} />
                </Td>
                <Td className="text-right">
                  <Link href={`/employees/${e.id}/edit`} className="text-[12px] font-bold text-[var(--accent)] hover:underline">
                    Edit
                  </Link>
                </Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      </main>
    </div>
  );
}
