import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { chisinauMonthRange, summarizeMonth } from "@/modules/orders/dashboard";

describe("admin dashboard month", () => {
  it("uses the Chișinău month, including summer time", () => {
    const winter = chisinauMonthRange(new Date("2026-12-07T10:00:00.000Z"));
    assert.equal(winter.start.toISOString(), "2026-11-30T22:00:00.000Z");
    assert.equal(winter.end.toISOString(), "2026-12-31T22:00:00.000Z");
    assert.match(winter.label, /decembrie 2026/i);

    const summer = chisinauMonthRange(new Date("2026-07-15T10:00:00.000Z"));
    assert.equal(summer.start.toISOString(), "2026-06-30T21:00:00.000Z");
    assert.equal(summer.end.toISOString(), "2026-07-31T21:00:00.000Z");
  });

  it("averages the turnover across mirror pieces", () => {
    const summary = summarizeMonth([
      {
        retailPrice: 300,
        quantity: 5,
        lines: [{ quantity: 2 }, { quantity: 1 }],
      },
      { retailPrice: 100, quantity: 1, lines: [] },
    ]);
    assert.equal(summary.turnover, 400);
    assert.equal(summary.orders, 2);
    assert.equal(summary.items, 4);
    assert.equal(summary.average, 100);
  });

  it("returns a zero average when the month has no pieces", () => {
    const summary = summarizeMonth([]);
    assert.equal(summary.orders, 0);
    assert.equal(summary.items, 0);
    assert.equal(summary.average, 0);
  });
});
