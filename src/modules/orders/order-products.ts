/**
 * Linii de producție pe comanda deschisă (stoc, oglindă la comandă, sticlă,
 * Hollywood, accesorii). Prețurile sunt cele introduse de operator, nu un
 * catalog. Sumele nu se înmulțesc cu cantitatea: cantitatea e informativă.
 */
import type { MirrorStatus } from "@/generated/prisma/client";

import { MIRROR_STATUSES } from "@/modules/orders/public";

export const PRODUCT_TYPES = ["stoc", "mirror", "glass", "hollywood", "other"] as const;
export type ProductType = (typeof PRODUCT_TYPES)[number];

export const PRODUCT_TYPE_LABEL: Record<ProductType, string> = {
  stoc: "Oglindă stoc",
  mirror: "Oglindă la comandă",
  glass: "Rafturi / sticlă",
  hollywood: "Oglindă de machiaj",
  other: "Accesorii / altele",
};

export const ORDER_COUNTERPARTIES = [
  { id: "glasshop", label: "Glass Shop" },
  { id: "mirotex", label: "Mirotex" },
  { id: "vornicel", label: "Vornicel" },
  { id: "radeva", label: "Radeva" },
  { id: "sebas", label: "Sebas" },
  { id: "alumir", label: "Alumir" },
  { id: "miroled", label: "Miroled 100%" },
  { id: "miranza", label: "Miranzota 100%" },
  { id: "grivalent", label: "Grivalent Lux" },
  { id: "ovirro", label: "Ovirro" },
  { id: "mobila", label: "Mobilă / Slava" },
  { id: "glassmaster", label: "Glassmaster" },
  { id: "canvas", label: "Există pânză" },
  { id: "blank", label: "Există semifabricat" },
  { id: "stoc", label: "Stoc gata" },
] as const;

export const ORDER_COLLECTORS = [
  { id: "collector_1", label: "Iurie" },
  { id: "collector_2", label: "Alexandru" },
  { id: "collector_3", label: "Dmitri" },
  { id: "collector_4", label: "Andrei" },
] as const;

export const HANDOVER_METHODS = [
  { id: "self", label: "Ridicare personală" },
  { id: "installation", label: "Montaj" },
  { id: "delivery", label: "Livrare" },
  { id: "novapost", label: "Livrare NovaPost" },
] as const;

export const PACKAGING_OPTIONS = [
  { id: "film", label: "Folie" },
  { id: "simple", label: "Carton / polistiren" },
  { id: "high", label: "Lemn / OSB" },
] as const;

const LED_COLORS = ["no_led", "3000k", "4000k", "6000k"] as const;
const HEATER_TYPES = ["no_heater", "no_touch", "with_touch"] as const;
const GLASS_TYPES = ["float", "diamant", "bronze", "gray"] as const;
const MIRROR_GLASS = [...GLASS_TYPES, "old"] as const;
const THICKNESS = ["4", "6", "8", "10"] as const;
const YES_NO = ["true", "false"] as const;
const FIX_COLORS = ["chrome", "satin", "black", "gold"] as const;
const FIX_COUNTS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"] as const;
const FACET = ["10", "15", "20"] as const;
const FASTENER = ["pasting", "simple", "frame"] as const;
const LED_PICK = ["3000k", "4000k", "6000k", "other"] as const;
const LED_STRIP = ["standart", "cob", "other"] as const;
const SWITCHES = ["none", "mecanic", "touch", "movement", "other"] as const;
const BULB_SWITCHES = ["mecanic", "touch", "other"] as const;
const DIFFUSER = ["mecanic", "touch", "other"] as const;
const HEATER_SIZE = ["small", "big"] as const;
const VERTICAL = ["top", "middle", "bottom"] as const;
const HORIZONTAL = ["top", "middle", "bottom"] as const;
const FRAME = ["simple", "ambilight", "alumir", "glasshop", "mdf", "wood", "other"] as const;

export const SPEC_LABEL: Record<string, string> = {
  no_led: "Fără iluminare",
  "3000k": "3000 K",
  "4000k": "4000 K",
  "6000k": "6000 K",
  other: "Altceva",
  no_heater: "Fără încălzire",
  no_touch: "Touch x1 (senzor comun)",
  with_touch: "Touch x2 (senzor separat)",
  float: "Standard",
  diamant: "Diamant",
  bronze: "Bronz",
  gray: "Grafit",
  old: "Învechită",
  true: "Da",
  false: "Nu",
  chrome: "Crom",
  satin: "Satin",
  black: "Negru",
  gold: "Auriu",
  pasting: "Lipire",
  simple: "Prindere standard",
  frame: "Prindere cu cadru",
  standart: "Standard 15W",
  cob: "COB 10W",
  none: "Fără",
  mecanic: "Buton mecanic",
  touch: "Senzor touch",
  movement: "Senzor de mișcare",
  small: "300×400 mm",
  big: "400×500 mm",
  top: "Sus",
  middle: "La mijloc",
  bottom: "Jos",
  left: "Stânga",
  center: "Centru",
  right: "Dreapta",
  ambilight: "Ambilight",
  alumir: "Aluminiu dreptunghiular (fațadă)",
  glasshop: "Aluminiu figurat",
  mdf: "MDF vopsit",
  wood: "Lemn",
};

/** Etichete care diferă de cele generale, pe câmp. */
export const SPEC_FIELD_LABEL: Record<string, Record<string, string>> = {
  fastener: { simple: "Prindere standard", frame: "Prindere cu cadru" },
  diffuser: { mecanic: "Profil de aluminiu", touch: "Plexiglas" },
  frame_type: {
    simple: "Cornier aluminiu 10 mm",
    frame: "MDF / PAL",
  },
  vertical_placement: { top: "Sus", middle: "La mijloc", bottom: "Jos" },
  horizontal_placement: { top: "Stânga", middle: "Centru", bottom: "Dreapta" },
};

export function specLabel(field: string, value: string): string {
  return SPEC_FIELD_LABEL[field]?.[value] ?? SPEC_LABEL[value] ?? value;
}

export type SpecChoice = { value: string; label: string };

export type SpecField = {
  key: string;
  label: string;
  required?: boolean;
  kind: "select" | "text" | "textarea";
  options?: readonly SpecChoice[];
};

export type SpecSection = {
  title: string;
  fields: readonly SpecField[];
};

function choices(values: readonly string[], field = ""): SpecChoice[] {
  return values.map((value) => ({ value, label: specLabel(field, value) }));
}

function mmChoices(values: readonly string[]): SpecChoice[] {
  return values.map((value) => ({ value, label: `${value} mm` }));
}

const select = (
  key: string,
  label: string,
  values: readonly string[],
  required = false,
  field = key,
): SpecField => ({
  key,
  label,
  required,
  kind: "select",
  options: choices(values, field),
});

const textField = (key: string, label: string, kind: "text" | "textarea" = "text"): SpecField => ({
  key,
  label,
  kind,
});

export const PRODUCT_FORM: Record<ProductType, readonly SpecSection[]> = {
  stoc: [
    {
      title: "Configurație",
      fields: [
        select("led_color", "Culoarea benzii", LED_COLORS, true),
        select("heater_type", "Încălzire", HEATER_TYPES, true),
      ],
    },
  ],
  glass: [
    {
      title: "Sticlă",
      fields: [
        select("glass_type", "Sticlă", GLASS_TYPES, true),
        select("processing", "Prelucrare", YES_NO, true),
        { key: "glass_thick", label: "Grosimea sticlei", required: true, kind: "select", options: mmChoices(THICKNESS) },
        select("glass_tempering", "Călire / securizat", YES_NO),
        select("glass_frosting", "Sablare / matuire", YES_NO),
      ],
    },
    {
      title: "Prindere",
      fields: [
        select("glass_fix_color", "Culoarea prinderilor", FIX_COLORS),
        {
          key: "glass_fix_count",
          label: "Număr de prinderi",
          kind: "select",
          options: FIX_COUNTS.map((value) => ({ value, label: value })),
        },
      ],
    },
  ],
  mirror: [
    {
      title: "Pânză de oglindă",
      fields: [
        select("glass_type", "Oglindă", MIRROR_GLASS, true),
        select("processing", "Prelucrare", YES_NO, true),
        { key: "fatet", label: "Fațetă", kind: "select", options: mmChoices(FACET) },
        textField("radius", "Rotunjirea colțurilor"),
        textField("glass_comment", "Comentariu", "textarea"),
      ],
    },
    {
      title: "Fără iluminare",
      fields: [
        select("fastener", "Prindere", FASTENER),
        textField("fix_comment", "Comentariu", "textarea"),
      ],
    },
    {
      title: "Iluminare în față",
      fields: [
        select("front_led_color", "Culoarea benzii LED", LED_PICK),
        select("front_led_type", "Tipul benzii LED", LED_STRIP),
        select("front_switch", "Întrerupător", SWITCHES),
        textField("indent", "Distanța până la sablare"),
        textField("blast", "Lățimea sablării"),
        textField("front_comment", "Comentariu", "textarea"),
      ],
    },
    {
      title: "Iluminare în spate",
      fields: [
        select("back_led_color", "Culoarea benzii LED", LED_PICK),
        select("back_led_type", "Tipul benzii LED", LED_STRIP),
        select("diffuser", "Difuzor", DIFFUSER),
        select("back_switch", "Întrerupător", SWITCHES),
        textField("back_comment", "Comentariu", "textarea"),
      ],
    },
    {
      title: "Încălzire",
      fields: [
        select("heater_size", "Dimensiunea elementului", HEATER_SIZE),
        textField("heater_count", "Cantitate"),
        select("heater_switch", "Întrerupător", SWITCHES),
        textField("heater_comment", "Comentariu", "textarea"),
      ],
    },
    {
      title: "Poziția senzorilor / butoanelor",
      fields: [
        select("vertical_placement", "Pe verticală", VERTICAL),
        select("horizontal_placement", "Pe orizontală", HORIZONTAL),
        textField("touch_comment", "Comentariu", "textarea"),
      ],
    },
    {
      title: "Ramă",
      fields: [
        select("frame_type", "Tipul ramei", FRAME),
        textField("frame_code", "Model / cod"),
        textField("frame_color", "Culoare / RAL"),
        textField("frame_comment", "Comentariu", "textarea"),
      ],
    },
    {
      title: "Opțiuni suplimentare",
      fields: [
        textField("option", "Denumirea opțiunilor"),
        textField("option_comment", "Comentariu", "textarea"),
      ],
    },
  ],
  hollywood: [
    {
      title: "Pânză de oglindă",
      fields: [
        select("glass_type", "Oglindă", MIRROR_GLASS, true),
        select("processing", "Prelucrare", YES_NO, true),
        textField("glass_comment", "Comentariu", "textarea"),
      ],
    },
    {
      title: "Iluminare",
      fields: [
        select("bulb_color", "Culoarea becurilor LED", LED_PICK),
        select("bulb_switch", "Întrerupător", BULB_SWITCHES),
        textField("bulb_count", "Număr de becuri"),
        textField("bulb_comment", "Comentariu", "textarea"),
      ],
    },
    {
      title: "Ramă / încadrare",
      fields: [
        select("frame_type", "Tipul ramei", ["frame"]),
        textField("frame_color", "Culoarea ramei"),
        textField("frame_comment", "Comentariu", "textarea"),
      ],
    },
    {
      title: "Opțiuni suplimentare",
      fields: [
        textField("option", "Denumirea opțiunilor"),
        textField("option_comment", "Comentariu", "textarea"),
      ],
    },
  ],
  other: [],
};

export function readCustomName(spec: unknown): string {
  if (!spec || typeof spec !== "object" || Array.isArray(spec)) return "";
  const value = (spec as Record<string, unknown>).custom_name;
  return typeof value === "string" ? value : "";
}

export function readSpec(spec: unknown): Record<string, string> {
  if (!spec || typeof spec !== "object" || Array.isArray(spec)) return {};
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(spec as Record<string, unknown>)) {
    if (key === "custom_name") continue;
    if (typeof value === "string") out[key] = value;
  }
  return out;
}

type Rule =
  | { kind: "enum"; values: readonly string[] }
  | { kind: "text"; max: number }
  | { kind: "count"; max: number };

const SPEC: Record<ProductType, Record<string, Rule>> = {
  stoc: {
    led_color: { kind: "enum", values: LED_COLORS },
    heater_type: { kind: "enum", values: HEATER_TYPES },
  },
  glass: {
    glass_type: { kind: "enum", values: GLASS_TYPES },
    processing: { kind: "enum", values: YES_NO },
    glass_thick: { kind: "enum", values: THICKNESS },
    glass_tempering: { kind: "enum", values: YES_NO },
    glass_frosting: { kind: "enum", values: YES_NO },
    glass_fix_color: { kind: "enum", values: FIX_COLORS },
    glass_fix_count: { kind: "enum", values: FIX_COUNTS },
  },
  mirror: {
    glass_type: { kind: "enum", values: MIRROR_GLASS },
    processing: { kind: "enum", values: YES_NO },
    fatet: { kind: "enum", values: FACET },
    radius: { kind: "text", max: 80 },
    glass_comment: { kind: "text", max: 500 },
    fastener: { kind: "enum", values: FASTENER },
    fix_comment: { kind: "text", max: 500 },
    front_led_color: { kind: "enum", values: LED_PICK },
    front_led_type: { kind: "enum", values: LED_STRIP },
    front_switch: { kind: "enum", values: SWITCHES },
    indent: { kind: "text", max: 80 },
    blast: { kind: "text", max: 80 },
    front_comment: { kind: "text", max: 500 },
    back_led_color: { kind: "enum", values: LED_PICK },
    back_led_type: { kind: "enum", values: LED_STRIP },
    diffuser: { kind: "enum", values: DIFFUSER },
    back_switch: { kind: "enum", values: SWITCHES },
    back_comment: { kind: "text", max: 500 },
    heater_size: { kind: "enum", values: HEATER_SIZE },
    heater_count: { kind: "count", max: 99 },
    heater_switch: { kind: "enum", values: SWITCHES },
    heater_comment: { kind: "text", max: 500 },
    vertical_placement: { kind: "enum", values: VERTICAL },
    horizontal_placement: { kind: "enum", values: HORIZONTAL },
    touch_comment: { kind: "text", max: 500 },
    frame_type: { kind: "enum", values: FRAME },
    frame_code: { kind: "text", max: 120 },
    frame_color: { kind: "text", max: 120 },
    frame_comment: { kind: "text", max: 500 },
    option: { kind: "text", max: 200 },
    option_comment: { kind: "text", max: 500 },
  },
  hollywood: {
    glass_type: { kind: "enum", values: MIRROR_GLASS },
    processing: { kind: "enum", values: YES_NO },
    glass_comment: { kind: "text", max: 500 },
    bulb_color: { kind: "enum", values: LED_PICK },
    bulb_switch: { kind: "enum", values: BULB_SWITCHES },
    bulb_count: { kind: "count", max: 200 },
    bulb_comment: { kind: "text", max: 500 },
    frame_type: { kind: "enum", values: ["frame"] },
    frame_color: { kind: "text", max: 120 },
    frame_comment: { kind: "text", max: 500 },
    option: { kind: "text", max: 200 },
    option_comment: { kind: "text", max: 500 },
  },
  other: {},
};

const REQUIRED: Record<ProductType, string[]> = {
  stoc: ["led_color", "heater_type"],
  glass: ["glass_type", "processing", "glass_thick"],
  mirror: ["glass_type", "processing"],
  hollywood: ["glass_type", "processing"],
  other: [],
};

export function isProductType(value: string): value is ProductType {
  return (PRODUCT_TYPES as readonly string[]).includes(value);
}

export type ProductDraft = {
  itemType: ProductType;
  modelId: string | null;
  customName: string | null;
  heightMm: number | null;
  widthMm: number | null;
  quantity: number;
  mirrorStatus: MirrorStatus | null;
  materialStatuses: string[];
  collector: string | null;
  handoverMethod: string;
  packaging: string | null;
  configuratorLink: string | null;
  priceProduct: number;
  priceInstallation: number;
  priceClimbing: number;
  priceOther: number;
  comment: string | null;
  commentInstallation: string | null;
  spec: Record<string, string>;
};

function clean(value: string, max: number): string {
  return value.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim().slice(0, max);
}

function money(raw: string, label: string, required: boolean): number | string {
  const text = raw.trim();
  if (!text) return required ? `Completați ${label}.` : 0;
  if (!/^\d{1,7}$/.test(text)) return `${label} este un număr întreg.`;
  return Number(text);
}

function dimension(raw: string, label: string, required: boolean): number | null | string {
  const text = raw.trim();
  if (!text) return required ? `Completați ${label}.` : null;
  const value = Number(text);
  if (!Number.isInteger(value) || value < 1 || value > 20000) {
    return `${label} este între 1 și 20000 mm.`;
  }
  return value;
}

export function parseProduct(
  formData: FormData,
  itemType: ProductType
): ProductDraft | string {
  const modelId = String(formData.get("modelId") ?? "");
  const customName = clean(String(formData.get("name") ?? ""), 200);
  const height = dimension(String(formData.get("height") ?? ""), "înălțimea", itemType !== "other");
  const width = dimension(String(formData.get("width") ?? ""), "lățimea", itemType !== "other");
  if (typeof height === "string") return height;
  if (typeof width === "string") return width;
  if (itemType === "stoc" && !modelId) return "Alegeți modelul.";
  if (itemType !== "stoc" && !modelId && !customName) return "Alegeți modelul sau scrieți denumirea.";

  const quantityRaw = String(formData.get("quantity") ?? "1").trim() || "1";
  const quantity = Number(quantityRaw);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 999) {
    return "Cantitatea este între 1 și 999.";
  }

  const handover = String(formData.get("method") ?? "");
  if (!["self", "installation", "delivery", "novapost"].includes(handover)) {
    return "Alegeți metoda de predare.";
  }
  const packaging = String(formData.get("package") ?? "");
  if (packaging && !["film", "simple", "high"].includes(packaging)) return "Ambalajul nu este recunoscut.";

  const statusRaw = String(formData.get("productionStatus") ?? "").trim();
  const mirrorStatus = (statusRaw || "WAITING") as MirrorStatus;
  if (!(MIRROR_STATUSES as readonly string[]).includes(mirrorStatus)) {
    return "Statusul de producție nu este recunoscut.";
  }
  const collectorRaw = String(formData.get("collector") ?? "").trim();
  const collector = !collectorRaw || collectorRaw === "null" ? null : collectorRaw;
  if (collector && !ORDER_COLLECTORS.some((item) => item.id === collector)) {
    return "Asamblorul nu este recunoscut.";
  }
  const counterpartyIds = new Set<string>(ORDER_COUNTERPARTIES.map((item) => item.id));
  const materialStatuses = formData
    .getAll("materialStatus")
    .map(String)
    .filter((id, index, all) => counterpartyIds.has(id) && all.indexOf(id) === index)
    .slice(0, 16);
  const priceProduct = money(String(formData.get("priceProduct") ?? ""), "prețul produsului", true);
  const priceInstallation = money(String(formData.get("priceInstallation") ?? ""), "costul montajului", true);
  const priceClimbing = money(String(formData.get("priceClimbing") ?? ""), "costul urcării", true);
  const priceOther = money(String(formData.get("priceOther") ?? ""), "cheltuielile suplimentare", false);
  for (const value of [priceProduct, priceInstallation, priceClimbing, priceOther]) {
    if (typeof value === "string") return value;
  }

  const spec: Record<string, string> = {};
  for (const [key, rule] of Object.entries(SPEC[itemType])) {
    const raw = String(formData.get(`spec_${key}`) ?? "").trim();
    if (!raw) continue;
    if (rule.kind === "enum") {
      if (!rule.values.includes(raw)) return "O opțiune din specificație nu este recunoscută.";
      spec[key] = raw;
    } else if (rule.kind === "count") {
      const count = Number(raw);
      if (!Number.isInteger(count) || count < 1 || count > rule.max) {
        return "Cantitatea din specificație nu este validă.";
      }
      spec[key] = String(count);
    } else {
      const text = clean(raw, rule.max);
      if (text) spec[key] = text;
    }
  }
  for (const key of REQUIRED[itemType]) {
    if (!spec[key]) return "Completați câmpurile obligatorii din specificație.";
  }

  const link = clean(String(formData.get("configuratorLink") ?? ""), 300);
  return {
    itemType,
    modelId: modelId || null,
    customName: customName || null,
    heightMm: height,
    widthMm: width,
    quantity,
    mirrorStatus,
    materialStatuses,
    collector,
    handoverMethod: handover,
    packaging: packaging || null,
    configuratorLink: link || null,
    priceProduct: priceProduct as number,
    priceInstallation: priceInstallation as number,
    priceClimbing: priceClimbing as number,
    priceOther: priceOther as number,
    comment: clean(String(formData.get("comment") ?? ""), 2000) || null,
    commentInstallation: clean(String(formData.get("commentInstallation") ?? ""), 2000) || null,
    spec,
  };
}

export function productLineTotal(line: {
  priceProduct: number | null;
  priceInstallation: number | null;
  priceClimbing: number | null;
  priceOther: number | null;
}): number {
  return (line.priceProduct ?? 0) + (line.priceInstallation ?? 0) + (line.priceClimbing ?? 0) + (line.priceOther ?? 0);
}
