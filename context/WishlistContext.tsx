"use client";

import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";

export interface WishlistItem {
  _id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  image: string;
  stock: number;
  rating: number;
}

interface WishlistContextType {
  wishlistItems: WishlistItem[];
  addToWishlist: (product: WishlistItem) => void;
  removeFromWishlist: (productId: string) => void;
  toggleWishlist: (product: WishlistItem) => void;
  isInWishlist: (productId: string) => boolean;
  clearWishlist: () => void;
}

const WishlistContext =
  createContext<WishlistContextType | undefined>(
    undefined
  );

const STORAGE_KEY = "bharatmart_wishlist";

export function WishlistProvider({
  children,
}: {
  children: ReactNode;
}) {
  // ==========================================
  // LOAD WISHLIST FROM LOCALSTORAGE
  // ==========================================

  const [wishlistItems, setWishlistItems] =
    useState<WishlistItem[]>(() => {
      if (typeof window === "undefined") {
        return [];
      }

      try {
        const savedWishlist =
          window.localStorage.getItem(STORAGE_KEY);

        if (!savedWishlist) {
          return [];
        }

        const parsedWishlist: unknown =
          JSON.parse(savedWishlist);

        if (Array.isArray(parsedWishlist)) {
          return parsedWishlist as WishlistItem[];
        }

        return [];
      } catch (error) {
        console.error(
          "Wishlist Load Error:",
          error
        );

        return [];
      }
    });

  // ==========================================
  // SAVE WISHLIST
  // ==========================================

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(wishlistItems)
      );
    } catch (error) {
      console.error(
        "Wishlist Save Error:",
        error
      );
    }
  }, [wishlistItems]);

  // ==========================================
  // ADD TO WISHLIST
  // ==========================================

  const addToWishlist = (
    product: WishlistItem
  ) => {
    setWishlistItems((previous) => {
      const alreadyExists = previous.some(
        (item) => item._id === product._id
      );

      if (alreadyExists) {
        return previous;
      }

      return [...previous, product];
    });
  };

  // ==========================================
  // REMOVE FROM WISHLIST
  // ==========================================

  const removeFromWishlist = (
    productId: string
  ) => {
    setWishlistItems((previous) =>
      previous.filter(
        (item) => item._id !== productId
      )
    );
  };

  // ==========================================
  // TOGGLE WISHLIST
  // ==========================================

  const toggleWishlist = (
    product: WishlistItem
  ) => {
    setWishlistItems((previous) => {
      const alreadyExists = previous.some(
        (item) => item._id === product._id
      );

      if (alreadyExists) {
        return previous.filter(
          (item) => item._id !== product._id
        );
      }

      return [...previous, product];
    });
  };

  // ==========================================
  // CHECK WISHLIST
  // ==========================================

  const isInWishlist = (
    productId: string
  ) => {
    return wishlistItems.some(
      (item) => item._id === productId
    );
  };

  // ==========================================
  // CLEAR WISHLIST
  // ==========================================

  const clearWishlist = () => {
    setWishlistItems([]);
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        addToWishlist,
        removeFromWishlist,
        toggleWishlist,
        isInWishlist,
        clearWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

// ==========================================
// CUSTOM HOOK
// ==========================================

export function useWishlist() {
  const context =
    useContext(WishlistContext);

  if (!context) {
    throw new Error(
      "useWishlist must be used inside WishlistProvider"
    );
  }

  return context;
}