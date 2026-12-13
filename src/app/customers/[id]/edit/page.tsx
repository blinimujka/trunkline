import { notFound } from "next/navigation";
import TopBar from "@/components/TopBar";
import { GhostLink } from "@/components/ui";
import DeleteSection from "@/components/DeleteSection";
import { db } from "@/lib/db";
import { deleteCustomer, updateCustomer } from "@/app/actions";
import CustomerForm from "../../CustomerForm";

export const dynamic = "force-dynamic";

export default async function EditCustomerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const customer = await db.customer.findUnique({
    where: { id },
    include: { _count: { select: { shipments: true, contracts: true } } },
  });
  if (!customer) notFound();

  const { shipments, contracts } = customer._count;
  const canDelete = shipments === 0 && contracts === 0;

  return (
    <div className="pb-12">
      <TopBar eyebrow="Customers" title={customer.name} actions={<GhostLink href="/customers">Cancel</GhostLink>} />
      <main className="mx-auto flex max-w-[520px] flex-col gap-4 px-7 pt-4">
        <CustomerForm action={updateCustomer.bind(null, customer.id)} customer={customer} submitLabel="Save changes" />

        <DeleteSection
          title="Delete customer"
          description={
            canDelete
              ? "Permanently remove this customer."
              : `Has ${shipments} shipment(s) and ${contracts} contract(s). Set status to Inactive instead.`
          }
          confirmText={`Delete ${customer.name}? This cannot be undone.`}
          action={canDelete ? deleteCustomer.bind(null, customer.id) : undefined}
        />
      </main>
    </div>
  );
}
