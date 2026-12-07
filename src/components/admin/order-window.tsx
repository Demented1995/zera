"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";

import { DeleteOrderButton } from "@/components/orders/delete-order-button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  addProductionLineAction,
  deleteProductionLineAction,
  linkOrderCustomerAction,
  reorderOrderLineAction,
  removeOrderMirrorAction,
  unlinkOrderCustomerAction,
  updateProductionLineAction,
  updateStaffOrderWindowAction,
} from "@/modules/orders/actions";
import {
  HANDOVER_METHODS,
  ORDER_COLLECTORS,
  ORDER_COUNTERPARTIES,
  PACKAGING_OPTIONS,
  PRODUCT_FORM,
  type ProductType,
  type SpecField,
} from "@/modules/orders/order-products";
import {
  CUSTOMER_KIND_LABEL,
  LEAD_SOURCES,
  MIRROR_STATUS_LABEL,
  MIRROR_STATUSES,
  ORDER_STATUS_LABEL,
  ORDER_STATUSES,
  PAYMENT_METHODS,
} from "@/modules/orders/public";

import "./order-window.css";

export type OrderWindowModel = { id: string; name: string; code: string };

export type ProductionDraft = {
  itemType: ProductType;
  mirrorStatus: string;
  counterparties: string[];
  collector: string;
  modelId: string;
  customName: string;
  heightMm: number | null;
  widthMm: number | null;
  quantity: number;
  handover: string;
  packaging: string;
  priceProduct: number | null;
  priceInstallation: number | null;
  priceClimbing: number | null;
  priceOther: number | null;
  comment: string;
  installComment: string;
  configuratorLink: string;
  spec: Record<string, string>;
};

export type OrderWindowLine = {
  id: string;
  kind: "production" | "configured" | "principal";
  sortOrder: number;
  title: string;
  quantity: number;
  heightMm: number | null;
  widthMm: number | null;
  statusLabel: string;
  collectorLabel: string;
  counterpartyLabel: string;
  handoverLabel: string;
  priceProduct: number;
  priceInstallation: number;
  priceClimbing: number;
  priceOther: number;
  canReorder: boolean;
  canDelete: boolean;
  editHref?: string;
  draft?: ProductionDraft;
};

export type OrderWindowData = {
  id: string;
  number: string;
  status: string;
  retailPrice: number;
  advanceAmount: number;
  balanceAmount: number | null;
  advanceMethod: string | null;
  balanceMethod: string | null;
  discountNote: string | null;
  productionDays: number | null;
  comment: string | null;
  customerCompany: string | null;
  customerName: string;
  customerPhone: string;
  customerPhoneExtra: string | null;
  customerEmail: string | null;
  deliveryAddress: string | null;
  customerKind: string;
  leadSource: string | null;
  interests: string | null;
  wishes: string | null;
  customer: { id: string; code: string; displayName: string } | null;
};

export type OrderStatusEvent = {
  id: string;
  fromLabel: string;
  toLabel: string;
  note: string | null;
  when: string;
};

const ADD_BUTTONS: { type: ProductType; label: string; tone: string }[] = [
  { type: "stoc", label: "+ Oglindă stoc", tone: "mg-success" },
  { type: "mirror", label: "+ Oglindă la comandă LED / simplă", tone: "mg-warning" },
  { type: "glass", label: "+ Polițe / sticlă", tone: "mg-primary" },
  { type: "hollywood", label: "+ Oglindă de machiaj / cu becuri", tone: "mg-danger" },
  { type: "other", label: "+ Accesorii / altele", tone: "mg-info" },
];

const CONFIGURATOR = new Set<ProductType>(["glass", "mirror", "hollywood"]);

type DraftState = {
  mirrorStatus: string;
  counterparties: string[];
  collector: string;
  modelId: string;
  customName: string;
  heightMm: string;
  widthMm: string;
  quantity: string;
  handover: string;
  packaging: string;
  priceProduct: string;
  priceInstallation: string;
  priceClimbing: string;
  priceOther: string;
  comment: string;
  installComment: string;
  configuratorLink: string;
  spec: Record<string, string>;
};

function money(value: number): string {
  return String(Math.round(value));
}

function emptyDraft(): DraftState {
  return {
    mirrorStatus: "WAITING",
    counterparties: [],
    collector: "",
    modelId: "",
    customName: "",
    heightMm: "",
    widthMm: "",
    quantity: "1",
    handover: "",
    packaging: "",
    priceProduct: "",
    priceInstallation: "",
    priceClimbing: "",
    priceOther: "",
    comment: "",
    installComment: "",
    configuratorLink: "",
    spec: {},
  };
}

function draftFromLine(draft: ProductionDraft): DraftState {
  const text = (value: number | null) => (value == null ? "" : String(value));
  return {
    mirrorStatus: draft.mirrorStatus || "WAITING",
    counterparties: draft.counterparties,
    collector: draft.collector,
    modelId: draft.modelId,
    customName: draft.customName,
    heightMm: text(draft.heightMm),
    widthMm: text(draft.widthMm),
    quantity: String(draft.quantity || 1),
    handover: draft.handover,
    packaging: draft.packaging,
    priceProduct: text(draft.priceProduct),
    priceInstallation: text(draft.priceInstallation),
    priceClimbing: text(draft.priceClimbing),
    priceOther: text(draft.priceOther),
    comment: draft.comment,
    installComment: draft.installComment,
    configuratorLink: draft.configuratorLink,
    spec: draft.spec,
  };
}

function draftToFormData(draft: DraftState): FormData {
  const data = new FormData();
  data.set("modelId", draft.modelId);
  data.set("name", draft.customName);
  data.set("height", draft.heightMm);
  data.set("width", draft.widthMm);
  data.set("quantity", draft.quantity || "1");
  data.set("method", draft.handover);
  data.set("package", draft.packaging);
  data.set("productionStatus", draft.mirrorStatus);
  data.set("collector", draft.collector || "null");
  for (const id of draft.counterparties) data.append("materialStatus", id);
  data.set("priceProduct", draft.priceProduct);
  data.set("priceInstallation", draft.priceInstallation);
  data.set("priceClimbing", draft.priceClimbing);
  data.set("priceOther", draft.priceOther);
  data.set("comment", draft.comment);
  data.set("commentInstallation", draft.installComment);
  data.set("configuratorLink", draft.configuratorLink);
  for (const [key, value] of Object.entries(draft.spec)) data.set(`spec_${key}`, value);
  return data;
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={"mg-group"}>
      <label className={"mg-label"}>
        {label}
        {required ? " **" : ""}
      </label>
      <div>{children}</div>
    </div>
  );
}

function SelectBox({
  name,
  value,
  options,
  onChange,
  allowEmpty = true,
  defaultValue,
}: {
  name?: string;
  value?: string;
  defaultValue?: string;
  options: readonly { value: string; label: string }[];
  onChange?: (value: string) => void;
  allowEmpty?: boolean;
}) {
  return (
    <select
      name={name}
      className={"mg-select"}
      value={value}
      defaultValue={value === undefined ? defaultValue : undefined}
      onChange={onChange ? (event) => onChange(event.target.value) : undefined}
    >
      {allowEmpty ? <option value="" /> : null}
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

function Counterparties({
  value,
  onChange,
}: {
  value: string[];
  onChange: (next: string[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const label =
    value.length === 0
      ? "Nimic selectat"
      : value
          .map((id) => ORDER_COUNTERPARTIES.find((item) => item.id === id)?.label ?? id)
          .join(", ");
  return (
    <div className={"mg-multi"}>
      <button type="button" className={"mg-multiBtn"} onClick={() => setOpen((current) => !current)}>
        <span>{label}</span>
        <span className={"mg-caret"} />
      </button>
      {open ? (
        <ul className={"mg-multiMenu"}>
          {ORDER_COUNTERPARTIES.map((party) => {
            const checked = value.includes(party.id);
            return (
              <li key={party.id}>
                <label>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      onChange(
                        checked ? value.filter((id) => id !== party.id) : [...value, party.id],
                      )
                    }
                  />
                  {party.label}
                </label>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

function ProductFields({
  itemType,
  models,
  draft,
  setDraft,
}: {
  itemType: ProductType;
  models: OrderWindowModel[];
  draft: DraftState;
  setDraft: (next: DraftState) => void;
}) {
  const patch = (partial: Partial<DraftState>) => setDraft({ ...draft, ...partial });
  const needsSize = itemType !== "other";
  return (
    <>
      <div className={"mg-sectionHead"}>
        <h3>Status comandă</h3>
      </div>
      <Field label="Status comandă" required>
        <SelectBox
          value={draft.mirrorStatus}
          allowEmpty={false}
          options={MIRROR_STATUSES.map((status) => ({
            value: status,
            label: MIRROR_STATUS_LABEL[status],
          }))}
          onChange={(mirrorStatus) => patch({ mirrorStatus })}
        />
      </Field>
      <Field label="Contrapartidă">
        <Counterparties
          value={draft.counterparties}
          onChange={(counterparties) => patch({ counterparties })}
        />
      </Field>
      <Field label="Asamblor">
        <SelectBox
          value={draft.collector}
          options={ORDER_COLLECTORS.map((person) => ({ value: person.id, label: person.label }))}
          onChange={(collector) => patch({ collector })}
        />
      </Field>

      {CONFIGURATOR.has(itemType) ? (
        <>
          <div className={"mg-sectionHead"}>
            <h3>Configurator / calcul</h3>
          </div>
          <Field label="Calcul din configurator">
            <input
              className={"mg-input"}
              value={draft.configuratorLink}
              onChange={(event) => patch({ configuratorLink: event.target.value })}
            />
          </Field>
        </>
      ) : null}

      <div className={"mg-sectionHead"}>
        <h3>Date despre model</h3>
      </div>
      <Field label="Model" required={itemType === "stoc"}>
        <SelectBox
          value={draft.modelId}
          options={models.map((model) => ({
            value: model.id,
            label: `${model.name} (${model.code})`,
          }))}
          onChange={(modelId) => patch({ modelId })}
        />
      </Field>
      {itemType !== "stoc" ? (
        <Field label="Denumire liberă">
          <textarea
            className={"mg-textarea"}
            rows={2}
            value={draft.customName}
            onChange={(event) => patch({ customName: event.target.value })}
          />
        </Field>
      ) : null}
      {needsSize ? (
        <>
          <Field label="Înălțime, mm" required>
            <input
              className={"mg-input"}
              type="number"
              min={1}
              value={draft.heightMm}
              onChange={(event) => patch({ heightMm: event.target.value })}
            />
          </Field>
          <Field label="Lățime, mm" required>
            <input
              className={"mg-input"}
              type="number"
              min={1}
              value={draft.widthMm}
              onChange={(event) => patch({ widthMm: event.target.value })}
            />
          </Field>
        </>
      ) : null}
      <Field label="Cantitate">
        <input
          className={"mg-input"}
          type="number"
          min={1}
          value={draft.quantity}
          onChange={(event) => patch({ quantity: event.target.value })}
        />
      </Field>

      {PRODUCT_FORM[itemType].map((section) => (
        <section key={section.title}>
          <div className={"mg-sectionHead"}>
            <h3>{section.title}</h3>
          </div>
          {section.fields.map((field) => (
            <SpecControl
              key={field.key}
              field={field}
              value={draft.spec[field.key] ?? ""}
              onChange={(value) => patch({ spec: { ...draft.spec, [field.key]: value } })}
            />
          ))}
        </section>
      ))}

      <div className={"mg-sectionHead"}>
        <h3>Cost / condiții</h3>
      </div>
      <Field label="Metodă de predare" required>
        <SelectBox
          value={draft.handover}
          options={HANDOVER_METHODS.map((method) => ({ value: method.id, label: method.label }))}
          onChange={(handover) => patch({ handover })}
        />
      </Field>
      <Field label="Ambalaj">
        <SelectBox
          value={draft.packaging}
          options={PACKAGING_OPTIONS.map((pack) => ({ value: pack.id, label: pack.label }))}
          onChange={(packaging) => patch({ packaging })}
        />
      </Field>
      <Field label="Preț produs" required>
        <input
          className={"mg-input"}
          type="number"
          min={0}
          value={draft.priceProduct}
          onChange={(event) => patch({ priceProduct: event.target.value })}
        />
      </Field>
      <Field label="Montaj / livrare" required>
        <input
          className={"mg-input"}
          type="number"
          min={0}
          value={draft.priceInstallation}
          onChange={(event) => patch({ priceInstallation: event.target.value })}
        />
      </Field>
      <Field label="Urcare etaj" required>
        <input
          className={"mg-input"}
          type="number"
          min={0}
          value={draft.priceClimbing}
          onChange={(event) => patch({ priceClimbing: event.target.value })}
        />
      </Field>
      <Field label="Alte cheltuieli">
        <input
          className={"mg-input"}
          type="number"
          min={0}
          value={draft.priceOther}
          onChange={(event) => patch({ priceOther: event.target.value })}
        />
      </Field>

      <div className={"mg-sectionHead"}>
        <h3>Informații suplimentare</h3>
      </div>
      <Field label="Comentariu produs">
        <textarea
          className={"mg-textarea"}
          rows={4}
          value={draft.comment}
          onChange={(event) => patch({ comment: event.target.value })}
        />
      </Field>
      <Field label="Comentariu montaj / livrare">
        <textarea
          className={"mg-textarea"}
          rows={4}
          value={draft.installComment}
          onChange={(event) => patch({ installComment: event.target.value })}
        />
      </Field>
    </>
  );
}

function SpecControl({
  field,
  value,
  onChange,
}: {
  field: SpecField;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Field label={field.label} required={field.required}>
      {field.kind === "select" ? (
        <SelectBox value={value} options={field.options ?? []} onChange={onChange} />
      ) : field.kind === "textarea" ? (
        <textarea
          className={"mg-textarea"}
          rows={3}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <input
          className={"mg-input"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </Field>
  );
}

function LineDialog({
  open,
  onOpenChange,
  title,
  submitLabel,
  orderId,
  itemType,
  lineId,
  models,
  initial,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  submitLabel: string;
  orderId: string;
  itemType: ProductType;
  lineId?: string;
  models: OrderWindowModel[];
  initial: DraftState;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        closeLabel="Închide"
        className="max-h-[92vh] gap-0 overflow-y-auto bg-white p-0 text-[#333] ring-0 sm:max-w-4xl"
      >
        <header className={`${"mg-panelHead"} ${"mg-modalHead"}`}>
          <h2>{title}</h2>
        </header>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const formData = draftToFormData(draft);
            startTransition(async () => {
              const result = lineId
                ? await updateProductionLineAction(orderId, lineId, itemType, formData)
                : await addProductionLineAction(orderId, itemType, formData);
              if (!result.ok) {
                setError(result.message);
                return;
              }
              onOpenChange(false);
              router.refresh();
            });
          }}
        >
          <div className={"mg-modalBody"}>
            <ProductFields itemType={itemType} models={models} draft={draft} setDraft={setDraft} />
          </div>
          {error ? <p className={"mg-error"}>{error}</p> : null}
          <footer className={"mg-footer"}>
            <button type="submit" className={`${"mg-btn"} ${"mg-primary"}`} disabled={pending}>
              {pending ? "Se salvează..." : submitLabel}
            </button>
            <button
              type="button"
              className={`${"mg-btn"} ${"mg-default"}`}
              onClick={() => onOpenChange(false)}
            >
              Închide
            </button>
          </footer>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function AddProductButton({
  orderId,
  itemType,
  label,
  tone,
  models,
}: {
  orderId: string;
  itemType: ProductType;
  label: string;
  tone: string;
  models: OrderWindowModel[];
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className={`${"mg-btn"} ${"mg-addBtn"} ${tone}`}
        onClick={() => setOpen(true)}
      >
        {label}
      </button>
      {open ? (
        <LineDialog
          open={open}
          onOpenChange={setOpen}
          title="Adaugă"
          submitLabel="Creează"
          orderId={orderId}
          itemType={itemType}
          models={models}
          initial={emptyDraft()}
        />
      ) : null}
    </>
  );
}

function EditProductButton({
  orderId,
  line,
  models,
  startOpen = false,
}: {
  orderId: string;
  line: OrderWindowLine;
  models: OrderWindowModel[];
  startOpen?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(startOpen);
  if (!line.draft || line.kind !== "production") return null;
  function change(next: boolean) {
    setOpen(next);
    if (!next && startOpen) router.replace(pathname);
  }
  return (
    <>
      <button
        type="button"
        className={`${"mg-btn"} ${"mg-primary"} ${"mg-iconBtn"}`}
        title="Editează"
        onClick={() => setOpen(true)}
      >
        <Pencil className="size-3.5" />
      </button>
      {open ? (
        <LineDialog
          open={open}
          onOpenChange={change}
          title="Editează"
          submitLabel="Editează"
          orderId={orderId}
          itemType={line.draft.itemType}
          lineId={line.id}
          models={models}
          initial={draftFromLine(line.draft)}
        />
      ) : null}
    </>
  );
}

function SortCell({ orderId, line }: { orderId: string; line: OrderWindowLine }) {
  const router = useRouter();
  const [value, setValue] = useState(String(line.sortOrder));
  const [pending, startTransition] = useTransition();
  if (!line.canReorder) return <span>{line.sortOrder || ""}</span>;
  return (
    <input
      className={`${"mg-input"} ${"mg-orderInput"}`}
      type="number"
      min={1}
      max={999}
      value={value}
      disabled={pending}
      onChange={(event) => setValue(event.target.value)}
      onBlur={() => {
        const position = Number(value);
        if (!Number.isInteger(position) || position === line.sortOrder) {
          setValue(String(line.sortOrder));
          return;
        }
        startTransition(async () => {
          const result = await reorderOrderLineAction(orderId, line.id, position);
          if (!result.ok) {
            setValue(String(line.sortOrder));
            return;
          }
          router.refresh();
        });
      }}
    />
  );
}

function DeleteLineButton({ orderId, line }: { orderId: string; line: OrderWindowLine }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  if (!line.canDelete) return null;
  return (
    <>
      <button
        type="button"
        className={`${"mg-btn"} ${"mg-danger"} ${"mg-iconBtn"}`}
        title={error ?? "Șterge"}
        disabled={pending}
        onClick={() => {
          if (!window.confirm("Ștergeți acest produs din comandă?")) return;
          startTransition(async () => {
            const result =
              line.kind === "configured"
                ? await removeOrderMirrorAction({ orderId, mirrorKey: line.id })
                : await deleteProductionLineAction(orderId, line.id);
            if (!result.ok) {
              setError(result.message);
              return;
            }
            setError(null);
            router.refresh();
          });
        }}
      >
        <Trash2 className="size-3.5" />
      </button>
    </>
  );
}

function OrderForm({ order }: { order: OrderWindowData }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [total, setTotal] = useState(String(order.retailPrice));
  const [advance, setAdvance] = useState(String(order.advanceAmount));
  const [balance, setBalance] = useState(
    String(
      order.balanceAmount == null
        ? Math.max(0, Math.round(order.retailPrice - order.advanceAmount))
        : order.balanceAmount,
    ),
  );

  function syncBalance(nextTotal: string, nextAdvance: string) {
    const totalValue = Number(nextTotal);
    const advanceValue = Number(nextAdvance);
    if (Number.isFinite(totalValue) && Number.isFinite(advanceValue)) {
      setBalance(String(Math.max(0, Math.round(totalValue - advanceValue))));
    }
  }

  const snapshot = [
    order.status,
    order.retailPrice,
    order.advanceAmount,
    order.balanceAmount ?? "",
    order.advanceMethod ?? "",
    order.balanceMethod ?? "",
    order.discountNote ?? "",
    order.productionDays ?? "",
    order.comment ?? "",
    order.customerCompany ?? "",
    order.customerName,
    order.customerPhone,
    order.customerPhoneExtra ?? "",
    order.customerEmail ?? "",
    order.deliveryAddress ?? "",
    order.customerKind,
    order.leadSource ?? "",
    order.interests ?? "",
    order.wishes ?? "",
  ].join("|");

  return (
    <form
      key={snapshot}
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const read = (name: string) => String(form.get(name) ?? "");
        startTransition(async () => {
          const result = await updateStaffOrderWindowAction(order.id, {
            status: read("status"),
            total,
            advance,
            balance,
            advanceMethod: read("advanceMethod"),
            balanceMethod: read("balanceMethod"),
            discountNote: read("discountNote"),
            productionDays: read("productionDays"),
            comment: read("comment"),
            company: read("company"),
            customerName: read("customerName"),
            phone: read("phone"),
            phoneExtra: read("phoneExtra"),
            email: read("email"),
            address: read("address"),
            customerKind: read("customerKind"),
            source: read("source"),
            interests: read("interests"),
            wishes: read("wishes"),
          });
          if (!result.ok) {
            setNotice(null);
            setError(result.message);
            return;
          }
          setError(null);
          setNotice("Comanda a fost salvată.");
          router.refresh();
        });
      }}
    >
      {notice ? <p className={"mg-notice"}>{notice}</p> : null}
      <section className={"mg-panel"}>
        <header className={"mg-panelHead"}>
          <h2>Comandă / status</h2>
        </header>
        <div>
          <Field label="Număr comandă">
            <input className={"mg-input"} value={order.number} readOnly />
          </Field>
          <Field label="Status comandă">
            <SelectBox
              name="status"
              allowEmpty={false}
              defaultValue={order.status}
              options={ORDER_STATUSES.map((status) => ({
                value: status,
                label: ORDER_STATUS_LABEL[status],
              }))}
            />
          </Field>
          <div className={"mg-submitRow"}>
            <button type="submit" className={`${"mg-btn"} ${"mg-primary"}`} disabled={pending}>
              Editează
            </button>
          </div>
        </div>
      </section>

      <section className={"mg-panel"}>
        <header className={"mg-panelHead"}>
          <h2>Date de plată</h2>
        </header>
        <div>
          <Field label="Cost total" required>
            <input
              className={"mg-input"}
              type="number"
              min={0}
              value={total}
              onChange={(event) => {
                setTotal(event.target.value);
                syncBalance(event.target.value, advance);
              }}
            />
          </Field>
          <Field label="Avans" required>
            <div className={"mg-split"}>
              <input
                className={"mg-input"}
                type="number"
                min={0}
                value={advance}
                onChange={(event) => {
                  setAdvance(event.target.value);
                  syncBalance(total, event.target.value);
                }}
              />
              <SelectBox
                name="advanceMethod"
                defaultValue={order.advanceMethod ?? ""}
                options={PAYMENT_METHODS.map((method) => ({
                  value: method.id,
                  label: method.label,
                }))}
              />
            </div>
          </Field>
          <Field label="Rest de plată">
            <div className={"mg-split"}>
              <input
                className={"mg-input"}
                type="number"
                min={0}
                value={balance}
                onChange={(event) => setBalance(event.target.value)}
              />
              <SelectBox
                name="balanceMethod"
                defaultValue={order.balanceMethod ?? ""}
                options={PAYMENT_METHODS.map((method) => ({
                  value: method.id,
                  label: method.label,
                }))}
              />
            </div>
          </Field>
          <Field label="Mărimea reducerii / comentariu">
            <input
              className={"mg-input"}
              name="discountNote"
              defaultValue={order.discountNote ?? ""}
              autoComplete="off"
            />
          </Field>
          <div className={"mg-submitRow"}>
            <button type="submit" className={`${"mg-btn"} ${"mg-primary"}`} disabled={pending}>
              Editează
            </button>
          </div>
        </div>
      </section>

      <section className={"mg-panel"}>
        <header className={"mg-panelHead"}>
          <h2>Condiții</h2>
        </header>
        <div>
          <Field label="Termen, zile lucrătoare">
            <input
              className={"mg-input"}
              type="number"
              min={1}
              name="productionDays"
              required
              defaultValue={order.productionDays ?? 14}
            />
          </Field>
          <Field label="Comentariu la comandă">
            <textarea
              className={"mg-textarea"}
              name="comment"
              rows={5}
              defaultValue={order.comment ?? ""}
            />
          </Field>
          <div className={"mg-submitRow"}>
            <button type="submit" className={`${"mg-btn"} ${"mg-primary"}`} disabled={pending}>
              Editează
            </button>
          </div>
        </div>
      </section>

      <section className={"mg-panel"}>
        <header className={"mg-panelHead"}>
          <h2>Număr comandă / date client</h2>
        </header>
        <div>
          <Field label="Companie">
            <input
              className={"mg-input"}
              name="company"
              defaultValue={order.customerCompany ?? ""}
              autoComplete="off"
            />
          </Field>
          <Field label="Nume client" required>
            <input
              className={"mg-input"}
              name="customerName"
              required
              defaultValue={order.customerName}
              autoComplete="off"
            />
          </Field>
          <Field label="Telefon" required>
            <input
              className={"mg-input"}
              name="phone"
              required
              defaultValue={order.customerPhone}
              autoComplete="off"
            />
          </Field>
          <Field label="Telefon suplimentar">
            <input
              className={"mg-input"}
              name="phoneExtra"
              defaultValue={order.customerPhoneExtra ?? ""}
              autoComplete="off"
            />
          </Field>
          <Field label="Email">
            <input
              className={"mg-input"}
              type="email"
              name="email"
              defaultValue={order.customerEmail ?? ""}
              autoComplete="off"
            />
          </Field>
          <Field label="Adresă">
            <textarea
              className={"mg-textarea"}
              name="address"
              rows={3}
              defaultValue={order.deliveryAddress ?? ""}
            />
          </Field>
          <Field label="Tip client">
            <div className={"mg-radios"}>
              {(Object.keys(CUSTOMER_KIND_LABEL) as Array<keyof typeof CUSTOMER_KIND_LABEL>).map(
                (kind) => (
                  <label key={kind}>
                    <input
                      type="radio"
                      name="customerKind"
                      value={kind}
                      defaultChecked={order.customerKind === kind}
                    />
                    {CUSTOMER_KIND_LABEL[kind]}
                  </label>
                ),
              )}
            </div>
          </Field>
          <div className={"mg-submitRow"}>
            <button type="submit" className={`${"mg-btn"} ${"mg-primary"}`} disabled={pending}>
              Editează
            </button>
          </div>
        </div>
      </section>

      <section className={"mg-panel"}>
        <header className={"mg-panelHead"}>
          <h2>Informații suplimentare</h2>
        </header>
        <div>
          <Field label="Cum ne-au găsit">
            <SelectBox
              name="source"
              defaultValue={order.leadSource ?? ""}
              options={LEAD_SOURCES.map((source) => ({ value: source.id, label: source.label }))}
            />
          </Field>
          <Field label="Au întrebat și alte produse">
            <textarea
              className={"mg-textarea"}
              name="interests"
              rows={5}
              defaultValue={order.interests ?? ""}
            />
          </Field>
          <Field label="Comentariu / dorințe">
            <textarea
              className={"mg-textarea"}
              name="wishes"
              rows={5}
              defaultValue={order.wishes ?? ""}
            />
          </Field>
        </div>
      </section>

      {error ? <p className={"mg-error"}>{error}</p> : null}
      <footer className={"mg-footer"}>
        <button type="submit" className={`${"mg-btn"} ${"mg-primary"}`} disabled={pending}>
          {pending ? "Se salvează..." : "Editează"}
        </button>
      </footer>
    </form>
  );
}

function RegistryPanel({ order }: { order: OrderWindowData }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  return (
    <section className={"mg-panel"}>
      <header className={"mg-panelHead"}>
        <h2>Client în registru</h2>
      </header>
      <div className={"mg-panelBody"}>
        {order.customer ? (
          <div className={"mg-registry"}>
            <Link href={`/admin/clienti/${order.customer.id}`} className={"mg-backLink"}>
              {order.customer.code} · {order.customer.displayName}
            </Link>
            <button
              type="button"
              className={`${"mg-btn"} ${"mg-default"}`}
              disabled={pending}
              onClick={() => {
                startTransition(async () => {
                  const result = await unlinkOrderCustomerAction(order.id);
                  if (!result.ok) {
                    setError(result.message);
                    return;
                  }
                  setError(null);
                  router.refresh();
                });
              }}
            >
              Desface asocierea
            </button>
          </div>
        ) : (
          <form
            className={"mg-registry"}
            onSubmit={(event) => {
              event.preventDefault();
              const customerCode = String(new FormData(event.currentTarget).get("customerCode") ?? "");
              startTransition(async () => {
                const result = await linkOrderCustomerAction({ orderId: order.id, customerCode });
                if (!result.ok) {
                  setError(result.message);
                  return;
                }
                setError(null);
                router.refresh();
              });
            }}
          >
            <input
              className={"mg-input"}
              name="customerCode"
              placeholder="Cod client"
              autoComplete="off"
              required
              minLength={3}
            />
            <button type="submit" className={`${"mg-btn"} ${"mg-primary"}`} disabled={pending}>
              Asociază
            </button>
          </form>
        )}
        {error ? <p className={"mg-error"}>{error}</p> : null}
      </div>
    </section>
  );
}

export function OrderWindow({
  order,
  lines,
  models,
  events,
  editLineId,
}: {
  order: OrderWindowData;
  lines: OrderWindowLine[];
  models: OrderWindowModel[];
  events: OrderStatusEvent[];
  editLineId?: string;
}) {
  const totals = lines.reduce(
    (sum, line) => ({
      product: sum.product + line.priceProduct,
      installation: sum.installation + line.priceInstallation,
      climbing: sum.climbing + line.priceClimbing,
      other: sum.other + line.priceOther,
    }),
    { product: 0, installation: 0, climbing: 0, other: 0 },
  );
  const grand = totals.product + totals.installation + totals.climbing + totals.other;

  return (
    <div className={"mg-window"}>
      <header className={"mg-pageHeader"}>
        <h2>{order.number}</h2>
        <div className={"mg-headerTools"}>
          <Link href="/admin/comenzi" className={"mg-backLink"}>
            Înapoi la comenzi
          </Link>
          <DeleteOrderButton orderId={order.id} number={order.number} appearance="text" />
        </div>
      </header>

      <section className={"mg-panel"}>
        <header className={"mg-panelHead"}>
          <h2>Produse</h2>
        </header>
        <div className={"mg-panelBody"}>
          <div className={"mg-toolbar"}>
            {ADD_BUTTONS.map((button) => (
              <AddProductButton
                key={button.type}
                orderId={order.id}
                itemType={button.type}
                label={button.label}
                tone={button.tone}
                models={models}
              />
            ))}
          </div>
          <div className={"mg-tableWrap"}>
            <table className={"mg-table"}>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Model</th>
                  <th>Înălțime</th>
                  <th>Lățime</th>
                  <th>Status</th>
                  <th>Asamblor</th>
                  <th>Contrapartidă</th>
                  <th>Metodă</th>
                  <th>Preț</th>
                  <th>Montaj</th>
                  <th>Urcare</th>
                  <th>Altele</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {lines.length === 0 ? (
                  <tr>
                    <td className={"mg-empty"} colSpan={13}>
                      Niciun produs încă.
                    </td>
                  </tr>
                ) : (
                  lines.map((line) => (
                    <tr key={line.id}>
                      <td>
                        <SortCell orderId={order.id} line={line} />
                      </td>
                      <td className={"mg-modelCell"}>
                        {line.title}
                        {line.quantity > 1 ? ` × ${line.quantity}` : ""}
                      </td>
                      <td>{line.heightMm ?? ""}</td>
                      <td>{line.widthMm ?? ""}</td>
                      <td>{line.statusLabel}</td>
                      <td>{line.collectorLabel}</td>
                      <td>{line.counterpartyLabel}</td>
                      <td>{line.handoverLabel}</td>
                      <td className={"mg-price"}>{money(line.priceProduct)}</td>
                      <td className={"mg-install"}>{money(line.priceInstallation)}</td>
                      <td className={"mg-climb"}>{money(line.priceClimbing)}</td>
                      <td className={"mg-climb"}>{money(line.priceOther)}</td>
                      <td className={"mg-actions"}>
                        <div className={"mg-actionsInner"}>
                          {line.editHref ? (
                            <Link
                              href={line.editHref}
                              className={`${"mg-btn"} ${"mg-primary"} ${"mg-iconBtn"}`}
                              title="Editează"
                            >
                              <Pencil className="size-3.5" />
                            </Link>
                          ) : (
                            <EditProductButton
                              orderId={order.id}
                              line={line}
                              models={models}
                              startOpen={editLineId === line.id}
                            />
                          )}
                          <DeleteLineButton orderId={order.id} line={line} />
                        </div>
                      </td>
                    </tr>
                  ))
                )}
                {lines.length > 0 ? (
                  <>
                    <tr>
                      <td />
                      <td className={"mg-bold"}>CALCUL</td>
                      <td />
                      <td />
                      <td />
                      <td />
                      <td />
                      <td />
                      <td className={"mg-price"}>{money(totals.product)}</td>
                      <td className={"mg-install"}>{money(totals.installation)}</td>
                      <td className={"mg-climb"}>{money(totals.climbing)}</td>
                      <td className={"mg-climb"}>{money(totals.other)}</td>
                      <td />
                    </tr>
                    <tr>
                      <td />
                      <td className={"mg-bold"}>TOTAL</td>
                      <td colSpan={6} />
                      <td className={"mg-total"}>{money(grand)}</td>
                      <td colSpan={4} />
                    </tr>
                  </>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <OrderForm order={order} />
      <RegistryPanel order={order} />

      <section className={"mg-panel"}>
        <header className={"mg-panelHead"}>
          <h2>Istoric status</h2>
        </header>
        <div className={"mg-panelBody"}>
          {events.length === 0 ? (
            <p className={"mg-muted"}>Nicio schimbare de status.</p>
          ) : (
            events.map((event) => (
              <div key={event.id} className={"mg-historyItem"}>
                <p>
                  {event.fromLabel} → {event.toLabel}
                </p>
                <p className={"mg-muted"}>
                  {event.when}
                  {event.note ? ` · ${event.note}` : ""}
                </p>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
