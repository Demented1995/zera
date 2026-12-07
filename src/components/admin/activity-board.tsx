import Link from "next/link";
import type { MirrorStatus } from "@prisma/client";
import { CircleDollarSign, ClipboardList, Package, Receipt } from "lucide-react";

import type { AdminDashboard } from "@/modules/orders/dashboard";
import { formatMdl, MIRROR_STATUS_LABEL } from "@/modules/orders/public";

const numberFormat = new Intl.NumberFormat("ro-RO");

const METRICS = [
  {
    key: "turnover",
    label: "Cifra de afaceri",
    icon: CircleDollarSign,
    className: "bg-[#8d9399] text-white",
  },
  {
    key: "orders",
    label: "Comenzi",
    icon: ClipboardList,
    className: "bg-[#e15b64] text-white",
  },
  {
    key: "items",
    label: "Oglinzi",
    icon: Package,
    className: "bg-[#1aa3a8] text-white",
  },
  {
    key: "average",
    label: "Preț mediu",
    icon: Receipt,
    className: "bg-[#6a46d6] text-white",
  },
] as const;

const STATES: Array<{
  status: MirrorStatus;
  className: string;
}> = [
  { status: "WAITING", className: "bg-[#f3b4b4] text-[#3b2424]" },
  { status: "TO_START", className: "bg-[#e23b3b] text-white" },
  { status: "ORDERED", className: "bg-[#c6ef63] text-[#24300a]" },
  { status: "PREPARATION", className: "bg-[#7eb6ff] text-[#10233f]" },
  { status: "SPEC_SENT", className: "bg-[#5b7cfa] text-white" },
  { status: "ASSEMBLY_QUEUE", className: "bg-[#f0a202] text-[#3b2800]" },
  { status: "SENT_TO_SANDBLAST", className: "bg-[#7a45e6] text-white" },
  { status: "ASSEMBLED", className: "bg-[#f0d000] text-[#3b3200]" },
  { status: "CLOSED_SUCCESS", className: "bg-[#1f9d55] text-white" },
  { status: "BRAK", className: "bg-[#c81e1e] text-white" },
  { status: "REFUSED", className: "bg-[#ff3b30] text-white" },
];

function metricValue(dashboard: AdminDashboard, key: (typeof METRICS)[number]["key"]): string {
  if (key === "turnover") {
    return formatMdl(dashboard.turnover);
  }
  if (key === "average") {
    return formatMdl(dashboard.average);
  }
  if (key === "orders") {
    return numberFormat.format(dashboard.orders);
  }
  return numberFormat.format(dashboard.items);
}

export function ActivityBoard({ dashboard }: { dashboard: AdminDashboard }) {
  return (
    <div className="space-y-8">
      <section aria-label="Activitatea lunii" className="space-y-3">
        <h2 className="text-sm font-medium text-foreground">
          Activitate în {dashboard.label}
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {METRICS.map((metric) => {
            const Icon = metric.icon;
            return (
              <div
                key={metric.key}
                className={`flex min-h-28 items-center gap-4 rounded-md px-4 py-4 ${metric.className}`}
              >
                <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-white/20">
                  <Icon className="size-6" aria-hidden />
                </span>
                <span>
                  <span className="block text-sm font-medium">{metric.label}</span>
                  <span className="mt-1 block text-3xl font-semibold tracking-tight">
                    {metricValue(dashboard, metric.key)}
                  </span>
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <section aria-label="Starea oglinzilor" className="space-y-3">
        <h2 className="text-sm font-medium text-foreground">Starea oglinzilor</h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {STATES.map((state) => (
            <Link
              key={state.status}
              href={`/admin/comenzi?oglinda=${state.status}`}
              className={`flex min-h-28 flex-col rounded-md px-4 py-3 ${state.className}`}
            >
              <span className="text-sm font-medium">{MIRROR_STATUS_LABEL[state.status]}</span>
              <span className="mt-1 text-3xl font-semibold tracking-tight">
                {numberFormat.format(dashboard.counts[state.status])}
              </span>
              <span className="mt-auto self-end pt-3 text-xs underline decoration-dashed underline-offset-4">
                vezi toate
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
