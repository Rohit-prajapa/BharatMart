"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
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
  createContext<WishlistContextType | null>(null);

const STORAGE_KEY = "bharatmart_wishlist";

export function WishlistProvider({
  children,
}: {
  children: ReactNode;
}) {
  /*
   * IMPORTANT:
   * Always start with [].
   * This makes server HTML and client HTML identical.
   */
  const [wishlistItems, setWishlistItems] =
    useState<WishlistItem[]>([]);

  /*
   * Prevent the first save effect from overwriting
   * localStorage before it has been loaded.
   */
  const hasLoadedStorage = useRef(false);

  /*
   * ============================================================
   * LOAD WISHLIST
   * ============================================================
   */

  useEffect(() => {
    const loadWishlist = () => {
      try {
        const savedWishlist =
          window.localStorage.getItem(
            STORAGE_KEY,
          );

        if (!savedWishlist) {
          hasLoadedStorage.current = true;
          return;
        }

        const parsed: unknown =
          JSON.parse(savedWishlist);

        if (Array.isArray(parsed)) {
          setWishlistItems(
            parsed as WishlistItem[],
          );
        }
      } catch (error) {
        console.error(
          "Wishlist Load Error:",
          error,
        );
      } finally {
        hasLoadedStorage.current = true;
      }
    };

    /*
     * Run after the current render cycle.
     * This avoids the React error about synchronous
     * setState calls inside an effect.
     */
    const timer = window.setTimeout(
      loadWishlist,
      0,
    );

    return () => {
      window.clearTimeout(timer);
    };
  }, []);

  /*
   * ============================================================
   * SAVE WISHLIST
   * ============================================================
   */

  useEffect(() => {
    if (!hasLoadedStorage.current) {
      return;
    }

    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(wishlistItems),
      );
    } catch (error) {
      console.error(
        "Wishlist Save Error:",
        error,
      );
    }
  }, [wishlistItems]);

  /*
   * ============================================================
   * ADD TO WISHLIST
   * ============================================================
   */

  const addToWishlist = (
    product: WishlistItem,
  ) => {
    setWishlistItems((previous) => {
      const exists = previous.some(
        (item) => item._id === product._id,
      );

      if (exists) {
        return previous;
      }

      return [...previous, product];
    });
  };

  /*
   * ============================================================
   * REMOVE FROM WISHLIST
   * ============================================================
   */

  const removeFromWishlist = (
    productId: string,
  ) => {
    setWishlistItems((previous) =>
      previous.filter(
        (item) => item._id !== productId,
      ),
    );
  };

  /*
   * ============================================================
   * TOGGLE WISHLIST
   * ============================================================
   */

  const toggleWishlist = (
    product: WishlistItem,
  ) => {
    setWishlistItems((previous) => {
      const exists = previous.some(
        (item) => item._id === product._id,
      );

      if (exists) {
        return previous.filter(
          (item) => item._id !== product._id,
        );
      }

      return [...previous, product];
    });
  };

  /*
   * ============================================================
   * CHECK WISHLIST
   * ============================================================
   */

  const isInWishlist = (
    productId: string,
  ) => {
    return wishlistItems.some(
      (item) => item._id === productId,
    );
  };

  /*
   * ============================================================
   * CLEAR WISHLIST
   * ============================================================
   */

  const clearWishlist = () => {
    setWishlistItems([]);
  };

  /*
   * ============================================================
   * PROVIDER
   * ============================================================
   */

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

/*
 * ============================================================
 * CUSTOM HOOK
 * ============================================================
 */

export function useWishlist() {
  const context =
    useContext(WishlistContext);

  if (!context) {
    throw new Error(
      "useWishlist must be used inside WishlistProvider",
    );
  }

  return context;
}