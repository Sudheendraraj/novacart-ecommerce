import React, { useState } from "react";
import { Link } from "react-router-dom";
import { request, isDemo } from "../utils/api";
import { State, useData, money, cat } from "../components/shared";
import { OrderTable, transitions } from "./Orders";

export function Admin() {
  const state = useData("/api/orders"),
    products = useData("/api/products", { limit: 60 });
  const orders = state.data || [],
    total = orders
      .filter((o) => o.status !== "cancelled")
      .reduce((a, b) => a + b.totalPrice, 0),
    statusCounts = Object.fromEntries(
      Object.keys(transitions).map((s) => [
        s,
        orders.filter((o) => o.status === s).length,
      ]),
    );
  const daily = Object.entries(
    orders.reduce((acc, o) => {
      const date = o.createdAt.slice(0, 10);
      if (o.status !== "cancelled") acc[date] = (acc[date] || 0) + o.totalPrice;
      return acc;
    }, {}),
  )
    .sort()
    .slice(-7);
  const max = Math.max(1, ...daily.map(([, v]) => v));
  return (
    <>
      <div className="section-head">
        <div>
          <span className="eyebrow">NOVACART ADMIN</span>
          <h1>Store overview</h1>
          <p>
            {isDemo
              ? "Read-only preview using synthetic orders."
              : "Order analytics from your database."}
          </p>
        </div>
        <div className="row">
          <Link className="button secondary" to="/admin/products">
            Products
          </Link>
          <Link className="button primary" to="/admin/orders">
            Manage orders
          </Link>
        </div>
      </div>
      <State state={state}>
        <div className="stats">
          <div className="panel">
            <small>Non-cancelled order value</small>
            <strong>{money(total)}</strong>
            <span>Not confirmed revenue</span>
          </div>
          <div className="panel">
            <small>Total orders</small>
            <strong>{orders.length}</strong>
            <span>All statuses</span>
          </div>
          <div className="panel">
            <small>Delivered</small>
            <strong>{statusCounts.delivered}</strong>
            <span>Completed delivery</span>
          </div>
          <div className="panel">
            <small>Low-stock products</small>
            <strong>
              {products.data
                ? products.data.products.filter((p) => p.countInStock < 10)
                    .length
                : "—"}
            </strong>
            <span>From up to 60 products</span>
          </div>
        </div>
        <div className="chart-grid">
          <div className="panel">
            <h2>Order value by day</h2>
            <p className="muted">Non-cancelled sample / recorded orders</p>
            <div className="bars">
              {daily.map(([date, value]) => (
                <div className="bar-item" key={date}>
                  <span>{money(value)}</span>
                  <div
                    className="bar"
                    style={{ height: Math.max(4, (value / max) * 145) }}
                  />
                  <small>{date.slice(5)}</small>
                </div>
              ))}
            </div>
            {!daily.length && <p>No orders yet.</p>}
          </div>
          <div className="panel">
            <h2>Order status</h2>
            <p className="muted">Distribution of all orders</p>
            {Object.entries(statusCounts).map(([s, v]) => (
              <div className="status-line" key={s}>
                <span>{s}</span>
                <div>
                  <i
                    style={{
                      width:
                        (orders.length ? (v / orders.length) * 100 : 0) + "%",
                    }}
                  />
                </div>
                <strong>{v}</strong>
              </div>
            ))}
          </div>
        </div>
        <section className="panel">
          <div className="section-head">
            <h2>Recent orders</h2>
            <Link className="link" to="/admin/orders">
              View all →
            </Link>
          </div>
          <OrderTable
            orders={[...orders]
              .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
              .slice(0, 5)}
            admin
            reload={state.reload}
          />
        </section>
      </State>
    </>
  );
}

export function AdminProducts() {
  const state = useData("/api/products", { limit: 60 }),
    cats = useData("/api/categories");
  const empty = {
    title: "",
    description: "",
    price: "",
    countInStock: "",
    category: "",
    image: "",
  };
  const [form, setForm] = useState(empty),
    [id, setId] = useState(""),
    [error, setError] = useState(""),
    [categoryName, setCategoryName] = useState("");
  const edit = (p) => {
    setId(p._id);
    setForm({
      title: p.title,
      description: p.description || "",
      price: p.price,
      countInStock: p.countInStock,
      category: p.category?._id || p.category,
      image: p.images?.[0] || "",
    });
  };
  return (
    <>
      <div className="section-head">
        <div>
          <h1>Product management</h1>
          <p>
            {isDemo
              ? "Read-only demo catalogue."
              : "Manage catalogue and stock."}
          </p>
        </div>
        <Link className="link" to="/admin/dashboard">
          Admin overview →
        </Link>
      </div>
      {!isDemo && (
        <div className="chart-grid">
          <form
            className="panel"
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await request("/api/products" + (id ? "/" + id : ""), {
                  method: id ? "PUT" : "POST",
                  body: {
                    title: form.title,
                    description: form.description,
                    price: Number(form.price),
                    countInStock: Number(form.countInStock),
                    category: form.category,
                    images: form.image ? [form.image] : [],
                  },
                });
                setId("");
                setForm(empty);
                setError("");
                state.reload();
              } catch (e) {
                setError(e.message);
              }
            }}
          >
            <h2>{id ? "Edit product" : "Add product"}</h2>
            {["title", "description", "price", "countInStock", "image"].map(
              (k) => (
                <label key={k}>
                  {k}
                  <input
                    required={!["description", "image"].includes(k)}
                    type={
                      ["price", "countInStock"].includes(k) ? "number" : "text"
                    }
                    min="0"
                    step={k === "price" ? ".01" : "1"}
                    value={form[k]}
                    onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                  />
                </label>
              ),
            )}
            <label>
              Category
              <select
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                <option value="">Select</option>
                {cats.data?.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="row">
              <button className="button primary">Save product</button>
              <button
                type="button"
                onClick={() => {
                  setForm(empty);
                  setId("");
                }}
              >
                Cancel
              </button>
            </div>
          </form>
          <form
            className="panel"
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await request("/api/categories", {
                  method: "POST",
                  body: {
                    name: categoryName,
                    slug: categoryName
                      .toLowerCase()
                      .trim()
                      .replace(/[^a-z0-9]+/g, "-"),
                  },
                });
                setCategoryName("");
                cats.reload();
              } catch (e) {
                setError(e.message);
              }
            }}
          >
            <h2>Add category</h2>
            <label>
              Name
              <input
                required
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
              />
            </label>
            <button className="button primary">Add category</button>
          </form>
        </div>
      )}
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <div className="panel table-wrap">
        <State state={state}>
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                {!isDemo && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {state.data?.products.map((p) => (
                <tr key={p._id}>
                  <td>{p.title}</td>
                  <td>{cat(p)}</td>
                  <td>{money(p.price)}</td>
                  <td>{p.countInStock}</td>
                  {!isDemo && (
                    <td>
                      <button onClick={() => edit(p)}>Edit</button>{" "}
                      <button
                        onClick={async () => {
                          if (confirm("Delete this product?"))
                            try {
                              await request("/api/products/" + p._id, {
                                method: "DELETE",
                              });
                              state.reload();
                            } catch (e) {
                              setError(e.message);
                            }
                        }}
                      >
                        Delete
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </State>
      </div>
    </>
  );
}
