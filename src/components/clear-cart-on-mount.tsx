"use client";

import { useEffect } from "react";

import { useCart } from "@/lib/cart-store";

/** Vacía el carrito al mostrarse (después de un pago confirmado). */
export function ClearCartOnMount() {
  const { clear } = useCart();

  useEffect(() => {
    clear();
  }, [clear]);

  return null;
}