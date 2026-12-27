"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Kind, Line } from "./whatsapp";

type Store = {
  items: Line[];
  count: number;
  add: (l: Omit<Line, "qty">) => void;
  setQty: (key: string, qty: number) => void;
  kind: Kind;
  setKind: (k: Kind) => void;
  chat: boolean;
  setChat: (v: boolean) => void;
  /** Último sabor en el que se detuvo la portada */
  flavour: number;
  setFlavour: (n: number) => void;
};

const Ctx = createContext<Store | null>(null);
const KEY = "bth-pedido";

export function StoreProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Line[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [kind, setKind] = useState<Kind>("pedido");
  const [chat, setChat] = useState(false);
  const [flavour, setFlavour] = useState(0);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "[]");
      if (Array.isArray(saved)) setItems(saved.filter((i) => i?.key && i?.name && i.qty > 0));
    } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch {}
  }, [items, loaded]);

  const add = useCallback((l: Omit<Line, "qty">) => {
    setItems((xs) => (xs.some((x) => x.key === l.key) ? xs.map((x) => (x.key === l.key ? { ...x, qty: Math.min(x.qty + 1, 30) } : x)) : [...xs, { ...l, qty: 1 }]));
    setKind("pedido");
  }, []);
  const setQty = useCallback((key: string, qty: number) => {
    setItems((xs) => (qty <= 0 ? xs.filter((x) => x.key !== key) : xs.map((x) => (x.key === key ? { ...x, qty: Math.min(qty, 30) } : x))));
  }, []);

  const value = useMemo(() => ({ items, count: items.reduce((a, i) => a + i.qty, 0), add, setQty, kind, setKind, chat, setChat, flavour, setFlavour }), [items, add, setQty, kind, chat, flavour]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore fuera de StoreProvider");
  return s;
}
