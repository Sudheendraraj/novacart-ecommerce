const test = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");
const { createApp } = require("../app");
const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");
test("POST checkout enforces catalogue price and stock over HTTP with fixtures", async () => {
  process.env.JWT_SECRET = "unit-test-only-secret-abcdefghijklmnopqrstuvwxyz";
  const id = "a".repeat(24);
  const previous = {
    user: User.findById,
    products: Product.find,
    order: Order.create,
  };
  User.findById = () => ({
    select: async () => ({ _id: "customer", role: "user" }),
  });
  Product.find = async () => [
    { _id: id, title: "Sample headset", price: 20, countInStock: 3 },
  ];
  let created;
  Order.create = async (body) => {
    created = body;
    return { ...body, _id: "fixture-order" };
  };
  const server = createApp().listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  const base = "http://127.0.0.1:" + server.address().port;
  const token = jwt.sign({ id: "customer" }, process.env.JWT_SECRET);
  const post = (body) =>
    fetch(base + "/api/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + token,
      },
      body: JSON.stringify(body),
    });
  const shippingAddress = {
    address: "100 Demo Road",
    city: "Demo City",
    postalCode: "12345",
    country: "Demo",
  };
  try {
    const response = await post({
      orderItems: [{ product: id, qty: 2, price: 0.01 }],
      totalPrice: 0.02,
      user: "victim",
      status: "paid",
      shippingAddress,
      paymentMethod: "demo",
    });
    assert.equal(response.status, 201);
    assert.equal(created.totalPrice, 44);
    assert.equal(created.user, "customer");
    assert.equal(created.status, undefined);
    assert.equal(created.orderItems[0].price, 20);
    assert.equal(
      (
        await post({
          orderItems: [{ product: id, qty: 4 }],
          shippingAddress,
          paymentMethod: "demo",
        })
      ).status,
      400,
    );
    assert.equal(
      (
        await post({
          orderItems: [{ product: id, qty: 1 }],
          shippingAddress,
          paymentMethod: "credit-card",
        })
      ).status,
      400,
    );
  } finally {
    User.findById = previous.user;
    Product.find = previous.products;
    Order.create = previous.order;
    await new Promise((resolve) => server.close(resolve));
  }
});
