import React, { createContext, useContext, useEffect, useState } from "react";
import { api, errMsg } from "@/lib/api";

const AuthCtx = createContext(null);
const CURRENCY_SYMBOLS = { ZAR: "R", USD: "$", GBP: "£", EUR: "€", AUD: "$" };

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // null=loading, false=guest, obj=user
  const [currency, setCurrency] = useState("ZAR");
  useEffect(() => {
    api.get("/auth/me").then((r) => setUser(r.data)).catch(() => setUser(false));
  }, []);

  useEffect(() => {
    if (user === null) return;
    if (!user) {
      setCurrency("ZAR");
      return;
    }

    let active = true;
    api.get("/settings")
      .then(({ data }) => {
        if (active) setCurrency(data.currency || "ZAR");
      })
      .catch(() => {
        if (active) setCurrency("ZAR");
      });

    return () => {
      active = false;
    };
  }, [user]);

  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    setUser(data);
    return data;
  };
  const register = async (payload) => {
    const { data } = await api.post("/auth/register", payload);
    setUser(data);
    return data;
  };
  const logout = async () => {
    try { await api.post("/auth/logout"); } catch (e) { /* ignore */ }
    setCurrency("ZAR");
    setUser(false);
  };
  const currencySymbol = CURRENCY_SYMBOLS[currency] || CURRENCY_SYMBOLS.ZAR;
  return (
    <AuthCtx.Provider value={{ user, setUser, login, register, logout, errMsg, currency, setCurrency, currencySymbol }}>
      {children}
    </AuthCtx.Provider>
  );
}

export const useAuth = () => useContext(AuthCtx);
