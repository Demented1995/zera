import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parseCreateStaffOrder } from "@/modules/orders/schemas";

const valid = {
  status: "NEW",
  total: "1500",
  advance: "500",
  balance: "1000",
  advanceMethod: "cash",
  balanceMethod: "mia",
  discountNote: "",
  productionDays: "10",
  comment: "Livrare vineri",
  company: "",
  customerName: "Ana Popescu",
  phone: "069123456",
  phoneExtra: "",
  email: "",
  address: "Chișinău",
  customerKind: "INDIVIDUAL",
  source: "instagram",
  interests: "",
  wishes: "",
};

describe("parseCreateStaffOrder", () => {
  it("accepts a complete staff order and keeps the typed balance", () => {
    const parsed = parseCreateStaffOrder(valid);
    assert.equal(parsed.ok, true);
    if (!parsed.ok) {
      return;
    }
    assert.equal(parsed.data.total, 1500);
    assert.equal(parsed.data.advance, 500);
    assert.equal(parsed.data.balance, 1000);
    assert.equal(parsed.data.phone.key, "069123456");
    assert.equal(parsed.data.productionDays, 10);
    assert.equal(parsed.data.source, "instagram");
  });

  it("rejects a missing name and an invalid phone", () => {
    const unnamed = parseCreateStaffOrder({ ...valid, customerName: "A" });
    assert.equal(unnamed.ok, false);
    const badPhone = parseCreateStaffOrder({ ...valid, phone: "12" });
    assert.equal(badPhone.ok, false);
  });
});
