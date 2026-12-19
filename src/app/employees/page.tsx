import Link from "next/link";
import TopBar from "@/components/TopBar";
import { TableWrap, Th, Td } from "@/components/ui";
import { db } from "@/lib/db";
import StatusPill from "@/components/StatusPill";
import { FilterChip } from "@/components/ui";
import { EMPLOYEE_STATUS, fmtDate } from "@/lib/format";
import { SEVERITY_META, dueText, getEmployeeExpiries, getThresholds, severityOf } from "@/lib/alerts";

const WINDOWS = [
  { key: "1", label: "1 month", months: 1 },
  { key: "3", label: "3 months", months: 3 },
  { key: "6", label: "6 months", months: 6 },
] as const;

export const dynamic = "force-dynamic";

export default async function EmployeesPage({ searchParams }: { searchParams: Promise<{ expiring?: string }> }) {
  const { expiring = "all" } = await searchParams;
  const win = WINDOWS.find((w) => w.key === expiring) ?? null; // "all" (default) = no filter
  const [thresholds, withDocs, trucks] = await Promise.all([getThresholds(), getEmployeeExpiries(), db.truck.findMany({ select: { driverId: true, plate: true } })]);

  const limit = win ? new Date() : null;
  limit?.setMonth(limit.getMonth() + win!.months);

  const employees = withDocs
    .map(({ employee, docs }) => ({
      ...employee,
      plate: trucks.find((t) => t.driverId === employee.id)?.plate,
      earliest: [...docs].sort((a, b) => a.expiryDate.getTime() - b.expiryDate.getTime())[0] ?? null,
    }))
    // "Documents expiring within N months" also keeps documents that have already expired
    .filter((e) => !limit || (e.earliest && e.earliest.expiryDate <= limit));

  return (
    <div className="pb-12">
      <TopBar title="Employees" />
      <main className="mx-auto max-w-[1520px] px-7 pt-4">
        <div className="mb-3.5 flex flex-wrap items-center gap-2.5">
          <span className="text-[12.5px] font-bold text-[var(--ink-2)]">Documents expiring within</span>
          {WINDOWS.map((w) => (
            <FilterChip key={w.key} href={`/employees?expiring=${w.key}`} active={win?.key === w.key}>
              {w.label}
            </FilterChip>
          ))}
          <FilterChip href="/employees?expiring=all" active={!win}>
            All employees
          </FilterChip>
        </div>
        <TableWrap>
          <thead>
            <tr>
              <Th>Name</Th>
              <Th>Role</Th>
              <Th>Assigned to</Th>
              <Th>Phone</Th>
              <Th>Earliest expiry</Th>
              <Th>Status</Th>
              <Th>{""}</Th>
            </tr>
          </thead>
          <tbody>
            {employees.map((e) => (
              <tr key={e.id}>
                <Td className="font-bold">{e.name}</Td>
                <Td>{e.role}</Td>
                <Td className="text-[var(--ink-mute)]">{e.plate ?? (e.role === "Dispatcher" ? "Dispatch desk" : "—")}</Td>
                <Td className="font-mono text-[12px]">{e.phone ?? "—"}</Td>
                <Td>
                  {e.earliest ? (
                    (() => {
                      const sv = severityOf(e.earliest.expiryDate, thresholds);
                      return (
                        <span className="font-semibold" style={{ color: sv ? SEVERITY_META[sv].color : "var(--ink-2)" }}>
                          {fmtDate(e.earliest.expiryDate, { month: "short", day: "numeric", year: "numeric" })}
                          <span className="block text-[11px] font-normal text-[var(--ink-mute)]">
                            {e.earliest.label} · {dueText(e.earliest.expiryDate)}
                          </span>
                        </span>
                      );
                    })()
                  ) : (
                    <span className="text-[var(--ink-mute)]">—</span>
                  )}
                </Td>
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
            {employees.length === 0 && (
              <tr>
                <Td colSpan={7} className="py-8 text-center text-[var(--ink-mute)]">
                  No employees have documents expiring within {win?.label}.{" "}
                  <Link href="/employees?expiring=all" className="text-[var(--accent)] underline">
                    Show all employees
                  </Link>
                </Td>
              </tr>
            )}
          </tbody>
        </TableWrap>
      </main>
    </div>
  );
}
