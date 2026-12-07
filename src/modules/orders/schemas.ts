import { z } from "zod";

import { customerConfigRequestSchema } from "@/modules/catalog/rules/schemas";
import { normalizeEmail, normalizePhone } from "@/modules/customers/normalize";
import { LEAD_SOURCES, ONE_CLICK_ADDRESS, PAYMENT_METHODS } from "@/modules/orders/public";

const ORDER_STATUS_VALUES = [
  "WAITING",
  "NEW",
  "SUCCESS_BALANCE",
  "CLOSED_SUCCESS",
  "REFUSED",
  "FAKE",
  "BRAK",
] as const;

const MIRROR_STATUS_VALUES = [
  "WAITING",
  "TO_START",
  "ORDERED",
  "PREPARATION",
  "SPEC_SENT",
  "ASSEMBLY_QUEUE",
  "SENT_TO_SANDBLAST",
  "ASSEMBLED",
  "CLOSED_SUCCESS",
  "REFUSED",
  "BRAK",
] as const;

const text = (max: number) =>
  z
    .string()
    .transform((value) =>
      value
        .replace(/<[^>]*>/g, "")
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
        .replace(/[ \t]+/g, " ")
        .trim()
        .slice(0, max),
    );

const placeOrderSchema = z
  .object({
    modelId: z.string().trim().min(1),
    request: customerConfigRequestSchema,
    customerName: text(200),
    customerPhone: z.string(),
    deliveryAddress: text(500),
  })
  .strict();

export type PlaceOrderData = {
  modelId: string;
  request: z.infer<typeof customerConfigRequestSchema>;
  customerName: string;
  customerPhone: { display: string; key: string };
  deliveryAddress: string;
};

const oneClickSchema = z
  .object({
    modelId: z.string().trim().min(1),
    request: customerConfigRequestSchema,
    customerName: text(200),
    customerPhone: z.string(),
    deliveryAddress: text(500).optional(),
  })
  .strict();

function optionalAddress(
  value: string | undefined,
): { ok: true; address: string } | { ok: false; message: string } {
  const address = value ?? "";
  if (address.length === 0) {
    return { ok: true, address: ONE_CLICK_ADDRESS };
  }
  if (address.length < 5) {
    return { ok: false, message: "Adresa este prea scurtă." };
  }
  return { ok: true, address };
}

export function parseOneClickOrder(
  raw: unknown,
): { ok: true; data: PlaceOrderData } | { ok: false; message: string } {
  const parsed = oneClickSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, message: "Datele cererii sunt invalide." };
  }
  if (parsed.data.customerName.length < 2) {
    return { ok: false, message: "Numele este obligatoriu." };
  }
  const phone = normalizePhone(parsed.data.customerPhone);
  if (!phone) {
    return { ok: false, message: "Numărul de telefon este invalid." };
  }
  const address = optionalAddress(parsed.data.deliveryAddress);
  if (!address.ok) {
    return address;
  }
  return {
    ok: true,
    data: {
      modelId: parsed.data.modelId,
      request: parsed.data.request,
      customerName: parsed.data.customerName,
      customerPhone: phone,
      deliveryAddress: address.address,
    },
  };
}

const projectSchema = z
  .object({
    customerName: text(200),
    customerPhone: z.string(),
    deliveryAddress: text(500).optional(),
    message: text(1000).optional(),
  })
  .strict();

export type CustomProjectData = {
  customerName: string;
  customerPhone: { display: string; key: string };
  deliveryAddress: string;
  message: string;
};

export function parseCustomProject(
  raw: unknown,
): { ok: true; data: CustomProjectData } | { ok: false; message: string } {
  const parsed = projectSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, message: "Datele cererii sunt invalide." };
  }
  if (parsed.data.customerName.length < 2) {
    return { ok: false, message: "Numele este obligatoriu." };
  }
  const phone = normalizePhone(parsed.data.customerPhone);
  if (!phone) {
    return { ok: false, message: "Numărul de telefon este invalid." };
  }
  const address = optionalAddress(parsed.data.deliveryAddress);
  if (!address.ok) {
    return address;
  }
  return {
    ok: true,
    data: {
      customerName: parsed.data.customerName,
      customerPhone: phone,
      deliveryAddress: address.address === ONE_CLICK_ADDRESS ? "" : address.address,
      message: parsed.data.message ?? "",
    },
  };
}

export function parsePlaceOrder(
  raw: unknown,
): { ok: true; data: PlaceOrderData } | { ok: false; message: string } {
  const parsed = placeOrderSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, message: "Datele comenzii sunt invalide." };
  }
  if (parsed.data.customerName.length < 2) {
    return { ok: false, message: "Numele este obligatoriu." };
  }
  const phone = normalizePhone(parsed.data.customerPhone);
  if (!phone) {
    return { ok: false, message: "Numărul de telefon este invalid." };
  }
  if (parsed.data.deliveryAddress.length < 5) {
    return { ok: false, message: "Adresa de livrare este obligatorie." };
  }
  return {
    ok: true,
    data: {
      modelId: parsed.data.modelId,
      request: parsed.data.request,
      customerName: parsed.data.customerName,
      customerPhone: phone,
      deliveryAddress: parsed.data.deliveryAddress,
    },
  };
}

const statusSchema = z
  .object({
    orderId: z.string().trim().min(1),
    status: z.enum(ORDER_STATUS_VALUES),
    note: text(500),
  })
  .strict();

const mirrorStatusSchema = z
  .object({
    orderId: z.string().trim().min(1),
    mirrorKey: z.string().trim().min(1),
    status: z.enum(MIRROR_STATUS_VALUES),
  })
  .strict();

export function parseMirrorStatus(
  raw: unknown,
):
  | {
      ok: true;
      data: { orderId: string; mirrorKey: string; status: (typeof MIRROR_STATUS_VALUES)[number] };
    }
  | { ok: false; message: string } {
  const parsed = mirrorStatusSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, message: "Statutul oglinzii este invalid." };
  }
  return { ok: true, data: parsed.data };
}

export function parseOrderStatus(
  raw: unknown,
):
  | { ok: true; data: { orderId: string; status: (typeof ORDER_STATUS_VALUES)[number]; note: string | null } }
  | { ok: false; message: string } {
  const parsed = statusSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, message: "Statusul comenzii este invalid." };
  }
  return {
    ok: true,
    data: {
      orderId: parsed.data.orderId,
      status: parsed.data.status,
      note: parsed.data.note.length > 0 ? parsed.data.note : null,
    },
  };
}

const advanceSchema = z
  .object({
    orderId: z.string().trim().min(1),
    advanceAmount: z.number().finite().min(0).max(1_000_000),
  })
  .strict();

export function parseOrderAdvance(
  raw: unknown,
): { ok: true; data: { orderId: string; advanceAmount: number } } | { ok: false; message: string } {
  const parsed = advanceSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, message: "Avansul este invalid." };
  }
  const advance = Math.round(parsed.data.advanceAmount * 100) / 100;
  if (Math.abs(advance - parsed.data.advanceAmount) > 0.001) {
    return { ok: false, message: "Avansul poate avea cel mult două zecimale." };
  }
  return { ok: true, data: { orderId: parsed.data.orderId, advanceAmount: advance } };
}

const linkSchema = z
  .object({
    orderId: z.string().trim().min(1),
    customerCode: text(40),
  })
  .strict();

export function parseOrderCustomerLink(
  raw: unknown,
): { ok: true; data: { orderId: string; customerCode: string } } | { ok: false; message: string } {
  const parsed = linkSchema.safeParse(raw);
  if (!parsed.success || parsed.data.customerCode.length < 3) {
    return { ok: false, message: "Codul clientului este invalid." };
  }
  return { ok: true, data: parsed.data };
}

const PAYMENT_METHOD_IDS = ["", ...PAYMENT_METHODS.map((item) => item.id)] as [
  string,
  ...string[],
];
const LEAD_SOURCE_IDS = ["", ...LEAD_SOURCES.map((item) => item.id)] as [string, ...string[]];

const moneyInput = z.union([z.number(), z.string()]).transform((value, ctx) => {
  const raw = String(value).trim().replace(",", ".");
  const amount = Number(raw);
  if (!raw || !Number.isFinite(amount) || amount < 0 || amount > 10_000_000) {
    ctx.addIssue({ code: "custom", message: "Sumă invalidă" });
    return z.NEVER;
  }
  return Math.round(amount * 100) / 100;
});

const staffOrderSchema = z
  .object({
    status: z.enum(ORDER_STATUS_VALUES),
    total: moneyInput,
    advance: moneyInput,
    balance: moneyInput,
    advanceMethod: z.enum(PAYMENT_METHOD_IDS).default(""),
    balanceMethod: z.enum(PAYMENT_METHOD_IDS).default(""),
    discountNote: text(300),
    productionDays: z.coerce.number().int().min(1).max(365),
    comment: text(2000),
    company: text(200),
    customerName: text(200),
    phone: z.string(),
    phoneExtra: z.string().optional().default(""),
    email: z.string().optional().default(""),
    address: text(500),
    customerKind: z.enum(["INDIVIDUAL", "COMPANY"]),
    source: z.enum(LEAD_SOURCE_IDS).default(""),
    interests: text(2000),
    wishes: text(2000),
  })
  .strict();

export type StaffOrderInput = {
  status: (typeof ORDER_STATUS_VALUES)[number];
  total: number;
  advance: number;
  balance: number;
  advanceMethod: string;
  balanceMethod: string;
  discountNote: string;
  productionDays: number;
  comment: string;
  company: string;
  customerName: string;
  phone: { display: string; key: string };
  phoneExtra: string;
  email: string;
  address: string;
  customerKind: "INDIVIDUAL" | "COMPANY";
  source: string;
  interests: string;
  wishes: string;
};

export function parseCreateStaffOrder(
  raw: unknown,
): { ok: true; data: StaffOrderInput } | { ok: false; message: string } {
  const parsed = staffOrderSchema.safeParse(raw);
  if (!parsed.success) {
    const issue = parsed.error.issues[0]?.message ?? "";
    if (issue === "Sumă invalidă") {
      return { ok: false, message: "Completează costul total, avansul și soldul." };
    }
    return { ok: false, message: "Completează statusul, sumele și termenul." };
  }
  if (parsed.data.customerName.length < 2) {
    return { ok: false, message: "Scrie numele clientului." };
  }
  const phone = normalizePhone(parsed.data.phone);
  if (!phone) {
    return { ok: false, message: "Numărul de telefon este invalid." };
  }
  const extraRaw = parsed.data.phoneExtra.trim();
  let phoneExtra = "";
  if (extraRaw) {
    const extra = normalizePhone(extraRaw);
    if (!extra) {
      return { ok: false, message: "Numărul suplimentar este invalid." };
    }
    phoneExtra = extra.display;
  }
  const email = normalizeEmail(parsed.data.email);
  if (!email) {
    return { ok: false, message: "Emailul este invalid." };
  }
  return {
    ok: true,
    data: {
      ...parsed.data,
      phone,
      phoneExtra,
      email: email.display ?? "",
    },
  };
}
