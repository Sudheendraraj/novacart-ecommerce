import React, { useState, useEffect, useContext } from "react";
import { Link, Routes, Route, useLocation } from "react-router-dom";
import { AuthContext } from "./contexts/AuthContext";
import { Store } from "./components/shared";
import { Header } from "./components/Header";
import { Home, Catalogue, Details, Cart } from "./pages/Shop";
import { Guard, Login, Checkout } from "./pages/Account";
import { Orders, OrderDetail } from "./pages/Orders";
import { Admin, AdminProducts } from "./pages/Admin";
function Layout() {
  const { user } = useContext(AuthContext),
    scope = user ? user._id : "guest";
  const [cart, setCart] = useState([]),
    [favs, setFavs] = useState([]),
    [ready, setReady] = useState(""),
    [notice, setNotice] = useState("");
  const loc = useLocation();
  useEffect(() => {
    try {
      let nextCart =
          JSON.parse(sessionStorage.getItem("nova-cart-" + scope)) || [],
        nextFavs =
          JSON.parse(sessionStorage.getItem("nova-favs-" + scope)) || [];
      if (user?.role === "user" && ready === "guest") {
        const guestCart =
            JSON.parse(sessionStorage.getItem("nova-cart-guest")) || [],
          guestFavs =
            JSON.parse(sessionStorage.getItem("nova-favs-guest")) || [];
        for (const i of guestCart) {
          const existing = nextCart.find(
            (x) => x.product._id === i.product._id,
          );
          if (existing)
            existing.qty = Math.min(
              i.product.countInStock,
              existing.qty + i.qty,
            );
          else nextCart.push(i);
        }
        for (const p of guestFavs)
          if (!nextFavs.some((x) => x._id === p._id)) nextFavs.push(p);
        sessionStorage.removeItem("nova-cart-guest");
        sessionStorage.removeItem("nova-favs-guest");
      }
      setCart(nextCart);
      setFavs(nextFavs);
    } catch {
      setCart([]);
      setFavs([]);
    }
    setReady(scope);
  }, [scope]);
  useEffect(() => {
    if (ready === scope) {
      sessionStorage.setItem("nova-cart-" + scope, JSON.stringify(cart));
      sessionStorage.setItem("nova-favs-" + scope, JSON.stringify(favs));
    }
  }, [cart, favs, scope, ready]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [loc.pathname]);
  useEffect(() => {
    if (notice) {
      const t = setTimeout(() => setNotice(""), 2500);
      return () => clearTimeout(t);
    }
  }, [notice]);
  const store = {
    cart: ready === scope ? cart : [],
    favs: ready === scope ? favs : [],
    add: (p, q = 1) => {
      setCart((old) => {
        const qty = (old.find((i) => i.product._id === p._id)?.qty || 0) + q;
        if (qty > p.countInStock) return old;
        return [
          ...old.filter((i) => i.product._id !== p._id),
          { product: p, qty },
        ];
      });
      setNotice("Added to cart");
    },
    toggle: (p) =>
      setFavs((old) =>
        old.some((x) => x._id === p._id)
          ? old.filter((x) => x._id !== p._id)
          : [...old, p],
      ),
    remove: (id) => setCart((old) => old.filter((i) => i.product._id !== id)),
    update: (id, q) =>
      setCart((old) =>
        old.map((i) =>
          i.product._id === id &&
          Number.isInteger(q) &&
          q >= 1 &&
          q <= i.product.countInStock
            ? { ...i, qty: q }
            : i,
        ),
      ),
    clear: () => setCart([]),
  };
  return (
    <Store.Provider value={store}>
      <Header />
      <main className="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Catalogue />} />
          <Route path="/products/:id" element={<Details />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/wishlist" element={<Cart wishlist />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Login register />} />
          <Route
            path="/checkout"
            element={
              <Guard>
                <Checkout />
              </Guard>
            }
          />
          <Route
            path="/dashboard"
            element={
              <Guard>
                <Orders />
              </Guard>
            }
          />
          <Route
            path="/orders"
            element={
              <Guard>
                <Orders />
              </Guard>
            }
          />
          <Route
            path="/orders/:id"
            element={
              <Guard>
                <OrderDetail />
              </Guard>
            }
          />
          <Route
            path="/admin/dashboard"
            element={
              <Guard admin>
                <Admin />
              </Guard>
            }
          />
          <Route
            path="/admin/orders"
            element={
              <Guard admin>
                <Orders admin />
              </Guard>
            }
          />
          <Route
            path="/admin/products"
            element={
              <Guard admin>
                <AdminProducts />
              </Guard>
            }
          />
          <Route
            path="*"
            element={
              <div className="state">
                Page not found. <Link to="/">Return home</Link>
              </div>
            }
          />
        </Routes>
      </main>
      <footer>
        <span className="brand">NovaCart.</span>
        <span>Full-stack portfolio project · Sudheendra Raj Bachawala</span>
        <a
          href="https://github.com/Sudheendraraj/ecommerce-platform"
          target="_blank"
          rel="noreferrer"
        >
          Source on GitHub ↗
        </a>
      </footer>
      {notice && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}
    </Store.Provider>
  );
}
export default function App() {
  return <Layout />;
}
