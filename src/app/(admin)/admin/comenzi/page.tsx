import Link from "next/link";
import { Pencil, Plus } from "lucide-react";
import { redirect } from "next/navigation";
import type { MirrorStatus, OrderStatus } from "@prisma/client";

import { DeleteOrderButton } from "@/components/orders/delete-order-button";
import { LineCollectorSelect, LineCounterpartySelect } from "@/components/orders/line-desk-fields";
import { MirrorConclusion } from "@/components/orders/mirror-conclusion";
import { MirrorStatusSelect } from "@/components/orders/mirror-status-select";
import { OrderFilters } from "@/components/orders/order-filters";
import { OrderMirrorsWindow } from "@/components/orders/order-mirrors-window";
import { OrderStatusSelect } from "@/components/orders/order-status-select";
import { mediaPath } from "@/modules/catalog/images/service";
import { getConfiguratorLayout } from "@/modules/configurator/layout-store";
import { professionalConclusionRows } from "@/modules/orders/conclusion";
import { HANDOVER_METHODS, isProductType } from "@/modules/orders/order-products";
import { readMirrorPlacement } from "@/modules/orders/placement";
import { requireStaffSession } from "@/lib/auth/guards";
import { canManageOrders } from "@/modules/orders/permissions";
import { listOrders, readOrderSummary } from "@/modules/orders/queries";
import {
  formatMdl,
  MANUAL_ORDER_CODE,
  mirrorCode,
  MIRROR_STATUS_LABEL,
  ORDER_STATUS_LABEL,
} from "@/modules/orders/public";

export const metadata = {
  title: "Comenzi",
};

type PageProps = {
  searchParams?: Promise<{
    q?: string;
    status?: string;
    oglinda?: string;
    page?: string;
  }>;
};

function asStatus(value: string | undefined): OrderStatus | "ALL" {
  if (value && value in ORDER_STATUS_LABEL) {
    return value as OrderStatus;
  }
  return "ALL";
}

function asMirror(value: string | undefined): MirrorStatus | "ALL" {
  if (value && value in MIRROR_STATUS_LABEL) {
    return value as MirrorStatus;
  }
  return "ALL";
}

function dayKey(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Chisinau",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function dayLabel(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Chisinau",
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
  }).formatToParts(date);
  const pick = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";
  return `${pick("day")}-${pick("month")}-${pick("year")}`;
}

function sizeLabel(value: number): string {
  return Number.isFinite(value) && value > 0 ? String(Math.round(value)) : "—";
}

function dayStamp(date: Date): number {
  const [year, month, day] = dayKey(date).split("-").map(Number);
  return Date.UTC(year, month - 1, day);
}

function remainingLabel(placedAt: Date, productionDays: number): string {
  const days = Math.round((dayStamp(placedAt) + productionDays * 86_400_000 - dayStamp(new Date())) / 86_400_000);
  if (days > 1) {
    return `Răm. ${days} zile`;
  }
  if (days === 1) {
    return "Răm. 1 zi";
  }
  if (days === 0) {
    return "Astăzi";
  }
  const late = Math.abs(days);
  return late === 1 ? "Depășit 1 zi" : `Depășit ${late} zile`;
}

function handoverLabel(id: string): string {
  return HANDOVER_METHODS.find((item) => item.id === id)?.label ?? "—";
}

function photoUrl(
  modelId: string | null,
  imageId: string | null,
  fallbackImageId: string | null,
): string | null {
  const id = imageId ?? fallbackImageId;
  if (!modelId || !id) {
    return null;
  }
  return mediaPath(modelId, id, "display");
}

type ListedModel = {
  category: { name: string } | null;
  images: Array<{ id: string }>;
} | null;

function mirrorsOf(
  row: {
    id: string;
    number: string;
    modelName: string;
    modelCode: string;
    mirrorModelId: string | null;
    summaryJson: unknown;
    placementJson: unknown;
    mirrorStatus: MirrorStatus;
    retailPrice: { toString(): string } | number;
    mirrorModel: ListedModel;
    lines: Array<{
      id: string;
      itemType: string;
      modelName: string;
      mirrorModelId: string | null;
      imageId: string | null;
      summaryJson: unknown;
      placementJson: unknown;
      quantity: number;
      lineTotal: { toString(): string } | number;
      mirrorStatus: MirrorStatus;
      heightMm: number | null;
      widthMm: number | null;
      collector: string;
      counterparties: string[];
      handover: string;
      itemComment: string;
      mirrorModel: ListedModel;
    }>;
  },
  layout: Awaited<ReturnType<typeof getConfiguratorLayout>>,
) {
  const source =
    row.lines.length > 0
      ? row.lines.map((line) => ({
          key: line.id,
          itemType: line.itemType,
          name: line.modelName,
          quantity: line.quantity,
          photoUrl: photoUrl(
            line.mirrorModelId,
            line.imageId,
            line.mirrorModel?.images[0]?.id ?? null,
          ),
          summary: readOrderSummary(line.summaryJson),
          placement: readMirrorPlacement(line.placementJson),
          price: Number(line.lineTotal),
          status: line.mirrorStatus,
          heightMm: line.heightMm,
          widthMm: line.widthMm,
          collector: line.collector,
          counterparties: line.counterparties,
          handover: line.handover,
          comment: line.itemComment,
          editable: true,
        }))
      : row.modelCode === MANUAL_ORDER_CODE
        ? []
        : [
            {
              key: "principal",
              itemType: "configured",
              name: row.modelName,
              quantity: 1,
              photoUrl: photoUrl(row.mirrorModelId, null, row.mirrorModel?.images[0]?.id ?? null),
              summary: readOrderSummary(row.summaryJson),
              placement: readMirrorPlacement(row.placementJson),
              price: Number(row.retailPrice),
              status: row.mirrorStatus,
              heightMm: null as number | null,
              widthMm: null as number | null,
              collector: "",
              counterparties: [] as string[],
              handover: "",
              comment: "",
              editable: false,
            },
          ];
  return source.map((item, index) => ({
    key: item.key,
    code: mirrorCode(row.number, index + 1),
    name: item.quantity > 1 ? `${item.name} × ${item.quantity}` : item.name,
    photoUrl: item.photoUrl,
    rows: professionalConclusionRows(item.summary, layout),
    placement: item.placement,
    glass: item.summary?.glassTypeLabel ?? "—",
    height: item.heightMm ?? item.summary?.heightMm ?? Number.NaN,
    width: item.widthMm ?? item.summary?.widthMm ?? Number.NaN,
    known: item.summary != null || item.heightMm != null,
    price: item.price,
    status: item.status,
    collector: item.collector,
    counterparties: item.counterparties,
    handover: item.handover,
    comment: item.comment,
    editable: item.editable,
    href: isProductType(item.itemType)
      ? `/admin/comenzi/${row.id}?produs=${item.key}`
      : `/admin/comenzi/${row.id}/oglinzi/${item.key}`,
  }));
}

export default async function ComenziPage({ searchParams }: PageProps) {
  const session = await requireStaffSession();
  if (!canManageOrders(session.user.role)) {
    redirect("/admin");
  }
  const params = searchParams ? await searchParams : {};
  const status = asStatus(params.status);
  const mirror = asMirror(params.oglinda);
  const page = Number(params.page);
  const layout = await getConfiguratorLayout();
  const result = await listOrders({
    q: params.q ?? "",
    status,
    mirror,
    page: Number.isFinite(page) ? page : 1,
  });

  function hrefFor(nextPage: number) {
    const search = new URLSearchParams();
    if (params.q?.trim()) {
      search.set("q", params.q.trim());
    }
    if (status !== "ALL") {
      search.set("status", status);
    }
    if (mirror !== "ALL") {
      search.set("oglinda", mirror);
    }
    search.set("page", String(nextPage));
    return `/admin/comenzi?${search.toString()}`;
  }

  return (
    <div className="space-y-3">
    <div className="flex justify-end">
      <Link
        href="/admin/comenzi/nou"
        className="inline-flex h-8 items-center rounded-lg bg-[#3e5163] px-3 text-sm font-medium text-white"
      >
        Comandă nouă
      </Link>
    </div>
    <div className="overflow-hidden rounded-md border border-[#d7dbe2] bg-white">
      <div className="bg-[#3e5163] px-4 py-3 text-sm font-semibold tracking-wide text-white uppercase">
        Comenzi ({result.total})
      </div>
      <OrderFilters q={params.q ?? ""} status={status} mirror={mirror} />
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1180px] border-collapse text-left text-xs text-[#333]">
          <thead className="border-b border-[#ddd] text-[11px] font-semibold tracking-wide text-[#333] uppercase">
            <tr>
              <th className="px-2 py-2 font-semibold">Data</th>
              <th className="px-2 py-2 font-semibold">#</th>
              <th className="px-2 py-2 font-semibold">Model</th>
              <th className="px-2 py-2 font-semibold">Înălțime</th>
              <th className="px-2 py-2 font-semibold">Lățime</th>
              <th className="px-2 py-2 font-semibold">Status</th>
              <th className="px-2 py-2 font-semibold">Asamblor</th>
              <th className="px-2 py-2 font-semibold">Contrapartidă</th>
              <th className="px-2 py-2 font-semibold">Metodă</th>
              <th className="px-2 py-2 font-semibold">Comentariu</th>
              <th className="px-2 py-2 font-semibold"></th>
            </tr>
          </thead>
          <tbody>
            {result.rows.length === 0 ? (
              <tr>
                <td colSpan={11} className="px-3 py-8 text-sm text-[#6b7280]">
                  Nicio comandă pentru filtrele alese.
                </td>
              </tr>
            ) : (
              result.rows.flatMap((row) => {
                const mirrors = mirrorsOf(row, layout);
                const windowMirrors = mirrors.map((mirror) => ({
                  key: mirror.key,
                  code: mirror.code,
                  name: mirror.name,
                  detail: `${sizeLabel(mirror.width)} × ${sizeLabel(mirror.height)} mm · ${MIRROR_STATUS_LABEL[mirror.status]}`,
                  price: formatMdl(mirror.price),
                  href: mirror.href,
                }));
                const orderRow = (
                  <tr key={row.id} className="bg-[#734ba9] font-semibold text-white">
                    <td className="px-2 py-2 whitespace-nowrap">{dayLabel(row.placedAt)}</td>
                    <td className="px-2 py-2 whitespace-nowrap">{row.number}</td>
                    <td className="px-2 py-2">Comandă (poziții: {mirrors.length})</td>
                    <td className="px-2 py-2">—</td>
                    <td className="px-2 py-2">—</td>
                    <td className="px-2 py-2">
                      <OrderStatusSelect orderId={row.id} status={row.status} tone="row" />
                    </td>
                    <td className="px-2 py-2">—</td>
                    <td className="px-2 py-2 whitespace-pre-line">
                      {row.customerName}
                      {row.customerPhone ? ` /\n${row.customerPhone}` : ""}
                    </td>
                    <td className="px-2 py-2 whitespace-pre-line">{row.deliveryAddress || "—"}</td>
                    <td className="max-w-40 px-2 py-2">{row.comment || "—"}</td>
                    <td className="px-2 py-2">
                      <div className="flex items-center gap-1">
                        <OrderMirrorsWindow
                          orderId={row.id}
                          number={row.number}
                          customerName={row.customerName}
                          mirrors={windowMirrors}
                          trigger="plus"
                        />
                        <Link
                          href={`/admin/comenzi/${row.id}`}
                          aria-label={`Editează ${row.number}`}
                          className="inline-flex size-7 items-center justify-center rounded bg-[#0088cc] text-white"
                        >
                          <Pencil className="size-3.5" />
                        </Link>
                        <DeleteOrderButton orderId={row.id} number={row.number} appearance="icon" />
                      </div>
                    </td>
                  </tr>
                );
                const itemRows = mirrors.map((mirror, index) => (
                  <tr
                    key={`${row.id}-${mirror.key}`}
                    className={index % 2 === 0 ? "border-b border-[#eee] bg-white" : "border-b border-[#eee] bg-[#f7f7f7]"}
                  >
                    <td className="px-2 py-2 whitespace-nowrap text-[#555]">
                      {remainingLabel(row.placedAt, row.productionDays)}
                    </td>
                    <td className="px-2 py-2 whitespace-nowrap">{mirror.code}</td>
                    <td className="px-2 py-2">{mirror.name}</td>
                    <td className="px-2 py-2 font-semibold">{sizeLabel(mirror.height)}</td>
                    <td className="px-2 py-2 font-semibold">{sizeLabel(mirror.width)}</td>
                    <td className="px-2 py-2">
                      <MirrorStatusSelect
                        orderId={row.id}
                        mirrorKey={mirror.key}
                        status={mirror.status}
                        tone="sheet"
                      />
                    </td>
                    <td className="px-2 py-2">
                      {mirror.editable ? (
                        <LineCollectorSelect orderId={row.id} lineId={mirror.key} collector={mirror.collector} />
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-2 py-2">
                      {mirror.editable ? (
                        <LineCounterpartySelect
                          orderId={row.id}
                          lineId={mirror.key}
                          selected={mirror.counterparties}
                        />
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-2 py-2 font-semibold">{handoverLabel(mirror.handover)}</td>
                    <td className="max-w-40 px-2 py-2">{mirror.comment || "—"}</td>
                    <td className="px-2 py-2">
                      <div className="flex items-center gap-1">
                        <Link
                          href={mirror.href}
                          aria-label={`Deschide ${mirror.name}`}
                          className="inline-flex size-7 items-center justify-center rounded bg-[#ed9c28] text-white"
                        >
                          <Plus className="size-3.5" />
                        </Link>
                        <MirrorConclusion
                          data={{
                            orderId: row.id,
                            mirrorKey: mirror.key,
                            code: mirror.code,
                            name: mirror.name,
                            photoUrl: mirror.photoUrl,
                            rows: mirror.rows,
                            placement: mirror.placement,
                            width: `${sizeLabel(mirror.width)} mm`,
                            height: `${sizeLabel(mirror.height)} mm`,
                            glass: mirror.glass,
                          }}
                        />
                      </div>
                    </td>
                  </tr>
                ));
                return [orderRow, ...itemRows];
              })
            )}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e5e7eb] px-3 py-2 text-xs text-[#6b7280]">
        <p>
          {result.total} {result.total === 1 ? "comandă" : "comenzi"} · pagina {result.page} din{" "}
          {result.pages}
        </p>
        <div className="flex gap-3">
          {result.page > 1 ? (
            <Link href={hrefFor(result.page - 1)} className="underline-offset-2 hover:underline">
              Pagina anterioară
            </Link>
          ) : null}
          {result.page < result.pages ? (
            <Link href={hrefFor(result.page + 1)} className="underline-offset-2 hover:underline">
              Pagina următoare
            </Link>
          ) : null}
        </div>
      </div>
    </div>
    </div>
  );
}
