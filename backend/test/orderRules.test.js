const test = require("node:test");
const assert = require("node:assert/strict");
const {
  validateItems,
  calculateOrder,
  validateShipping,
  canView,
  canTransition,
} = require("../utils/orderRules");
const id = "a".repeat(24),
  data = [{ _id: id, title: "Sample", price: 19.99, countInStock: 4 }];
test("prices and totals originate from catalogue, not the request", () => {
  const qty = validateItems([{ product: id, qty: 2, price: 0.01 }]);
  assert.deepEqual(calculateOrder(qty, data), {
    orderItems: [{ product: id, name: "Sample", qty: 2, price: 19.99 }],
    itemsPrice: 39.98,
    taxPrice: 4,
    shippingPrice: 0,
    totalPrice: 43.98,
  });
});
test("duplicate items aggregate before checking inventory", () => {
  const qty = validateItems([
    { product: id, qty: 3 },
    { product: id, qty: 2 },
  ]);
  assert.throws(() => calculateOrder(qty, data), /stock/);
});
test("reject invalid quantities and identifiers", () => {
  for (const qty of [0, -1, 1.2, "2", 100])
    assert.throws(() => validateItems([{ product: id, qty }]));
  assert.throws(() => validateItems([{ product: "bad", qty: 1 }]));
  assert.throws(() => validateItems([]));
});
test("reject unknown products", () =>
  assert.throws(() =>
    calculateOrder(validateItems([{ product: id, qty: 1 }]), []),
  ));
test("shipping is required and extra keys ignored", () => {
  assert.throws(() => validateShipping({ city: " " }));
  assert.deepEqual(
    validateShipping({
      address: " 100 Demo Rd ",
      city: "City",
      country: "Country",
      postalCode: "123",
      role: "admin",
    }),
    {
      address: "100 Demo Rd",
      city: "City",
      country: "Country",
      postalCode: "123",
    },
  );
});
test("order ownership and admin visibility", () => {
  const order = { user: { _id: "a" } };
  assert.equal(canView(order, { _id: "a", role: "user" }), true);
  assert.equal(canView(order, { _id: "b", role: "user" }), false);
  assert.equal(canView(order, { _id: "b", role: "admin" }), true);
});
test("status transitions are explicit and cannot mark a demo order paid", () => {
  assert.equal(canTransition("pending", "processing"), true);
  assert.equal(canTransition("processing", "shipped"), true);
  assert.equal(canTransition("shipped", "delivered"), true);
  for (const [from, to] of [
    ["pending", "paid"],
    ["pending", "delivered"],
    ["delivered", "pending"],
    ["cancelled", "processing"],
  ])
    assert.equal(canTransition(from, to), false);
});
