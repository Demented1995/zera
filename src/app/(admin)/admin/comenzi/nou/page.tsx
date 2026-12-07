import Link from "next/link";
import { redirect } from "next/navigation";

import { PageHeader } from "@/components/admin/page-header";
import { NewOrderForm } from "@/components/orders/new-order-form";
import { requireStaffSession } from "@/lib/auth/guards";
import { canManageOrders } from "@/modules/orders/permissions";

export const metadata = {
  title: "Comandă nouă",
};

export default async function ComandaNouaPage() {
  const session = await requireStaffSession();
  if (!canManageOrders(session.user.role)) {
    redirect("/admin");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Comandă nouă"
        description="Numărul se dă la salvare. Oglinda se adaugă după, din comanda creată. Clientul nu intră automat în registru."
        actions={
          <Link href="/admin/comenzi" className="text-sm underline-offset-2 hover:underline">
            Înapoi la comenzi
          </Link>
        }
      />
      <NewOrderForm />
    </div>
  );
}
