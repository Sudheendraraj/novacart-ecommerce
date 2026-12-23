import axios from "axios";
import { categories, products, sampleOrders } from "../data/demo";
export const isDemo = import.meta.env.VITE_MODE !== "api";
const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE || "http://localhost:5000",
  timeout: 10000,
});
const error = (message) => new Error(message);
const read = (key, fallback) => {
  try {
    return JSON.parse(sessionStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};
const save = (key, value) => sessionStorage.setItem(key, JSON.stringify(value));
const demoOrders = () => read("nova-demo-orders", []);
export const session = () => read("nova-user", null);
export const setSession = (user) => {
  if (user) save("nova-user", user);
  else sessionStorage.removeItem("nova-user");
};
function assertAdmin(user) {
  if (user?.role !== "admin") throw error("Administrator access required");
}
export async function request(path, { method = "GET", body, params } = {}) {
  const user = session();
  if (!isDemo) {
    try {
      return (
        await client.request({
          url: path,
          method,
          data: body,
          params,
          headers: user?.token ? { Authorization: "Bearer " + user.token } : {},
        })
      ).data;
    } catch (e) {
      throw error(
        e.response?.data?.message ||
          "Could not reach the API. Check the backend and try again.",
      );
    }
  }
  if (path === "/api/categories") return categories;
  if (path === "/api/products" && method === "GET") {
    const q = params || {};
    let list = products.filter(
      (p) =>
        (!q.search ||
          (p.title + " " + p.description)
            .toLowerCase()
            .includes(q.search.toLowerCase())) &&
        (!q.category || p.category._id === q.category) &&
        p.price >= Number(q.min || 0) &&
        p.price <= Number(q.max || 100000),
    );
    if (q.sort === "price_asc") list.sort((a, b) => a.price - b.price);
    else if (q.sort === "price_desc") list.sort((a, b) => b.price - a.price);
    else if (q.sort === "rating") list.sort((a, b) => b.ratings - a.ratings);
    else list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const limit = Number(q.limit || 12),
      page = Number(q.page || 1);
    return {
      products: list.slice((page - 1) * limit, page * limit),
      total: list.length,
      pages: Math.ceil(list.length / limit),
      page,
    };
  }
  if (path.startsWith("/api/products/") && method === "GET") {
    const p = products.find((p) => p._id === path.split("/")[3]);
    if (!p) throw error("Product not found");
    return p;
  }
  if (path === "/api/auth/profile") {
    if (!user) throw error("Sign in required");
    return user;
  }
  if (path === "/api/orders" && method === "POST") {
    if (user?.role !== "user")
      throw error("Use the demo shopper to place an order.");
    const items = body.orderItems.map((i) => {
      const p = products.find((p) => p._id === i.product);
      if (!p || !Number.isInteger(i.qty) || i.qty < 1 || i.qty > p.countInStock)
        throw error("Invalid quantity");
      return { product: p._id, name: p.title, qty: i.qty, price: p.price };
    });
    const itemsPrice =
      items.reduce((sum, i) => sum + Math.round(i.price * 100) * i.qty, 0) /
      100;
    const taxPrice = Math.round(itemsPrice * 10) / 100;
    const o = {
      _id: "DEMO-" + Date.now(),
      user: { name: user.name },
      orderItems: items,
      itemsPrice,
      taxPrice,
      shippingPrice: 0,
      totalPrice: Math.round((itemsPrice + taxPrice) * 100) / 100,
      status: "pending",
      createdAt: new Date().toISOString(),
      shippingAddress: body.shippingAddress,
      paymentMethod: "demo",
    };
    save("nova-demo-orders", [o, ...demoOrders()]);
    return o;
  }
  if (path === "/api/orders/my-orders") {
    if (!user) throw error("Sign in required");
    return demoOrders();
  }
  if (path === "/api/orders") {
    assertAdmin(user);
    return [...sampleOrders, ...demoOrders()];
  }
  if (path.startsWith("/api/orders/") && method === "GET") {
    if (!user) throw error("Sign in required");
    const list =
      user.role === "admin" ? [...sampleOrders, ...demoOrders()] : demoOrders();
    const o = list.find((o) => o._id === path.split("/")[3]);
    if (!o) throw error("Order not found");
    return o;
  }
  throw error("This operation is not available in the read-only demo.");
}
