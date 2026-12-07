import type { MirrorStatus } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import { MIRROR_STATUSES } from "@/modules/orders/public";

const TIME_ZONE = "Europe/Chisinau";

export type MonthOrder = {
  retailPrice: number;
  quantity: number;
  lines: Array<{ quantity: number }>;
};

export type MonthSummary = {
  turnover: number;
  orders: number;
  items: number;
  average: number;
};

function zoneOffsetMs(instant: Date): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hourCycle: "h23",
  }).formatToParts(instant);
  const pick = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);
  const clockAsUtc = Date.UTC(
    pick("year"),
    pick("month") - 1,
    pick("day"),
    pick("hour"),
    pick("minute"),
    pick("second"),
  );
  return clockAsUtc - instant.getTime();
}

/** Current calendar month in Chișinău, including the daylight-saving offset of that month. */
export function chisinauMonthRange(now = new Date()): {
  start: Date;
  end: Date;
  label: string;
} {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "numeric",
  }).formatToParts(now);
  const pick = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);
  const year = pick("year");
  const month = pick("month");
  const startOffset = zoneOffsetMs(new Date(Date.UTC(year, month - 1, 15, 12)));
  const endOffset = zoneOffsetMs(new Date(Date.UTC(year, month, 15, 12)));
  return {
    start: new Date(Date.UTC(year, month - 1, 1) - startOffset),
    end: new Date(Date.UTC(year, month, 1) - endOffset),
    label: new Intl.DateTimeFormat("ro-RO", {
      timeZone: TIME_ZONE,
      month: "long",
      year: "numeric",
    }).format(now),
  };
}

/** Turnover and pieces for orders placed in the month. A line quantity replaces the order quantity. */
export function summarizeMonth(orders: MonthOrder[]): MonthSummary {
  let turnover = 0;
  let items = 0;
  for (const order of orders) {
    turnover += order.retailPrice;
    const pieces =
      order.lines.length > 0
        ? order.lines.reduce((sum, line) => sum + line.quantity, 0)
        : order.quantity;
    if (pieces > 0) {
      items += pieces;
    }
  }
  return {
    turnover,
    orders: orders.length,
    items,
    average: items > 0 ? turnover / items : 0,
  };
}

export type AdminDashboard = MonthSummary & {
  label: string;
  counts: Record<MirrorStatus, number>;
};

/** Month totals exclude Fake. Status counts include every production mirror, so the link matches the board. */
export async function loadAdminDashboard(now = new Date()): Promise<AdminDashboard> {
  const range = chisinauMonthRange(now);
  const [monthOrders, lineCounts, bareCounts] = await Promise.all([
    prisma.customerOrder.findMany({
      where: {
        placedById: { not: null },
        status: { not: "FAKE" },
        placedAt: { gte: range.start, lt: range.end },
      },
      select: {
        retailPrice: true,
        quantity: true,
        lines: { select: { quantity: true } },
      },
    }),
    prisma.customerOrderLine.groupBy({
      by: ["mirrorStatus"],
      where: { order: { placedById: { not: null } } },
      _count: { _all: true },
    }),
    prisma.customerOrder.groupBy({
      by: ["mirrorStatus"],
      where: { placedById: { not: null }, lines: { none: {} } },
      _count: { _all: true },
    }),
  ]);

  const summary = summarizeMonth(
    monthOrders.map((order) => ({
      retailPrice: Number(order.retailPrice),
      quantity: order.quantity,
      lines: order.lines,
    })),
  );
  const counts = Object.fromEntries(MIRROR_STATUSES.map((status) => [status, 0])) as Record<
    MirrorStatus,
    number
  >;
  for (const row of lineCounts) {
    counts[row.mirrorStatus] += row._count._all;
  }
  for (const row of bareCounts) {
    counts[row.mirrorStatus] += row._count._all;
  }

  return { label: range.label, ...summary, counts };
}
