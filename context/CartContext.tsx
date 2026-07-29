"use client";

import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";

// ==========================================
// PRODUCT TYPE
// ==========================================

export interface Product {
  _id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  image: string;
  rating?: number;
  stock?: number;
}

// ==========================================
// CART ITEM TYPE
// ==========================================

export interface CartItem extends Product {
  quantity: number;
}

// ==========================================
// CART CONTEXT TYPE
// ==========================================

interface CartContextType {
  cartItems: CartItem[];

  addToCart: (product: Product) => void;

  removeFromCart: (id: string) => void;

  increaseQuantity: (id: string) => void;

  decreaseQuantity: (id: string) => void;

  clearCart: () => void;

  cartCount: number;

  cartTotal: number;

  cartLoaded: boolean;
}

// ==========================================
// CREATE CONTEXT
// ==========================================

const CartContext =
  createContext<CartContextType | undefined>(
    undefined
  );

// ==========================================
// CART PROVIDER
// ==========================================

export function CartProvider({
  children,
}: {
  children: ReactNode;
}) {
  // Start empty on both server and client.
  // This prevents hydration mismatch.
  const [cartItems, setCartItems] =
    useState<CartItem[]>([]);

  const [cartLoaded, setCartLoaded] =
    useState(false);

  // ========================================
  // LOAD CART FROM LOCAL STORAGE
  // ========================================

  useEffect(() => {
    const loadCart = () => {
      try {
        const savedCart =
          localStorage.getItem("cart");

        if (savedCart) {
          const parsedCart =
            JSON.parse(savedCart);

          if (Array.isArray(parsedCart)) {
            setCartItems(parsedCart);
          }
        }
      } catch (error) {
        console.error(
          "Failed to load cart:",
          error
        );

        localStorage.removeItem("cart");
      }

      setCartLoaded(true);
    };

    // Run after initial hydration.
    const timer = window.setTimeout(
      loadCart,
      0
    );

    return () => {
      window.clearTimeout(timer);
    };
  }, []);

  // ========================================
  // SAVE CART TO LOCAL STORAGE
  // ========================================

  useEffect(() => {
    // Do not overwrite existing localStorage
    // before the saved cart has been loaded.
    if (!cartLoaded) {
      return;
    }

    try {
      localStorage.setItem(
        "cart",
        JSON.stringify(cartItems)
      );
    } catch (error) {
      console.error(
        "Failed to save cart:",
        error
      );
    }
  }, [cartItems, cartLoaded]);

  // ========================================
  // ADD TO CART
  // ========================================

  const addToCart = (
    product: Product
  ) => {
    setCartItems((currentItems) => {
      const existingItem =
        currentItems.find(
          (item) =>
            item._id === product._id
        );

      // Product already exists
      if (existingItem) {
        return currentItems.map(
          (item) =>
            item._id === product._id
              ? {
                  ...item,
                  quantity:
                    item.quantity + 1,
                }
              : item
        );
      }

      // New product
      return [
        ...currentItems,
        {
          ...product,
          quantity: 1,
        },
      ];
    });
  };

  // ========================================
  // REMOVE FROM CART
  // ========================================

  const removeFromCart = (
    id: string
  ) => {
    setCartItems((currentItems) =>
      currentItems.filter(
        (item) => item._id !== id
      )
    );
  };

  // ========================================
  // INCREASE QUANTITY
  // ========================================

  const increaseQuantity = (
    id: string
  ) => {
    setCartItems((currentItems) =>
      currentItems.map((item) => {
        if (item._id !== id) {
          return item;
        }

        // If stock exists, don't exceed it.
        if (
          item.stock !== undefined &&
          item.quantity >= item.stock
        ) {
          return item;
        }

        return {
          ...item,
          quantity: item.quantity + 1,
        };
      })
    );
  };

  // ========================================
  // DECREASE QUANTITY
  // ========================================

  const decreaseQuantity = (
    id: string
  ) => {
    setCartItems((currentItems) =>
      currentItems
        .map((item) =>
          item._id === id
            ? {
                ...item,
                quantity:
                  item.quantity - 1,
              }
            : item
        )
        .filter(
          (item) =>
            item.quantity > 0
        )
    );
  };

  // ========================================
  // CLEAR CART
  // ========================================

  const clearCart = () => {
    setCartItems([]);
  };

  // ========================================
  // CART COUNT
  // ========================================

  const cartCount =
    cartItems.reduce(
      (total, item) =>
        total + item.quantity,
      0
    );

  // ========================================
  // CART TOTAL
  // ========================================

  const cartTotal =
    cartItems.reduce(
      (total, item) =>
        total +
        item.price *
          item.quantity,
      0
    );

  // ========================================
  // PROVIDER
  // ========================================

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        increaseQuantity,
        decreaseQuantity,
        clearCart,
        cartCount,
        cartTotal,
        cartLoaded,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// ==========================================
// USE CART HOOK
// ==========================================

export function useCart() {
  const context =
    useContext(CartContext);

  if (context === undefined) {
    throw new Error(
      "useCart must be used inside CartProvider"
    );
  }

  return context;
}