"use client";

import { useState, useTransition } from "react";

import { setMirrorStatusAction } from "@/modules/orders/actions";
import { MIRROR_STATUS_LABEL, MIRROR_STATUSES } from "@/modules/orders/public";
import type { MirrorStatus } from "@prisma/client";

const STATUS_COLOR: Record<MirrorStatus, string> = {
  WAITING: "bg-[#868e96]",
  TO_START: "bg-[#f08c00]",
  ORDERED: "bg-[#1c7ed6]",
  PREPARATION: "bg-[#4dabf7]",
  SPEC_SENT: "bg-[#3b5bdb]",
  ASSEMBLY_QUEUE: "bg-[#f59f00]",
  SENT_TO_SANDBLAST: "bg-[#7950f2]",
  ASSEMBLED: "bg-[#2f9e44]",
  CLOSED_SUCCESS: "bg-[#2b8a3e]",
  REFUSED: "bg-[#e03131]",
  BRAK: "bg-[#c92a2a]",
};

const SHEET_COLOR: Record<MirrorStatus, string> = {
  WAITING: "bg-[#fac1c1]",
  TO_START: "bg-[#ffe08a]",
  ORDERED: "bg-[#b5d4f4]",
  PREPARATION: "bg-[#d0ebff]",
  SPEC_SENT: "bg-[#d0d7f5]",
  ASSEMBLY_QUEUE: "bg-[#ffd8a8]",
  SENT_TO_SANDBLAST: "bg-[#e5dbff]",
  ASSEMBLED: "bg-[#b2f2bb]",
  CLOSED_SUCCESS: "bg-[#8ce99a]",
  REFUSED: "bg-[#ffc9c9]",
  BRAK: "bg-[#ffa8a8]",
};

export function MirrorStatusSelect({
  orderId,
  mirrorKey,
  status,
  tone = "badge",
}: {
  orderId: string;
  mirrorKey: string;
  status: MirrorStatus;
  tone?: "badge" | "sheet";
}) {
  const [value, setValue] = useState(status);
  const [pending, startTransition] = useTransition();
  const face =
    tone === "sheet"
      ? `h-8 w-full min-w-40 rounded border border-[#d0d0d0] px-1 text-xs text-[#111] ${SHEET_COLOR[value]}`
      : `h-7 w-full min-w-36 rounded px-1.5 text-xs font-medium text-white ${STATUS_COLOR[value]}`;

  return (
    <select
      aria-label="Statut oglindă"
      disabled={pending}
      value={value}
      className={face}
      onChange={(event) => {
        const next = event.target.value as MirrorStatus;
        const previous = value;
        setValue(next);
        startTransition(async () => {
          const result = await setMirrorStatusAction({ orderId, mirrorKey, status: next });
          if (!result.ok) {
            setValue(previous);
          }
        });
      }}
    >
      {MIRROR_STATUSES.map((item) => (
        <option key={item} value={item}>
          {MIRROR_STATUS_LABEL[item]}
        </option>
      ))}
    </select>
  );
}
