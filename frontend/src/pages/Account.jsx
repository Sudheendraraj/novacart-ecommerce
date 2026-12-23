import React, { useContext, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";
import { Store, money } from "../components/shared";
import { request, isDemo } from "../utils/api";

export function Guard({ children, admin = false }) {
  const { user, loading, enterDemo } = useContext(AuthContext);
  if (loading) return <div className="state">Checking session…</div>;
  if (!user || (admin && user.role !== "admin"))
    return isDemo ? (
      <div className="panel auth">
        <h1>
          {admin ? "Admin dashboard preview" : "Continue as a demo shopper"}
        </h1>
        <p>
          {admin
            ? "Read-only sample business data."
            : "No account or card information is needed."}
        </p>
        <button
          className="button primary"
          onClick={() => enterDemo(admin ? "admin" : "user")}
        >
          Enter {admin ? "admin preview" : "shopper demo"}
        </button>
      </div>
    ) : (
      <Navigate to="/login" replace />
    );
  return children;
}

export function Login({ register = false }) {
  const { login, register: signup, enterDemo } = useContext(AuthContext),
    n = useNavigate();
  const [form, set] = useState({ name: "", email: "", password: "" }),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  return (
    <div className="panel auth">
      <h1>{register ? "Create account" : "Welcome back"}</h1>
      {isDemo ? (
        <>
          <p>
            Explore using a synthetic account. No password or personal
            information needed.
          </p>
          <button
            className="button primary"
            onClick={() => {
              enterDemo("user");
              n("/products");
            }}
          >
            Continue as demo shopper
          </button>
          <button
            className="button secondary"
            onClick={() => {
              enterDemo("admin");
              n("/admin/dashboard");
            }}
          >
            Read-only admin preview
          </button>
        </>
      ) : (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setError("");
            try {
              const u = await (register
                ? signup(form.name, form.email, form.password)
                : login(form.email, form.password));
              n(u.role === "admin" ? "/admin/dashboard" : "/products");
            } catch (e) {
              setError(e.message);
            } finally {
              setBusy(false);
            }
          }}
        >
          {register && (
            <label>
              Name
              <input
                required
                autoComplete="name"
                value={form.name}
                onChange={(e) => set({ ...form, name: e.target.value })}
              />
            </label>
          )}
          <label>
            Email
            <input
              required
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(e) => set({ ...form, email: e.target.value })}
            />
          </label>
          <label>
            Password
            <input
              required
              minLength={register ? 8 : 1}
              type="password"
              autoComplete={register ? "new-password" : "current-password"}
              value={form.password}
              onChange={(e) => set({ ...form, password: e.target.value })}
            />
          </label>
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          <button className="button primary" disabled={busy}>
            {busy ? "Please wait…" : register ? "Create account" : "Sign in"}
          </button>
          <Link to={register ? "/login" : "/register"}>
            {register ? "Already registered? Sign in" : "Create an account"}
          </Link>
        </form>
      )}
    </div>
  );
}

export function Checkout() {
  const { cart, clear } = useContext(Store);
  const { user } = useContext(AuthContext);
  const n = useNavigate();
  const [address, setAddress] = useState(
    isDemo
      ? {
          address: "100 Demo Avenue",
          city: "Sample City",
          postalCode: "00000",
          country: "Example",
        }
      : { address: "", city: "", postalCode: "", country: "" },
  );
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const subtotal = cart.reduce((s, i) => s + i.qty * i.product.price, 0);
  return (
    <>
      <h1>Checkout</h1>
      <p className="muted">
        Demonstration order only. No payment will be collected.
      </p>
      <form
        className="checkout-grid"
        onSubmit={async (e) => {
          e.preventDefault();
          if (busy || !cart.length) return;
          setBusy(true);
          try {
            const o = await request("/api/orders", {
              method: "POST",
              body: {
                orderItems: cart.map((i) => ({
                  product: i.product._id,
                  qty: i.qty,
                })),
                shippingAddress: address,
                paymentMethod: "demo",
              },
            });
            clear();
            n("/orders/" + o._id);
          } catch (e) {
            setError(e.message);
          } finally {
            setBusy(false);
          }
        }}
      >
        <div className="panel">
          <h2>Shipping information</h2>
          {Object.entries(address).map(([key, value]) => (
            <label key={key}>
              {
                {
                  address: "Street address",
                  city: "City",
                  postalCode: "Postal code",
                  country: "Country",
                }[key]
              }
              <input
                required
                maxLength="200"
                value={value}
                onChange={(e) =>
                  setAddress({ ...address, [key]: e.target.value })
                }
              />
            </label>
          ))}
          <h3>Payment method</h3>
          <p className="notice">Demo checkout — no real payment</p>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
        </div>
        <div className="panel summary">
          <h2>Estimated total</h2>
          {cart.map((i) => (
            <div key={i.product._id}>
              <span>
                {i.product.title} × {i.qty}
              </span>
              <strong>{money(i.product.price * i.qty)}</strong>
            </div>
          ))}
          <hr />
          <div>
            <span>Tax</span>
            <strong>{money(subtotal * 0.1)}</strong>
          </div>
          <div>
            <strong>Total</strong>
            <strong>{money(subtotal + Math.round(subtotal * 10) / 100)}</strong>
          </div>
          <button
            className="button primary"
            disabled={busy || !cart.length || user.role === "admin"}
          >
            {busy ? "Submitting…" : "Place demo order"}
          </button>
        </div>
      </form>
    </>
  );
}
