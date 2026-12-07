"use client";

import { useState, useTransition } from "react";

import { setOrderStatusAction } from "@/modules/orders/actions";
import { ORDER_STATUS_LABEL, ORDER_STATUSES } from "@/modules/orders/public";
import type { OrderStatus } from "@prisma/client";

const STATUS_COLOR: Record<OrderStatus, string> = {
  WAITING: "bg-[#e03131]",
  NEW: "bg-[#2f9e44]",
  SUCCESS_BALANCE: "bg-[#f08c00]",
  CLOSED_SUCCESS: "bg-[#1c7ed6]",
  REFUSED: "bg-[#c92a2a]",
  FAKE: "bg-[#868e96]",
  BRAK: "bg-[#e03131]",
};

export function OrderStatusSelect({
  orderId,
  status,
  tone = "badge",
}: {
  orderId: string;
  status: OrderStatus;
  tone?: "badge" | "row";
}) {
  const [value, setValue] = useState(status);
  const [pending, startTransition] = useTransition();
  const face =
    tone === "row"
      ? "h-8 w-full min-w-36 bg-transparent px-1 text-xs font-semibold text-white"
      : `h-7 w-full min-w-28 rounded px-1.5 text-xs font-medium text-white ${STATUS_COLOR[value]}`;

  return (
    <select
      aria-label="Status"
      disabled={pending}
      value={value}
      className={face}
      onChange={(event) => {
        const next = event.target.value as OrderStatus;
        const previous = value;
        setValue(next);
        startTransition(async () => {
          const result = await setOrderStatusAction({ orderId, status: next, note: "" });
          if (!result.ok) {
            setValue(previous);
          }
        });
      }}
    >
      {ORDER_STATUSES.map((item) => (
        <option key={item} value={item}>
          {ORDER_STATUS_LABEL[item]}
        </option>
      ))}
    </select>
  );
}
