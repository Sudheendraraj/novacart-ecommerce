const test = require("node:test");
const assert = require("node:assert/strict");
const { createApp } = require("../app");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Order = require("../models/Order");
const secret = "test-only-secret-not-for-real-use-123456";
test("HTTP route startup, auth, order ownership and admin access", async () => {
  process.env.JWT_SECRET = secret;
  const originalUser = User.findById,
    originalOrder = Order.findById;
  User.findById = (id) => ({
    select: async () =>
      id === "missing"
        ? null
        : { _id: id, role: id === "admin" ? "admin" : "user" },
  });
  Order.findById = () => ({
    populate: async () => ({
      _id: "order",
      user: { _id: "owner" },
      totalPrice: 10,
    }),
  });
  const server = createApp().listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  const base = "http://127.0.0.1:" + server.address().port;
  const get = (path, id) =>
    fetch(base + path, {
      headers: id
        ? { Authorization: "Bearer " + jwt.sign({ id }, secret) }
        : {},
    });
  try {
    assert.equal((await get("/api/health")).status, 200);
    assert.equal((await get("/api/orders/my-orders")).status, 401);
    assert.equal((await get("/api/orders/summary", "customer")).status, 403);
    assert.equal((await get("/api/orders/some-id", "another")).status, 404);
    assert.equal((await get("/api/orders/some-id", "owner")).status, 200);
    assert.equal((await get("/api/orders/some-id", "admin")).status, 200);
    assert.equal((await get("/api/orders/some-id", "missing")).status, 401);
    assert.equal((await get("/unknown")).status, 404);
  } finally {
    User.findById = originalUser;
    Order.findById = originalOrder;
    await new Promise((resolve) => server.close(resolve));
  }
});
