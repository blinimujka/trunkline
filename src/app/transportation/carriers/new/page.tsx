import TopBar from "@/components/TopBar";
import { GhostLink, Panel } from "@/components/ui";
import { FieldStyles, SubmitButton } from "@/components/form";
import CarrierFormFields from "../CarrierFormFields";
import { createCarrier } from "@/app/actions";

export const metadata = { title: "New carrier · Trunkline" };

export default function NewCarrierPage() {
  return (
    <div className="pb-12">
      <TopBar eyebrow="Transportation" title="New third-party carrier" actions={<GhostLink href="/transportation?tab=carriers">Cancel</GhostLink>} />
      <main className="mx-auto max-w-[560px] px-7 pt-4">
        <Panel>
          <form action={createCarrier} className="flex flex-col gap-3 p-[20px]">
            <CarrierFormFields />
            <SubmitButton>Add carrier</SubmitButton>
          </form>
          <FieldStyles />
        </Panel>
      </main>
    </div>
  );
}
