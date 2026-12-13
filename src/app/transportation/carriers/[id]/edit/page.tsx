import { notFound } from "next/navigation";
import TopBar from "@/components/TopBar";
import { GhostLink, Panel } from "@/components/ui";
import { FieldStyles, SubmitButton } from "@/components/form";
import DeleteSection from "@/components/DeleteSection";
import CarrierFormFields from "../../CarrierFormFields";
import { db } from "@/lib/db";
import { updateCarrier, deleteCarrier } from "@/app/actions";

export const dynamic = "force-dynamic";

export default async function EditCarrierPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const carrier = await db.carrier.findUnique({ where: { id } });
  if (!carrier) notFound();

  return (
    <div className="pb-12">
      <TopBar eyebrow="Transportation" title={`Edit ${carrier.name}`} actions={<GhostLink href="/transportation?tab=carriers">Cancel</GhostLink>} />
      <main className="mx-auto flex max-w-[560px] flex-col gap-4 px-7 pt-4">
        <Panel>
          <form action={updateCarrier.bind(null, id)} className="flex flex-col gap-3 p-[20px]">
            <CarrierFormFields carrier={carrier} />
            <SubmitButton>Save changes</SubmitButton>
          </form>
          <FieldStyles />
        </Panel>

        <DeleteSection
          title="Delete carrier"
          description="Permanently remove this carrier. Shipments already assigned to them will keep the record but lose the link."
          confirmText={`Delete carrier "${carrier.name}"? This cannot be undone.`}
          action={deleteCarrier.bind(null, id)}
        />
      </main>
    </div>
  );
}
