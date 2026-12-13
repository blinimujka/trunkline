import TopBar from "@/components/TopBar";
import { GhostLink } from "@/components/ui";
import { createCustomer } from "@/app/actions";
import CustomerForm from "../CustomerForm";

export default function NewCustomerPage() {
  return (
    <div className="pb-12">
      <TopBar title="New customer" actions={<GhostLink href="/customers">Cancel</GhostLink>} />
      <main className="mx-auto max-w-[520px] px-7 pt-4">
        <CustomerForm action={createCustomer} submitLabel="Create customer" />
      </main>
    </div>
  );
}
