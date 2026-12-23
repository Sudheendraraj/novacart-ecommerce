import React, { createContext, useEffect, useState } from "react";
import { isDemo, request, session, setSession } from "../utils/api";
export const AuthContext = createContext();
export function AuthProvider({ children }) {
  const [user, setUser] = useState(session);
  const [loading, setLoading] = useState(!isDemo && !!session());
  const change = (next) => {
    setSession(next);
    setUser(next);
  };
  useEffect(() => {
    if (!isDemo && session()) {
      request("/api/auth/profile")
        .then((profile) => change({ ...profile, token: session()?.token }))
        .catch(() => change(null))
        .finally(() => setLoading(false));
    }
  }, []);
  const enterDemo = (role) =>
    change({
      _id: "demo-" + role,
      name: role === "admin" ? "Demo administrator" : "Demo shopper",
      role,
      email: "demo@example.invalid",
    });
  const authenticate = async (type, data) => {
    const u = await request("/api/auth/" + type, {
      method: "POST",
      body: data,
    });
    change(u);
    return u;
  };
  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        enterDemo,
        login: (email, password) => authenticate("login", { email, password }),
        register: (name, email, password) =>
          authenticate("register", { name, email, password }),
        logout: () => change(null),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
