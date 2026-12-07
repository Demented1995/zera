"use client";

import { Plus } from "lucide-react";
import Link from "next/link";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export type OrderMirrorRow = {
  key: string;
  code: string;
  name: string;
  detail: string;
  price: string;
  href: string;
};

export function OrderMirrorsWindow({
  orderId,
  number,
  customerName,
  mirrors,
  trigger = "number",
}: {
  orderId: string;
  number: string;
  customerName: string;
  mirrors: OrderMirrorRow[];
  trigger?: "number" | "plus";
}) {
  return (
    <Dialog>
      <DialogTrigger
        aria-label={trigger === "plus" ? `Pozițiile ${number}` : undefined}
        className={
          trigger === "plus"
            ? "inline-flex size-7 items-center justify-center rounded bg-[#ed9c28] text-white"
            : "font-semibold text-white underline-offset-2 hover:underline"
        }
      >
        {trigger === "plus" ? <Plus className="size-3.5" /> : number}
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg" closeLabel="Închide">
        <DialogHeader>
          <DialogTitle>{number}</DialogTitle>
          <DialogDescription>
            {customerName}. {mirrors.length} {mirrors.length === 1 ? "oglindă" : "oglinzi"}.
          </DialogDescription>
        </DialogHeader>
        <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border">
          {mirrors.map((mirror) => (
            <li key={mirror.key} className="flex items-center justify-between gap-3 px-3 py-2">
              <div className="min-w-0">
                <Link href={mirror.href} className="font-medium underline-offset-2 hover:underline">
                  {mirror.code}
                </Link>
                <p className="text-muted-foreground">
                  {mirror.name}
                  {mirror.detail ? ` · ${mirror.detail}` : ""}
                </p>
              </div>
              <p className="font-medium whitespace-nowrap">{mirror.price}</p>
            </li>
          ))}
        </ul>
        <Link
          href={`/admin/comenzi/${orderId}`}
          className="text-sm underline-offset-2 hover:underline"
        >
          Deschide comanda
        </Link>
      </DialogContent>
    </Dialog>
  );
}
