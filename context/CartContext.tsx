"use client";

import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";

// ==========================================
// TYPES
// ==========================================

export interface CartItem {
  _id: string;
  title: string;
  price: number;
  image: string;
  quantity: number;
  mrp?: number;
  category?: string;
  description?: string;
  brand?: string;
  stock?: number;
}

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (product: CartItem) => void;
  removeFromCart: (productId: string) => void;
  increaseQuantity: (productId: string) => void;
  decreaseQuantity: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartTotal: number;
  cartLoaded: boolean;
}

// ==========================================
// CONTEXT
// ==========================================

const CartContext = createContext<CartContextType | undefined>(undefined);

// ==========================================
// PROVIDER
// ==========================================

export function CartProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartLoaded, setCartLoaded] = useState(false);

  useEffect(() => {
    const loadCart = () => {
      try {
        const savedCart = localStorage.getItem("bharatmart-cart");

        if (savedCart) {
          const parsedCart = JSON.parse(savedCart);

          if (Array.isArray(parsedCart)) {
            setCartItems(parsedCart);
          }
        }
      } catch (error) {
        console.error("Failed to load cart:", error);
        localStorage.removeItem("bharatmart-cart");
      }

      setCartLoaded(true);
    };

    const timer = window.setTimeout(loadCart, 0);

    return () => {
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (!cartLoaded) {
      return;
    }

    try {
      localStorage.setItem("bharatmart-cart", JSON.stringify(cartItems));
    } catch (error) {
      console.error("Failed to save cart:", error);
    }
  }, [cartItems, cartLoaded]);

  const addToCart = (product: CartItem) => {
    setCartItems((previousItems) => {
      const existingProduct = previousItems.find(
        (item) => item._id === product._id,
      );

      if (existingProduct) {
        return previousItems.map((item) =>
          item._id === product._id
            ? {
                ...item,
                quantity: item.quantity + (product.quantity || 1),
              }
            : item,
        );
      }

      return [
        ...previousItems,
        {
          ...product,
          quantity: product.quantity || 1,
        },
      ];
    });
  };

  const removeFromCart = (productId: string) => {
    setCartItems((previousItems) =>
      previousItems.filter((item) => item._id !== productId),
    );
  };

  const increaseQuantity = (productId: string) => {
    setCartItems((previousItems) =>
      previousItems.map((item) =>
        item._id === productId
          ? {
              ...item,
              quantity: item.quantity + 1,
            }
          : item,
      ),
    );
  };

  const decreaseQuantity = (productId: string) => {
    setCartItems((previousItems) =>
      previousItems
        .map((item) =>
          item._id === productId
            ? {
                ...item,
                quantity: item.quantity - 1,
              }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    setCartItems((previousItems) =>
      previousItems.map((item) =>
        item._id === productId
          ? {
              ...item,
              quantity,
            }
          : item,
      ),
    );
  };

  const clearCart = () => {
    setCartItems([]);

    try {
      localStorage.removeItem("bharatmart-cart");
    } catch (error) {
      console.error("Failed to clear cart:", error);
    }
  };

  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  const cartTotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        increaseQuantity,
        decreaseQuantity,
        updateQuantity,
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
// CUSTOM HOOK
// ==========================================

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
}