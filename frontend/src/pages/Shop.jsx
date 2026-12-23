import React, { useContext, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  Store,
  Card,
  ProductArt,
  State,
  useData,
  money,
  cat,
} from "../components/shared";

export function Home() {
  const state = useData("/api/products", { limit: 6 });
  const categories = useData("/api/categories");
  return (
    <>
      <section className="hero">
        <div>
          <span className="eyebrow">THE NOVACART COLLECTION</span>
          <h1>
            Good things.
            <br />
            Everyday essentials.
          </h1>
          <p>
            Thoughtfully selected tech, daily carry and home accessories.
            Discover a simpler way to shop.
          </p>
          <Link className="button primary" to="/products">
            Explore collection <span>→</span>
          </Link>
        </div>
        <div className="hero-art">
          <div className="hero-product">
            <ProductArt
              product={{
                title: "Studio headphones",
                art: 0,
                images: [],
                category: { name: "Tech & audio" },
              }}
            />
          </div>
          <div className="hero-caption">
            <span>Featured collection</span>
            <strong>Tech for everyday life</strong>
          </div>
        </div>
      </section>
      <section className="category-line">
        {categories.data?.slice(0, 3).map((c) => (
          <Link
            key={c._id}
            to={"/products?category=" + encodeURIComponent(c._id)}
          >
            {c.name}
            <span aria-hidden="true">↗</span>
          </Link>
        ))}
      </section>
      <section className="section-head">
        <div>
          <h2>Featured products</h2>
          <p>Explore our sample catalogue.</p>
        </div>
        <Link className="link" to="/products">
          View all products →
        </Link>
      </section>
      <State state={state}>
        <div className="product-grid">
          {state.data?.products.map((p) => (
            <Card key={p._id} p={p} />
          ))}
        </div>
      </State>
    </>
  );
}

export function Catalogue() {
  const [q, setQ] = useSearchParams();
  const search = q.get("search") || "",
    category = q.get("category") || "",
    sort = q.get("sort") || "newest",
    page = Number(q.get("page")) || 1,
    max = q.get("max") || "";
  const categories = useData("/api/categories");
  const state = useData("/api/products", {
    search,
    category,
    sort,
    page,
    limit: 6,
    ...(max ? { max } : {}),
  });
  const update = (k, v) => {
    const p = new URLSearchParams(q);
    if (v) p.set(k, v);
    else p.delete(k);
    if (k !== "page") p.delete("page");
    setQ(p);
  };
  return (
    <>
      <div className="section-head">
        <div>
          <h1>Shop the collection</h1>
          <p>Find your next everyday essential.</p>
        </div>
        <span>{state.data?.total ?? 0} products</span>
      </div>
      <div className="catalog-layout">
        <aside className="panel filter">
          <h3>Filters</h3>
          <label>
            Search
            <input
              value={search}
              onChange={(e) => update("search", e.target.value)}
              placeholder="Search catalogue"
            />
          </label>
          <label>
            Category
            <select
              value={category}
              onChange={(e) => update("category", e.target.value)}
            >
              <option value="">All categories</option>
              {categories.data?.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Maximum price
            <input
              type="number"
              min="0"
              value={max}
              onChange={(e) => update("max", e.target.value)}
              placeholder="Any price"
            />
          </label>
          <button className="button secondary" onClick={() => setQ({})}>
            Reset filters
          </button>
        </aside>
        <div>
          <div className="sort-bar">
            <span>{state.data?.total ?? 0} results</span>
            <label>
              Sort by{" "}
              <select
                value={sort}
                onChange={(e) => update("sort", e.target.value)}
              >
                <option value="newest">Newest</option>
                <option value="price_asc">Price: low to high</option>
                <option value="price_desc">Price: high to low</option>
                <option value="rating">Rating</option>
              </select>
            </label>
          </div>
          <State state={state}>
            {state.data?.products.length ? (
              <div className="product-grid catalogue">
                {state.data.products.map((p) => (
                  <Card key={p._id} p={p} />
                ))}
              </div>
            ) : (
              <div className="state">No matching products.</div>
            )}
          </State>
          <div className="pagination">
            <button
              disabled={page <= 1}
              onClick={() => update("page", page - 1)}
            >
              Previous
            </button>
            <span>
              Page {page} of {Math.max(1, state.data?.pages || 1)}
            </span>
            <button
              disabled={page >= (state.data?.pages || 1)}
              onClick={() => update("page", page + 1)}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

export function Details() {
  const { id } = useParams(),
    state = useData("/api/products/" + id);
  const { add, toggle, favs, cart } = useContext(Store);
  const [qty, setQty] = useState(1);
  const p = state.data;
  return (
    <State state={state}>
      {p && (
        <>
          <Link className="link" to="/products">
            ← All products
          </Link>
          <div className="detail-grid">
            <ProductArt product={p} />
            <section className="detail-info">
              <span className="eyebrow">{cat(p)}</span>
              <h1>{p.title}</h1>
              <div className="rating">
                {p.numReviews ? (
                  <>
                    ★ {p.ratings.toFixed(1)} ({p.numReviews} reviews)
                  </>
                ) : (
                  "No reviews yet"
                )}
              </div>
              <h2>{money(p.price)}</h2>
              <p>{p.description}</p>
              <span className="status">{p.countInStock} available</span>
              <label>
                Quantity{" "}
                <input
                  type="number"
                  min="1"
                  max={Math.max(1, p.countInStock)}
                  value={qty}
                  onChange={(e) =>
                    setQty(
                      Math.max(
                        1,
                        Math.min(p.countInStock, parseInt(e.target.value) || 1),
                      ),
                    )
                  }
                />
              </label>
              <div className="row">
                <button
                  className="button primary"
                  disabled={
                    qty + (cart.find((i) => i.product._id === id)?.qty || 0) >
                    p.countInStock
                  }
                  onClick={() => add(p, qty)}
                >
                  Add to cart
                </button>
                <button className="button secondary" onClick={() => toggle(p)}>
                  {favs.some((x) => x._id === id)
                    ? "Remove from wishlist"
                    : "Save to wishlist"}
                </button>
              </div>
            </section>
          </div>
          {Array.isArray(p.reviews) && p.reviews.some((r) => r.comment) && (
            <section className="panel">
              <h2>Customer reviews</h2>
              {p.reviews
                .filter((r) => r.comment)
                .map((r) => (
                  <p key={r._id}>
                    {r.user?.name} · {r.rating}/5 — {r.comment}
                  </p>
                ))}
            </section>
          )}
        </>
      )}
    </State>
  );
}

export function Cart({ wishlist = false }) {
  const { cart, favs, remove, update } = useContext(Store);
  const total = cart.reduce((s, i) => s + i.qty * i.product.price, 0);
  return (
    <>
      <div className="section-head">
        <div>
          <h1>{wishlist ? "Your wishlist" : "Shopping cart"}</h1>
          <p>
            {wishlist
              ? "Save your favorites for later."
              : cart.length + " unique items in your cart."}
          </p>
        </div>
        <Link className="link" to="/products">
          Continue shopping →
        </Link>
      </div>
      {wishlist ? (
        <div className="product-grid">
          {favs.map((p) => (
            <Card key={p._id} p={p} />
          ))}
          {!favs.length && <div className="state">No saved products yet.</div>}
        </div>
      ) : cart.length ? (
        <div className="checkout-grid">
          <div className="panel">
            {cart.map(({ product: p, qty }) => (
              <div className="cart-row" key={p._id}>
                <ProductArt product={p} />
                <div>
                  <Link to={"/products/" + p._id}>{p.title}</Link>
                  <p>{money(p.price)}</p>
                  <button className="text-button" onClick={() => remove(p._id)}>
                    Remove
                  </button>
                </div>
                <input
                  type="number"
                  aria-label={"Quantity for " + p.title}
                  min="1"
                  max={p.countInStock}
                  value={qty}
                  onChange={(e) => update(p._id, Number(e.target.value))}
                />
                <strong>{money(p.price * qty)}</strong>
              </div>
            ))}
          </div>
          <div className="panel summary">
            <h2>Order summary</h2>
            <div>
              <span>Subtotal</span>
              <strong>{money(total)}</strong>
            </div>
            <div>
              <span>Estimated tax (10%)</span>
              <strong>{money(total * 0.1)}</strong>
            </div>
            <div>
              <span>Shipping</span>
              <strong>Free</strong>
            </div>
            <hr />
            <div>
              <strong>Total</strong>
              <strong>{money(total + Math.round(total * 10) / 100)}</strong>
            </div>
            <Link className="button primary" to="/checkout">
              Proceed to checkout →
            </Link>
          </div>
        </div>
      ) : (
        <div className="state">
          Your cart is empty.
          <Link className="button primary" to="/products">
            Browse products
          </Link>
        </div>
      )}
    </>
  );
}
