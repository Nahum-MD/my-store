import { useSyncExternalStore } from "react";

import {
  addItem,
  getCartCount,
  getCartSubtotalCents,
  parseStoredCart,
  removeItem,
  updateQuantity,
  type CartItem,
  type ProductForCart,
} from "@/lib/cart";

// Solo se usa desde Client Components (usa localStorage y hooks).

const STORAGE_KEY = "lumen-store:cart:v1";
const EMPTY_CART: CartItem[] = [];

let items: CartItem[] = EMPTY_CART;
let loaded = false;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

function ensureLoaded() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    items = parseStoredCart(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    items = EMPTY_CART;
  }
}

function setItems(next: CartItem[]) {
  items = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Navegación privada o almacenamiento lleno: el carrito funciona sin persistir.
  }
  notify();
}

// Otra pestaña cambió el carrito → actualizamos esta.
function handleStorage(event: StorageEvent) {
  if (event.key !== STORAGE_KEY) return;
  items = parseStoredCart(event.newValue);
  notify();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    window.addEventListener("storage", handleStorage);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

function getSnapshot() {
  ensureLoaded();
  return items;
}

// En el servidor no hay localStorage: el carrito siempre empieza vacío.
function getServerSnapshot() {
  return EMPTY_CART;
}

const cartActions = {
  add(product: ProductForCart, quantity = 1) {
    ensureLoaded();
    setItems(addItem(items, product, quantity));
  },
  update(productId: string, quantity: number) {
    ensureLoaded();
    setItems(updateQuantity(items, productId, quantity));
  },
  remove(productId: string) {
    ensureLoaded();
    setItems(removeItem(items, productId));
  },
  clear() {
    setItems(EMPTY_CART);
  },
};

export function useCart() {
  const cartItems = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return {
    items: cartItems,
    count: getCartCount(cartItems),
    subtotalCents: getCartSubtotalCents(cartItems),
    ...cartActions,
  };
}

const noopSubscribe = () => () => {};

/** false durante el render del servidor y la hidratación; true después. */
export function useIsClient() {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}