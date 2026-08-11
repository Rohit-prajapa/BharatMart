"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";

import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";

interface User {
  id?: string;
  name: string;
  email?: string;
  role: "user" | "admin";
}

export default function Navbar() {
  const router = useRouter();

  const { cartItems } = useCart();
  const { wishlistItems } = useWishlist();

  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // ==========================================
  // HYDRATION
  // ==========================================

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  // ==========================================
  // COUNTS
  // ==========================================

  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  const wishlistCount = wishlistItems.length;

  // Prevent hydration mismatch
  const safeCartCount = mounted ? cartCount : 0;
  const safeWishlistCount = mounted ? wishlistCount : 0;

  // ==========================================
  // CHECK LOGGED-IN USER
  // ==========================================

  useEffect(() => {
    let cancelled = false;

    async function checkUser() {
      try {
        const response = await fetch("/api/auth/me", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        const data = await response.json();

        if (cancelled) {
          return;
        }

        if (
          response.ok &&
          data.success === true &&
          data.authenticated === true &&
          data.user
        ) {
          setUser(data.user);
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error("Navbar Auth Error:", error);

        if (!cancelled) {
          setUser(null);
        }
      } finally {
        if (!cancelled) {
          setAuthLoading(false);
        }
      }
    }

    void checkUser();

    return () => {
      cancelled = true;
    };
  }, []);

  // ==========================================
  // LOGOUT
  // ==========================================

  const handleLogout = async () => {
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Logout failed");
      }

      setUser(null);
      setMobileMenuOpen(false);

      router.push("/");
      router.refresh();
    } catch (error) {
      console.error("Logout Error:", error);

      alert(error instanceof Error ? error.message : "Logout failed");
    }
  };

  // ==========================================
  // CLOSE MOBILE MENU
  // ==========================================

  const closeMenu = () => {
    setMobileMenuOpen(false);
  };

  return (
    <nav className="sticky top-0 z-50 bg-black text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* =====================================
            MAIN NAVBAR
        ====================================== */}

        <div className="flex min-h-20 items-center justify-between">
          {/* LOGO */}

          <Link
            href="/"
            onClick={closeMenu}
            className="text-2xl font-bold tracking-wide"
          >
            BharatMart
          </Link>

          {/* ===================================
              DESKTOP NAVIGATION
          ==================================== */}

          <div className="hidden items-center gap-5 lg:flex">
            <Link href="/" className="transition hover:text-gray-300">
              Home
            </Link>

            <Link href="/products" className="transition hover:text-gray-300">
              Products
            </Link>

            <Link href="/about" className="transition hover:text-gray-300">
              About
            </Link>

            {/* MY ORDERS */}

            {user && (
              <Link
                href="/orders"
                className="whitespace-nowrap transition hover:text-gray-300"
              >
                My Orders
              </Link>
            )}

            {/* ===================================
                ADMIN LINKS
            ==================================== */}

            {user?.role === "admin" && (
              <>
                <Link
                  href="/admin"
                  className="rounded-lg bg-yellow-400 px-4 py-2 font-semibold text-black transition hover:bg-yellow-300"
                >
                  Dashboard
                </Link>

                <Link
                  href="/admin/products"
                  className="whitespace-nowrap transition hover:text-yellow-300"
                >
                  Manage Products
                </Link>

                <Link
                  href="/admin/orders"
                  className="whitespace-nowrap transition hover:text-yellow-300"
                >
                  Admin Orders
                </Link>
              </>
            )}

            {/* ===================================
                WISHLIST
            ==================================== */}

            <Link
              href="/wishlist"
              className="whitespace-nowrap transition hover:text-red-300"
            >
              ❤️ Wishlist ({safeWishlistCount})
            </Link>

            {/* CART */}

            <Link
              href="/cart"
              className="whitespace-nowrap transition hover:text-gray-300"
            >
              🛒 Cart ({safeCartCount})
            </Link>

            {/* ===================================
                AUTH
            ==================================== */}

            {!authLoading && (
              <>
                {user ? (
                  <>
                    <span className="whitespace-nowrap text-gray-300">
                      Hi, {user.name.split(" ")[0]}
                    </span>

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="rounded-lg border border-white px-4 py-2 transition hover:bg-white hover:text-black"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      className="rounded-lg border border-white px-5 py-2 transition hover:bg-white hover:text-black"
                    >
                      Login
                    </Link>

                    <Link
                      href="/register"
                      className="rounded-lg bg-white px-5 py-2 text-black transition hover:bg-gray-200"
                    >
                      Register
                    </Link>
                  </>
                )}
              </>
            )}
          </div>

          {/* ===================================
              MOBILE MENU BUTTON
          ==================================== */}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((previous) => !previous)}
            className="rounded-lg border border-gray-700 p-2 lg:hidden"
            aria-label="Toggle navigation menu"
          >
            <span className="text-2xl">{mobileMenuOpen ? "✕" : "☰"}</span>
          </button>
        </div>

        {/* =====================================
            MOBILE NAVIGATION
        ====================================== */}

        {mobileMenuOpen && (
          <div className="border-t border-gray-800 py-5 lg:hidden">
            <div className="flex flex-col gap-3">
              {/* HOME */}

              <Link
                href="/"
                onClick={closeMenu}
                className="rounded-lg px-3 py-2 hover:bg-gray-900"
              >
                Home
              </Link>

              {/* PRODUCTS */}

              <Link
                href="/products"
                onClick={closeMenu}
                className="rounded-lg px-3 py-2 hover:bg-gray-900"
              >
                Products
              </Link>

              {/* ABOUT */}

              <Link
                href="/about"
                onClick={closeMenu}
                className="rounded-lg px-3 py-2 hover:bg-gray-900"
              >
                About
              </Link>

              {/* MY ORDERS */}

              {user && (
                <Link
                  href="/orders"
                  onClick={closeMenu}
                  className="rounded-lg px-3 py-2 hover:bg-gray-900"
                >
                  My Orders
                </Link>
              )}

              {/* =================================
                  ADMIN MOBILE MENU
              ================================== */}

              {user?.role === "admin" && (
                <div className="my-2 border-y border-gray-800 py-4">
                  <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-yellow-400">
                    Admin
                  </p>

                  <div className="flex flex-col gap-2">
                    <Link
                      href="/admin"
                      onClick={closeMenu}
                      className="rounded-lg bg-yellow-400 px-3 py-2 font-semibold text-black"
                    >
                      Dashboard
                    </Link>

                    <Link
                      href="/admin/products"
                      onClick={closeMenu}
                      className="rounded-lg px-3 py-2 hover:bg-gray-900"
                    >
                      Manage Products
                    </Link>

                    <Link
                      href="/admin/orders"
                      onClick={closeMenu}
                      className="rounded-lg px-3 py-2 hover:bg-gray-900"
                    >
                      Admin Orders
                    </Link>
                  </div>
                </div>
              )}

              {/* =================================
                  WISHLIST
              ================================== */}

              <Link
                href="/wishlist"
                onClick={closeMenu}
                className="rounded-lg px-3 py-2 hover:bg-gray-900"
              >
                ❤️ Wishlist ({safeWishlistCount})
              </Link>

              {/* =================================
                  CART
              ================================== */}

              <Link
                href="/cart"
                onClick={closeMenu}
                className="rounded-lg px-3 py-2 hover:bg-gray-900"
              >
                🛒 Cart ({safeCartCount})
              </Link>

              {/* =================================
                  AUTH MOBILE
              ================================== */}

              {!authLoading && (
                <>
                  {user ? (
                    <div className="mt-2 border-t border-gray-800 pt-4">
                      <p className="mb-4 px-3 text-gray-300">
                        Hi, {user.name.split(" ")[0]}
                      </p>

                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full rounded-lg border border-white px-5 py-3 font-medium transition hover:bg-white hover:text-black"
                      >
                        Logout
                      </button>
                    </div>
                  ) : (
                    <div className="mt-2 grid grid-cols-2 gap-3 border-t border-gray-800 pt-4">
                      <Link
                        href="/login"
                        onClick={closeMenu}
                        className="rounded-lg border border-white px-5 py-3 text-center"
                      >
                        Login
                      </Link>

                      <Link
                        href="/register"
                        onClick={closeMenu}
                        className="rounded-lg bg-white px-5 py-3 text-center text-black"
                      >
                        Register
                      </Link>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
