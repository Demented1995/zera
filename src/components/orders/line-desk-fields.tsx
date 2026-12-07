"use client";

import { useEffect, useRef, useState, useTransition } from "react";

import { setLineDeskAction } from "@/modules/orders/actions";
import { ORDER_COLLECTORS, ORDER_COUNTERPARTIES } from "@/modules/orders/order-products";

export function LineCollectorSelect({
  orderId,
  lineId,
  collector,
}: {
  orderId: string;
  lineId: string;
  collector: string;
}) {
  const [value, setValue] = useState(collector);
  const [pending, startTransition] = useTransition();

  return (
    <select
      aria-label="Asamblor"
      disabled={pending}
      value={value}
      className="h-8 w-full min-w-28 rounded border border-[#ccc] bg-white px-1 text-xs text-[#111]"
      onChange={(event) => {
        const next = event.target.value;
        const previous = value;
        setValue(next);
        startTransition(async () => {
          const result = await setLineDeskAction({ orderId, lineId, collector: next });
          if (!result.ok) {
            setValue(previous);
          }
        });
      }}
    >
      <option value=""></option>
      {ORDER_COLLECTORS.map((item) => (
        <option key={item.id} value={item.id}>
          {item.label}
        </option>
      ))}
    </select>
  );
}

export function LineCounterpartySelect({
  orderId,
  lineId,
  selected,
}: {
  orderId: string;
  lineId: string;
  selected: string[];
}) {
  const [values, setValues] = useState(selected);
  const [open, setOpen] = useState(false);
  const [box, setBox] = useState<{ top: number; left: number; width: number } | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [pending, startTransition] = useTransition();
  const labels = values.flatMap((id) => {
    const label = ORDER_COUNTERPARTIES.find((item) => item.id === id)?.label;
    return label ? [label] : [];
  });

  useEffect(() => {
    if (!open) {
      return;
    }
    function onPointer(event: MouseEvent) {
      const target = event.target as Node;
      if (buttonRef.current?.contains(target) || menuRef.current?.contains(target)) {
        return;
      }
      setOpen(false);
    }
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, [open]);

  function place() {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) {
      return;
    }
    setBox({ top: rect.bottom + 2, left: rect.left, width: Math.max(rect.width, 190) });
    setOpen(true);
  }

  function toggle(id: string) {
    const next = values.includes(id) ? values.filter((item) => item !== id) : [...values, id];
    const previous = values;
    setValues(next);
    startTransition(async () => {
      const result = await setLineDeskAction({ orderId, lineId, counterparties: next });
      if (!result.ok) {
        setValues(previous);
      }
    });
  }

  return (
    <div className="relative min-w-36">
      <button
        ref={buttonRef}
        type="button"
        disabled={pending}
        aria-label="Contrapartidă"
        title={labels.length > 0 ? labels.join(", ") : "Nimic selectat"}
        onClick={() => (open ? setOpen(false) : place())}
        className="flex h-8 w-full items-center justify-between gap-1 rounded border border-[#ccc] bg-white px-2 text-left text-xs text-[#333]"
      >
        <span className="truncate">{labels.length > 0 ? labels.join(", ") : "Nimic selectat"}</span>
        <span aria-hidden className="text-[10px] text-[#666]">
          ▾
        </span>
      </button>
      {open && box ? (
        <div
          ref={menuRef}
          className="fixed z-50 max-h-64 overflow-auto border border-[#ccc] bg-white py-1 shadow-md"
          style={{ top: box.top, left: box.left, width: box.width }}
        >
          {ORDER_COUNTERPARTIES.map((item) => (
            <label key={item.id} className="flex cursor-pointer items-center gap-2 px-2 py-1 text-xs text-[#333] hover:bg-[#f5f5f5]">
              <input
                type="checkbox"
                checked={values.includes(item.id)}
                onChange={() => toggle(item.id)}
              />
              {item.label}
            </label>
          ))}
        </div>
      ) : null}
    </div>
  );
}
