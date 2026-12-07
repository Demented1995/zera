"use client";

import { useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createStaffOrderAction } from "@/modules/orders/actions";
import {
  CUSTOMER_KIND_LABEL,
  LEAD_SOURCES,
  ORDER_STATUS_LABEL,
  PAYMENT_METHODS,
} from "@/modules/orders/public";

const CREATE_STATUSES = [
  "WAITING",
  "NEW",
  "SUCCESS_BALANCE",
  "CLOSED_SUCCESS",
  "REFUSED",
  "FAKE",
] as const;

const controlClass =
  "h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm";

function moneyValue(total: string, advance: string): string {
  const nextTotal = Number(total.trim().replace(",", "."));
  const nextAdvance = Number(advance.trim().replace(",", "."));
  if (!Number.isFinite(nextTotal) || !Number.isFinite(nextAdvance)) {
    return "";
  }
  return String(Math.round((nextTotal - nextAdvance) * 100) / 100);
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="overflow-hidden rounded-md border border-[#d7dbe2] bg-white">
      <header className="bg-[#3e5163] px-4 py-3">
        <h2 className="text-sm font-semibold tracking-wide text-white uppercase">{title}</h2>
      </header>
      <div className="space-y-4 px-4 py-4">{children}</div>
    </section>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="grid items-start gap-2 md:grid-cols-[220px_minmax(0,420px)]">
      <span className="pt-2 text-sm text-[#374151]">{label}</span>
      {children}
    </label>
  );
}

export function NewOrderForm() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState("");
  const [advance, setAdvance] = useState("");
  const [balance, setBalance] = useState("");

  function changeMoney(field: "total" | "advance", value: string) {
    const nextTotal = field === "total" ? value : total;
    const nextAdvance = field === "advance" ? value : advance;
    if (field === "total") {
      setTotal(value);
    } else {
      setAdvance(value);
    }
    if (nextTotal.trim() && nextAdvance.trim()) {
      setBalance(moneyValue(nextTotal, nextAdvance));
    }
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError(null);
    startTransition(async () => {
      const result = await createStaffOrderAction({
        status: String(form.get("status") ?? ""),
        total,
        advance,
        balance,
        advanceMethod: String(form.get("advanceMethod") ?? ""),
        balanceMethod: String(form.get("balanceMethod") ?? ""),
        discountNote: String(form.get("discountNote") ?? ""),
        productionDays: String(form.get("productionDays") ?? "10"),
        comment: String(form.get("comment") ?? ""),
        company: String(form.get("company") ?? ""),
        customerName: String(form.get("customerName") ?? ""),
        phone: String(form.get("phone") ?? ""),
        phoneExtra: String(form.get("phoneExtra") ?? ""),
        email: String(form.get("email") ?? ""),
        address: String(form.get("address") ?? ""),
        customerKind: String(form.get("customerKind") ?? "INDIVIDUAL"),
        source: String(form.get("source") ?? ""),
        interests: String(form.get("interests") ?? ""),
        wishes: String(form.get("wishes") ?? ""),
      });
      if (!result.ok) {
        setError(result.message);
        return;
      }
      router.push(`/admin/comenzi/${result.id}`);
    });
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <Panel title="Comandă / status">
        <Field label="Status comandă *">
          <select name="status" required className={controlClass} defaultValue="">
            <option value=""></option>
            {CREATE_STATUSES.map((status) => (
              <option key={status} value={status}>
                {ORDER_STATUS_LABEL[status]}
              </option>
            ))}
          </select>
        </Field>
      </Panel>

      <Panel title="Date de plată">
        <Field label="Cost total *">
          <Input
            inputMode="decimal"
            required
            value={total}
            onChange={(event) => changeMoney("total", event.target.value)}
          />
        </Field>
        <Field label="Avans *">
          <div className="grid gap-2 sm:grid-cols-2">
            <Input
              inputMode="decimal"
              required
              value={advance}
              onChange={(event) => changeMoney("advance", event.target.value)}
            />
            <select name="advanceMethod" className={controlClass} defaultValue="">
              <option value=""></option>
              {PAYMENT_METHODS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        </Field>
        <Field label="Sold *">
          <div className="grid gap-2 sm:grid-cols-2">
            <Input
              inputMode="decimal"
              required
              value={balance}
              onChange={(event) => setBalance(event.target.value)}
            />
            <select name="balanceMethod" className={controlClass} defaultValue="">
              <option value=""></option>
              {PAYMENT_METHODS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        </Field>
        <Field label="Reducere / comentariu">
          <Input name="discountNote" />
        </Field>
      </Panel>

      <Panel title="Condiții">
        <Field label="Termen, zile lucrătoare *">
          <Input name="productionDays" type="number" min={1} max={365} required defaultValue={10} />
        </Field>
        <Field label="Comentariu la comandă">
          <textarea name="comment" rows={5} className={`${controlClass} h-auto py-2`} />
        </Field>
      </Panel>

      <Panel title="Număr comandă / date client">
        <Field label="Companie">
          <Input name="company" autoComplete="off" />
        </Field>
        <Field label="Nume client *">
          <Input name="customerName" required autoComplete="off" />
        </Field>
        <Field label="Telefon *">
          <Input name="phone" required autoComplete="off" inputMode="tel" />
        </Field>
        <Field label="Telefon suplimentar">
          <Input name="phoneExtra" autoComplete="off" inputMode="tel" />
        </Field>
        <Field label="Email">
          <Input name="email" type="email" autoComplete="off" />
        </Field>
        <Field label="Adresă">
          <textarea name="address" rows={3} className={`${controlClass} h-auto py-2`} />
        </Field>
        <Field label="Tip client">
          <span className="flex h-9 items-center gap-4 text-sm">
            <label className="flex items-center gap-2">
              <input type="radio" name="customerKind" value="INDIVIDUAL" defaultChecked />
              {CUSTOMER_KIND_LABEL.INDIVIDUAL}
            </label>
            <label className="flex items-center gap-2">
              <input type="radio" name="customerKind" value="COMPANY" />
              {CUSTOMER_KIND_LABEL.COMPANY}
            </label>
          </span>
        </Field>
      </Panel>

      <Panel title="Informații suplimentare">
        <Field label="Cum ne-au găsit">
          <select name="source" className={controlClass} defaultValue="">
            <option value=""></option>
            {LEAD_SOURCES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Au întrebat de alte produse / modele">
          <textarea name="interests" rows={5} className={`${controlClass} h-auto py-2`} />
        </Field>
        <Field label="Comentariu / dorințe">
          <textarea name="wishes" rows={5} className={`${controlClass} h-auto py-2`} />
        </Field>
      </Panel>

      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      <Button type="submit" disabled={pending}>
        {pending ? "Se creează…" : "Creează comanda"}
      </Button>
    </form>
  );
}
