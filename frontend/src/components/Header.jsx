import React, { useContext, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";
import { Store } from "./shared";
import { isDemo } from "../utils/api";

export function Header() {
  const { user, logout } = useContext(AuthContext);
  const { cart, favs } = useContext(Store);
  const [search, setSearch] = useState("");
  const n = useNavigate();
  return (
    <>
      <header className="header">
        <div className="header-inner">
          <Link to="/" className="brand">
            <span className="brand-mark">N</span>NovaCart
            <span className="brand-dot">.</span>
          </Link>
          <nav>
            <NavLink to="/" end>
              Home
            </NavLink>
            <NavLink to="/products">Shop</NavLink>
            {user?.role === "admin" ? (
              <NavLink to="/admin/dashboard">Admin</NavLink>
            ) : (
              user && <NavLink to="/orders">My orders</NavLink>
            )}
          </nav>
          <form
            className="top-search"
            onSubmit={(e) => {
              e.preventDefault();
              n("/products?search=" + encodeURIComponent(search));
            }}
          >
            <input
              aria-label="Search products"
              placeholder="Search products"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button aria-label="Submit search">Go</button>
          </form>
          <div className="header-actions">
            <Link to="/wishlist" aria-label="Wishlist">
              ♡ <span>{favs.length}</span>
            </Link>
            <Link to="/cart">
              Cart <span>{cart.reduce((s, i) => s + i.qty, 0)}</span>
            </Link>
            {user ? (
              <button
                className="text-button"
                onClick={() => {
                  logout();
                  n("/");
                }}
              >
                Sign out
              </button>
            ) : (
              <Link to="/login" className="sign-in">
                Sign in
              </Link>
            )}
          </div>
        </div>
      </header>
      {isDemo && (
        <div className="demo-bar">
          <span>PORTFOLIO DEMO</span> Synthetic products and orders · No
          payments or real accounts{" "}
          <Link to="/admin/dashboard">View admin preview →</Link>
        </div>
      )}
    </>
  );
}
