import { ActivityBoard } from "@/components/admin/activity-board";
import { PageHeader } from "@/components/admin/page-header";
import { loadAdminDashboard } from "@/modules/orders/dashboard";

export const metadata = {
  title: "Dashboard",
};

export default async function AdminDashboardPage() {
  const dashboard = await loadAdminDashboard();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Cifrele lunii sunt ale comenzilor din producție. Fiecare stare deschide lista filtrată."
      />
      <ActivityBoard dashboard={dashboard} />
    </div>
  );
}
