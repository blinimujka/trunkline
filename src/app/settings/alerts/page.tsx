import TopBar from "@/components/TopBar";
import { Panel } from "@/components/ui";
import { Field, FieldStyles, SubmitButton } from "@/components/form";
import { getThresholds } from "@/lib/alerts";
import { saveAlertSettings } from "@/app/actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Alert thresholds · Trunkline" };

export default async function AlertSettingsPage() {
  const t = await getThresholds();
  return (
    <div className="pb-12">
      <TopBar eyebrow="Settings" title="Alert thresholds" />
      <main className="mx-auto flex max-w-[520px] flex-col gap-4 px-7 pt-4">
        <Panel>
          <form action={saveAlertSettings} className="flex flex-col gap-3 p-[20px]">
            <p className="text-[12.5px] text-[var(--ink-2)]">
              Documents are <b style={{ color: "var(--critical)" }}>expired</b> (red) once their date has passed,{" "}
              <b style={{ color: "var(--serious)" }}>urgent</b> (orange) and <b style={{ color: "var(--warning)" }}>due soon</b> (yellow) inside the windows below.
              This applies to vehicle and employee documents, the fleet compliance button, the Employees list and the Dashboard.
            </p>
            <div className="grid grid-cols-2 gap-[10px]">
              <Field label="Urgent: due within (days)">
                <input name="urgentDays" type="number" min={0} defaultValue={t.urgentDays} className="field" />
              </Field>
              <Field label="Due soon: within (days)">
                <input name="soonDays" type="number" min={0} defaultValue={t.soonDays} className="field" />
              </Field>
            </div>
            <SubmitButton>Save thresholds</SubmitButton>
          </form>
          <FieldStyles />
        </Panel>
      </main>
    </div>
  );
}
