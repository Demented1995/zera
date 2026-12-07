import { notFound, redirect } from "next/navigation";

import {
  OrderWindow,
  type OrderWindowLine,
  type ProductionDraft,
} from "@/components/admin/order-window";
import { requireStaffSession } from "@/lib/auth/guards";
import {
  HANDOVER_METHODS,
  isProductType,
  ORDER_COLLECTORS,
  ORDER_COUNTERPARTIES,
  readCustomName,
  readSpec,
  type ProductType,
} from "@/modules/orders/order-products";
import { canManageOrders } from "@/modules/orders/permissions";
import { getOrder, listOrderModelChoices, readOrderSummary } from "@/modules/orders/queries";
import {
  MANUAL_ORDER_CODE,
  MIRROR_STATUS_LABEL,
  ORDER_STATUS_LABEL,
} from "@/modules/orders/public";

export const metadata = {
  title: "Comandă",
};

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ produs?: string | string[] }>;
};

function labelOf(
  list: readonly { id: string; label: string }[],
  id: string | null | undefined,
): string {
  if (!id) return "";
  return list.find((item) => item.id === id)?.label ?? "";
}

function millimetres(value: number | null | undefined): number | null {
  if (value == null || !Number.isFinite(value) || value <= 0) return null;
  return value;
}

function lineTitle(modelName: string, spec: unknown): string {
  const custom = readCustomName(spec).trim();
  if (!custom || custom === modelName) return modelName;
  return `${modelName} — ${custom}`;
}

export default async function ComandaPage({ params, searchParams }: PageProps) {
  const session = await requireStaffSession();
  if (!canManageOrders(session.user.role)) {
    redirect("/admin");
  }
  const { id } = await params;
  const query = await searchParams;
  const editLineId = typeof query.produs === "string" ? query.produs : undefined;
  const order = await getOrder(id);
  if (!order) notFound();
  if (!order.placedById) redirect(`/admin/oferte/solicitari/${order.id}`);

  const models = await listOrderModelChoices();
  const summary = readOrderSummary(order.summaryJson);
  const when = new Intl.DateTimeFormat("ro-RO", { dateStyle: "medium", timeStyle: "short" });

  const lines: OrderWindowLine[] =
    order.lines.length > 0
      ? order.lines.map((line) => {
          const lineSummary = readOrderSummary(line.summaryJson);
          const production = isProductType(line.itemType);
          const priced = line.priceProduct != null;
          const priceProduct = priced ? Number(line.priceProduct) : Number(line.unitPrice);
          const priceInstallation = priced ? Number(line.priceInstallation ?? 0) : 0;
          const priceClimbing = priced ? Number(line.priceClimbing ?? 0) : 0;
          const priceOther = priced ? Number(line.priceOther ?? 0) : 0;
          const draft: ProductionDraft | undefined = production
            ? {
                itemType: line.itemType as ProductType,
                mirrorStatus: line.mirrorStatus,
                counterparties: line.counterparties,
                collector: line.collector,
                modelId: line.mirrorModelId ?? "",
                customName: readCustomName(line.specJson),
                heightMm: line.heightMm,
                widthMm: line.widthMm,
                quantity: line.quantity,
                handover: line.handover,
                packaging: line.packaging,
                priceProduct: line.priceProduct == null ? null : Number(line.priceProduct),
                priceInstallation:
                  line.priceInstallation == null ? null : Number(line.priceInstallation),
                priceClimbing: line.priceClimbing == null ? null : Number(line.priceClimbing),
                priceOther: line.priceOther == null ? null : Number(line.priceOther),
                comment: line.itemComment,
                installComment: line.installComment,
                configuratorLink: line.configuratorLink,
                spec: readSpec(line.specJson),
              }
            : undefined;
          return {
            id: line.id,
            kind: production ? "production" : "configured",
            sortOrder: line.sortOrder,
            title: lineTitle(line.modelName, line.specJson),
            quantity: line.quantity,
            heightMm: millimetres(line.heightMm) ?? millimetres(lineSummary?.heightMm),
            widthMm: millimetres(line.widthMm) ?? millimetres(lineSummary?.widthMm),
            statusLabel: MIRROR_STATUS_LABEL[line.mirrorStatus],
            collectorLabel: labelOf(ORDER_COLLECTORS, line.collector),
            counterpartyLabel: line.counterparties
              .map((id) => labelOf(ORDER_COUNTERPARTIES, id))
              .filter(Boolean)
              .join(", "),
            handoverLabel: labelOf(HANDOVER_METHODS, line.handover),
            priceProduct,
            priceInstallation,
            priceClimbing,
            priceOther,
            canReorder: true,
            canDelete: true,
            editHref: production ? undefined : `/admin/comenzi/${order.id}/oglinzi/${line.id}`,
            draft,
          };
        })
      : order.modelCode === MANUAL_ORDER_CODE
        ? []
        : [
            {
              id: "principal",
              kind: "principal",
              sortOrder: 1,
              title: order.modelName,
              quantity: order.quantity,
              heightMm: millimetres(summary?.heightMm),
              widthMm: millimetres(summary?.widthMm),
              statusLabel: MIRROR_STATUS_LABEL[order.mirrorStatus],
              collectorLabel: "",
              counterpartyLabel: "",
              handoverLabel: "",
              priceProduct: Number(order.retailPrice),
              priceInstallation: 0,
              priceClimbing: 0,
              priceOther: 0,
              canReorder: false,
              canDelete: false,
              editHref: `/admin/comenzi/${order.id}/oglinzi/principal`,
            },
          ];

  return (
    <OrderWindow
      order={{
        id: order.id,
        number: order.number,
        status: order.status,
        retailPrice: Number(order.retailPrice),
        advanceAmount: Number(order.advanceAmount),
        balanceAmount: order.balanceAmount == null ? null : Number(order.balanceAmount),
        advanceMethod: order.advanceMethod,
        balanceMethod: order.balanceMethod,
        discountNote: order.discountNote,
        productionDays: order.productionDays,
        comment: order.comment,
        customerCompany: order.customerCompany,
        customerName: order.customerName,
        customerPhone: order.customerPhone,
        customerPhoneExtra: order.customerPhoneExtra,
        customerEmail: order.customerEmail,
        deliveryAddress: order.deliveryAddress,
        customerKind: order.customerKind,
        leadSource: order.leadSource,
        interests: order.interests,
        wishes: order.wishes,
        customer: order.customer
          ? {
              id: order.customer.id,
              code: order.customer.code,
              displayName: order.customer.displayName,
            }
          : null,
      }}
      lines={lines}
      models={models}
      editLineId={editLineId}
      events={order.statusEvents.map((event) => ({
        id: event.id,
        fromLabel: event.fromStatus ? ORDER_STATUS_LABEL[event.fromStatus] : "—",
        toLabel: ORDER_STATUS_LABEL[event.toStatus],
        note: event.note,
        when: when.format(event.createdAt),
      }))}
    />
  );
}
