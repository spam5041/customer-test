import { test } from "node:test";
import assert from "node:assert/strict";
import { snapshot, scenarios, money } from "./model.js";
import order from "./order.json" with { type: "json" };

test("Сразу после приёма нет предложений и суммы", () => {
  const { items, total, count } = snapshot(scenarios[0]);
  assert.equal(count, 0);
  assert.equal(total, null);
  assert.ok(
    items.every((item) => item.status === "pending" && !item.supplierName),
  );
});
test("Суммы строк и счёта совпадают с учебной заявкой", () => {
  const { items, total, count, payment } = snapshot(scenarios[1]);
  assert.equal(items.length, 10);
  assert.equal(count, 9);
  assert.equal(total, 13178600);
  assert.equal(total, order.totalKopecks);
  assert.equal(payment, "unpaid");
  for (const item of items.filter((item) => item.status === "matched")) {
    assert.equal(item.quantity * item.unitPriceKopecks, item.lineTotalKopecks);
  }
  assert.equal(items[9].status, "pending");
  assert.equal(money(items[9].lineTotalKopecks), "—");
  assert.notEqual(money(0), "—");
});
test("Недоступная позиция не меняет счёт при оплате и отгрузке", () => {
  for (const scenario of scenarios.slice(2)) {
    const data = snapshot(scenario);
    assert.equal(data.items[9].status, "unavailable");
    assert.equal(data.total, order.totalKopecks);
    assert.equal(data.payment, scenario.step === 2 ? "unpaid" : "paid");
  }
});
