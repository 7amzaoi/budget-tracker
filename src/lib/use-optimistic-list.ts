"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Keeps a local, instantly-mutable copy of a server-provided list.
 *
 * - `items` renders immediately and can be changed optimistically.
 * - Whenever the server sends a *new* list (identity change, e.g. after a
 *   `router.refresh()`), that becomes the source of truth again — so any
 *   optimistic drift is reconciled automatically.
 */
export function useOptimisticList<T extends { id: string }>(serverItems: T[]) {
  const [items, setItems] = useState<T[]>(serverItems);
  const lastServer = useRef(serverItems);

  useEffect(() => {
    if (lastServer.current !== serverItems) {
      lastServer.current = serverItems;
      setItems(serverItems);
    }
  }, [serverItems]);

  /** Insert a new row at the top, or replace an existing one by id. */
  const upsert = (row: T) =>
    setItems((prev) => {
      const i = prev.findIndex((x) => x.id === row.id);
      if (i === -1) return [row, ...prev];
      const copy = [...prev];
      copy[i] = row;
      return copy;
    });

  /** Replace a temporary row (optimistic) with the real one from the server. */
  const replace = (tempId: string, row: T) =>
    setItems((prev) => prev.map((x) => (x.id === tempId ? row : x)));

  const remove = (id: string) => setItems((prev) => prev.filter((x) => x.id !== id));

  return { items, setItems, upsert, replace, remove };
}
