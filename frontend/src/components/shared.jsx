import React, { useState, useEffect, useContext, createContext } from "react";
import { Link } from "react-router-dom";
import { request } from "../utils/api";

export const Store = createContext();

export const money = (n) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    n || 0,
  );

export const cat = (p) => p.category?.name || "Uncategorized";

export function useData(path, params, watch = []) {
  const [data, setData] = useState(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(true),
    [revision, setRevision] = useState(0);
  useEffect(() => {
    let active = true;
    setBusy(true);
    setError("");
    request(path, { params })
      .then((d) => {
        if (active) setData(d);
      })
      .catch((e) => {
        if (active) {
          setError(e.message);
          setData(null);
        }
      })
      .finally(() => {
        if (active) setBusy(false);
      });
    return () => {
      active = false;
    };
  }, [path, JSON.stringify(params), revision, ...watch]);
  return { data, error, busy, reload: () => setRevision((r) => r + 1) };
}

export function State({ state, children }) {
  if (state.busy) return <div className="state">Loading…</div>;
  if (state.error)
    return (
      <div className="state" role="alert">
        {state.error}
        <button onClick={state.reload}>Retry</button>
      </div>
    );
  return children;
}

export function ProductArt({ product, className = "" }) {
  const image = product.images?.[0];
  return (
    <div
      className={
        "product-art " +
        className +
        (Number.isInteger(product.art) ? " art-" + product.art : "")
      }
    >
      {image ? (
        <img
          src={image}
          alt={product.title}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
      ) : !Number.isInteger(product.art) ? (
        <span>{cat(product)}</span>
      ) : (
        <span className="art-fallback">{product.title}</span>
      )}
    </div>
  );
}

export function Card({ p }) {
  const { cart, add, favs, toggle } = useContext(Store);
  const qty = cart.find((i) => i.product._id === p._id)?.qty || 0;
  return (
    <article className="product">
      <Link to={"/products/" + p._id} className="art-link">
        <ProductArt product={p} />
      </Link>
      <button
        className={
          "heart " + (favs.some((x) => x._id === p._id) ? "selected" : "")
        }
        aria-label={"Toggle wishlist for " + p.title}
        onClick={() => toggle(p)}
      >
        {favs.some((x) => x._id === p._id) ? "♥" : "♡"}
      </button>
      <div className="product-body">
        <small>{cat(p)}</small>
        <Link className="product-title" to={"/products/" + p._id}>
          {p.title}
        </Link>
        <div className="rating">
          {p.numReviews ? (
            <>
              ★ {p.ratings.toFixed(1)} <span>({p.numReviews})</span>
            </>
          ) : (
            <span>No reviews yet</span>
          )}
        </div>
        <div className="product-bottom">
          <strong>{money(p.price)}</strong>
          <button
            aria-label={"Add " + p.title + " to cart"}
            className="small-btn"
            disabled={qty >= p.countInStock}
            onClick={() => add(p)}
          >
            {p.countInStock === 0
              ? "Sold out"
              : qty >= p.countInStock
                ? "Max qty"
                : "Add +"}
          </button>
        </div>
      </div>
    </article>
  );
}
