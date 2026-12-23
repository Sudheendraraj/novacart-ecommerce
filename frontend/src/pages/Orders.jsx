import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { request, isDemo } from "../utils/api";
import { State, useData, money } from "../components/shared";

export const transitions = {
  pending: ["processing", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

export function OrderTable({ orders, admin = false, reload }) {
  const [error, setError] = useState("");
  return (
    <>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Order</th>
              <th>Date</th>
              {admin && <th>Customer</th>}
              <th>Status</th>
              <th>Order value</th>
              {admin && !isDemo && <th>Update status</th>}
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o._id}>
                <td>
                  <Link to={"/orders/" + o._id}>{o._id.slice(-12)}</Link>
                </td>
                <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                {admin && <td>{o.user?.name || "Customer"}</td>}
                <td>
                  <span className={"pill " + o.status}>{o.status}</span>
                </td>
                <td>{money(o.totalPrice)}</td>
                {admin && !isDemo && (
                  <td>
                    <select
                      aria-label={"Update " + o._id}
                      value=""
                      onChange={async (e) => {
                        try {
                          await request("/api/orders/" + o._id + "/status", {
                            method: "PUT",
                            body: { status: e.target.value },
                          });
                          reload();
                        } catch (e) {
                          setError(e.message);
                        }
                      }}
                    >
                      <option value="">Choose status</option>
                      {(transitions[o.status] || []).map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {!orders.length && <div className="state">No orders yet.</div>}
    </>
  );
}

export function Orders({ admin = false }) {
  const state = useData(admin ? "/api/orders" : "/api/orders/my-orders");
  return (
    <>
      <div className="section-head">
        <h1>{admin ? "Order management" : "My orders"}</h1>
        {admin && (
          <Link className="link" to="/admin/dashboard">
            Admin overview →
          </Link>
        )}
      </div>
      <div className="panel">
        <State state={state}>
          <OrderTable
            orders={state.data || []}
            admin={admin}
            reload={state.reload}
          />
        </State>
      </div>
    </>
  );
}

export function OrderDetail() {
  const { id } = useParams(),
    state = useData("/api/orders/" + id),
    o = state.data;
  return (
    <State state={state}>
      {o && (
        <>
          <div className="section-head">
            <div>
              <span className="eyebrow">ORDER DETAILS</span>
              <h1>{o._id}</h1>
              <p>Demo order · No payment processed</p>
            </div>
            <span className={"pill " + o.status}>{o.status}</span>
          </div>
          <div className="checkout-grid">
            <div className="panel">
              <h2>Items</h2>
              {o.orderItems.map((i) => (
                <div className="stat-row" key={i.product}>
                  <span>
                    {i.name || i.product} × {i.qty}
                  </span>
                  <strong>{money(i.price * i.qty)}</strong>
                </div>
              ))}
              {o.shippingAddress && (
                <>
                  <h3>Shipping address</h3>
                  <p>{Object.values(o.shippingAddress).join(", ")}</p>
                </>
              )}
            </div>
            <div className="panel summary">
              <h2>Order summary</h2>
              <div>
                <span>Subtotal</span>
                <strong>{money(o.itemsPrice)}</strong>
              </div>
              <div>
                <span>Tax</span>
                <strong>{money(o.taxPrice)}</strong>
              </div>
              <hr />
              <div>
                <strong>Total</strong>
                <strong>{money(o.totalPrice)}</strong>
              </div>
              <Link className="button secondary" to="/orders">
                My orders
              </Link>
            </div>
          </div>
        </>
      )}
    </State>
  );
}
