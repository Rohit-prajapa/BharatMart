"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";

import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";

interface User {
  id?: string;
  name?: string;
  email?: string;
  role: "user" | "admin";
}

export default function Navbar() {
  const router = useRouter();

  const { cartItems } = useCart();
  const { wishlistItems } = useWishlist();

  const [user, setUser] =
    useState<User | null>(null);

  const [authLoading, setAuthLoading] =
    useState(true);

  const [mobileMenuOpen, setMobileMenuOpen] =
    useState(false);

  const [search, setSearch] = useState("");

  // ============================================================
  // HYDRATION
  // ============================================================

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  // ============================================================
  // COUNTS
  // ============================================================

  const cartCount = cartItems.reduce(
    (total, item) =>
      total + item.quantity,
    0,
  );

  const wishlistCount =
    wishlistItems.length;

  const safeCartCount =
    mounted ? cartCount : 0;

  const safeWishlistCount =
    mounted ? wishlistCount : 0;

  // ============================================================
  // USER HELPERS
  // ============================================================

  const getUserName = () => {
    if (!user) {
      return "User";
    }

    return (
      user.name?.trim() ||
      user.email?.trim() ||
      "User"
    );
  };

  const getUserInitial = () => {
    return getUserName()
      .charAt(0)
      .toUpperCase();
  };

  const getFirstName = () => {
    return getUserName().split(" ")[0];
  };

  // ============================================================
  // AUTH CHECK
  // ============================================================

  useEffect(() => {
    let cancelled = false;

    async function checkUser() {
      try {
        const response = await fetch(
          "/api/auth/me",
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
          },
        );

        const contentType =
          response.headers.get(
            "content-type",
          );

        if (
          !contentType?.includes(
            "application/json",
          )
        ) {
          throw new Error(
            "Invalid authentication response",
          );
        }

        const data =
          await response.json();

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
        console.error(
          "Navbar Auth Error:",
          error,
        );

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

  // ============================================================
  // SEARCH
  // ============================================================

  const handleSearch = (
    event: React.FormEvent,
  ) => {
    event.preventDefault();

    const value = search.trim();

    if (!value) {
      router.push("/products");
      return;
    }

    setMobileMenuOpen(false);

    router.push(
      `/products?search=${encodeURIComponent(
        value,
      )}`,
    );
  };

  // ============================================================
  // LOGOUT
  // ============================================================

  const handleLogout = async () => {
    try {
      const response = await fetch(
        "/api/auth/logout",
        {
          method: "POST",
          credentials: "include",
        },
      );

      const contentType =
        response.headers.get(
          "content-type",
        );

      if (
        !contentType?.includes(
          "application/json",
        )
      ) {
        throw new Error(
          "Invalid logout response",
        );
      }

      const data =
        await response.json();

      if (
        !response.ok ||
        !data.success
      ) {
        throw new Error(
          data.message ||
            "Logout failed",
        );
      }

      setUser(null);
      setMobileMenuOpen(false);

      router.push("/");
      router.refresh();
    } catch (error) {
      console.error(
        "Logout Error:",
        error,
      );

      alert(
        error instanceof Error
          ? error.message
          : "Logout failed",
      );
    }
  };

  // ============================================================
  // CLOSE MENU
  // ============================================================

  const closeMenu = () => {
    setMobileMenuOpen(false);
  };

  // ============================================================
  // UI
  // ============================================================

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-gray-800 bg-[#131921] text-white shadow-lg">
      <div className="mx-auto max-w-[1600px] px-3 sm:px-5 lg:px-7">

        {/* ======================================================
            MAIN NAVBAR
        ======================================================= */}

        <div className="flex min-h-[70px] items-center gap-3">

          {/* LOGO */}

          <Link
            href="/"
            onClick={closeMenu}
            className="group flex shrink-0 items-center"
          >
            <div className="leading-none">

              <div className="text-2xl font-black tracking-tight text-white transition group-hover:text-orange-400 sm:text-3xl">
                NexCart
              </div>

              <div className="mt-1 hidden text-[9px] font-bold uppercase tracking-[0.25em] text-orange-400 sm:block">
                Smart Shopping
              </div>

            </div>
          </Link>

          {/* DESKTOP SEARCH */}

          <form
            onSubmit={handleSearch}
            className="mx-1 hidden min-w-0 flex-1 md:flex"
          >
            <div className="flex w-full overflow-hidden rounded-lg border-2 border-transparent bg-white transition focus-within:border-orange-400">

              <input
                type="search"
                value={search}
                onChange={(event) =>
                  setSearch(
                    event.target.value,
                  )
                }
                placeholder="Search products, brands and more..."
                className="min-w-0 flex-1 bg-white px-4 py-3 text-sm font-medium text-gray-950 outline-none placeholder:text-gray-500"
              />

              <button
                type="submit"
                aria-label="Search"
                className="flex w-14 shrink-0 items-center justify-center bg-orange-400 text-xl text-gray-950 transition hover:bg-orange-500"
              >
                🔍
              </button>

            </div>
          </form>

          {/* DESKTOP NAVIGATION */}

          <div className="hidden shrink-0 items-center gap-1 lg:flex">

            {/* ACCOUNT */}

            {!authLoading && user ? (
              <div className="group relative">

                <Link
                  href="/profile"
                  className="flex items-center gap-2 rounded-lg px-3 py-2 transition hover:bg-white/10"
                >

                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-400 font-black text-gray-950">
                    {getUserInitial()}
                  </div>

                  <div className="hidden xl:block">

                    <p className="text-[10px] text-gray-300">
                      Hello,
                    </p>

                    <p className="max-w-[90px] truncate text-sm font-black">
                      {getFirstName()}
                    </p>

                  </div>

                </Link>

              </div>
            ) : (
              <Link
                href="/login"
                className="flex items-center gap-2 rounded-lg px-3 py-2 transition hover:bg-white/10"
              >

                <span className="text-2xl">
                  👤
                </span>

                <div className="hidden xl:block">

                  <p className="text-[10px] text-gray-300">
                    Hello, sign in
                  </p>

                  <p className="text-sm font-black">
                    Account
                  </p>

                </div>

              </Link>
            )}

            {/* ORDERS */}

            {user && (
              <Link
                href="/orders"
                className="rounded-lg px-3 py-3 text-sm font-bold transition hover:bg-white/10"
              >
                Orders
              </Link>
            )}

            {/* WISHLIST */}

            <Link
              href="/wishlist"
              className="relative flex items-center gap-1 rounded-lg px-3 py-3 text-sm font-bold transition hover:bg-white/10"
            >

              <span className="text-xl">
                ❤️
              </span>

              <span className="hidden xl:inline">
                Wishlist
              </span>

              <span className="absolute -right-0.5 -top-0.5 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-pink-500 px-1 text-[10px] font-black text-white">
                {safeWishlistCount}
              </span>

            </Link>

            {/* CART */}

            <Link
              href="/cart"
              className="relative flex items-center gap-2 rounded-lg px-3 py-3 transition hover:bg-white/10"
            >

              <span className="text-2xl">
                🛒
              </span>

              <span className="hidden text-sm font-black xl:inline">
                Cart
              </span>

              <span className="absolute left-7 top-0 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-orange-500 px-1 text-[10px] font-black text-white">
                {safeCartCount}
              </span>

            </Link>

          </div>

          {/* MOBILE SEARCH */}

          <form
            onSubmit={handleSearch}
            className="flex min-w-0 flex-1 md:hidden"
          >

            <div className="flex w-full overflow-hidden rounded-lg border-2 border-transparent bg-white focus-within:border-orange-400">

              <input
                type="search"
                value={search}
                onChange={(event) =>
                  setSearch(
                    event.target.value,
                  )
                }
                placeholder="Search..."
                className="min-w-0 flex-1 bg-white px-3 py-2.5 text-sm font-medium text-gray-950 outline-none placeholder:text-gray-500"
              />

              <button
                type="submit"
                className="flex w-11 shrink-0 items-center justify-center bg-orange-400 text-lg text-gray-950"
                aria-label="Search"
              >
                🔍
              </button>

            </div>

          </form>

          {/* MOBILE MENU BUTTON */}

          <button
            type="button"
            onClick={() =>
              setMobileMenuOpen(
                (previous) =>
                  !previous,
              )
            }
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-gray-600 transition hover:bg-white/10 lg:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={
              mobileMenuOpen
            }
          >
            <span className="text-xl">
              {mobileMenuOpen
                ? "✕"
                : "☰"}
            </span>
          </button>

        </div>

        {/* ======================================================
            SECOND NAVIGATION BAR
        ======================================================= */}

        <div className="hidden border-t border-white/10 py-2 lg:block">

          <div className="flex items-center gap-1">

            <Link
              href="/"
              className="rounded-md px-3 py-2 text-xs font-bold transition hover:bg-white/10"
            >
              🏠 Home
            </Link>

            <Link
              href="/products"
              className="rounded-md px-3 py-2 text-xs font-bold transition hover:bg-white/10"
            >
              🛍️ Products
            </Link>

            <Link
              href="/about"
              className="rounded-md px-3 py-2 text-xs font-bold transition hover:bg-white/10"
            >
              About
            </Link>

            <Link
              href="/products"
              className="rounded-md px-3 py-2 text-xs font-bold transition hover:bg-white/10"
            >
              Today&apos;s Deals
            </Link>

            <Link
              href="/products"
              className="rounded-md px-3 py-2 text-xs font-bold transition hover:bg-white/10"
            >
              Best Sellers
            </Link>

            {/* ADMIN */}

            {user?.role === "admin" && (
              <div className="ml-auto flex items-center gap-1">

                <Link
                  href="/admin"
                  className="rounded-md bg-yellow-400 px-3 py-2 text-xs font-black text-gray-950 transition hover:bg-yellow-300"
                >
                  👑 Dashboard
                </Link>

                <Link
                  href="/admin/products"
                  className="rounded-md px-3 py-2 text-xs font-bold transition hover:bg-white/10"
                >
                  Manage Products
                </Link>

                <Link
                  href="/admin/orders"
                  className="rounded-md px-3 py-2 text-xs font-bold transition hover:bg-white/10"
                >
                  Admin Orders
                </Link>

              </div>
            )}

          </div>

        </div>

        {/* ======================================================
            MOBILE MENU
        ======================================================= */}

        {mobileMenuOpen && (
          <div className="border-t border-gray-700 py-4 lg:hidden">

            <div className="flex flex-col gap-1">

              <Link
                href="/"
                onClick={closeMenu}
                className="rounded-lg px-4 py-3 text-sm font-bold transition hover:bg-white/10"
              >
                🏠 Home
              </Link>

              <Link
                href="/products"
                onClick={closeMenu}
                className="rounded-lg px-4 py-3 text-sm font-bold transition hover:bg-white/10"
              >
                🛍️ Products
              </Link>

              <Link
                href="/about"
                onClick={closeMenu}
                className="rounded-lg px-4 py-3 text-sm font-bold transition hover:bg-white/10"
              >
                ℹ️ About
              </Link>

              <Link
                href="/products"
                onClick={closeMenu}
                className="rounded-lg px-4 py-3 text-sm font-bold transition hover:bg-white/10"
              >
                🔥 Today&apos;s Deals
              </Link>

              {/* PROFILE */}

              {user && (
                <Link
                  href="/profile"
                  onClick={closeMenu}
                  className="rounded-lg px-4 py-3 text-sm font-bold transition hover:bg-white/10"
                >
                  👤 My Profile
                </Link>
              )}

              {/* ORDERS */}

              {user && (
                <Link
                  href="/orders"
                  onClick={closeMenu}
                  className="rounded-lg px-4 py-3 text-sm font-bold transition hover:bg-white/10"
                >
                  📦 My Orders
                </Link>
              )}

              {/* WISHLIST */}

              <Link
                href="/wishlist"
                onClick={closeMenu}
                className="flex items-center justify-between rounded-lg px-4 py-3 text-sm font-bold transition hover:bg-white/10"
              >

                <span>
                  ❤️ Wishlist
                </span>

                <span className="rounded-full bg-pink-500 px-2.5 py-1 text-xs font-black">
                  {safeWishlistCount}
                </span>

              </Link>

              {/* CART */}

              <Link
                href="/cart"
                onClick={closeMenu}
                className="flex items-center justify-between rounded-lg px-4 py-3 text-sm font-bold transition hover:bg-white/10"
              >

                <span>
                  🛒 Cart
                </span>

                <span className="rounded-full bg-orange-500 px-2.5 py-1 text-xs font-black">
                  {safeCartCount}
                </span>

              </Link>

              {/* ADMIN */}

              {user?.role === "admin" && (
                <div className="my-2 border-y border-gray-700 py-3">

                  <p className="mb-2 px-4 text-[10px] font-black uppercase tracking-widest text-yellow-400">
                    Admin Panel
                  </p>

                  <Link
                    href="/admin"
                    onClick={closeMenu}
                    className="mx-1 block rounded-lg bg-yellow-400 px-4 py-3 text-sm font-black text-gray-950"
                  >
                    👑 Dashboard
                  </Link>

                  <Link
                    href="/admin/products"
                    onClick={closeMenu}
                    className="block rounded-lg px-4 py-3 text-sm font-bold transition hover:bg-white/10"
                  >
                    📦 Manage Products
                  </Link>

                  <Link
                    href="/admin/orders"
                    onClick={closeMenu}
                    className="block rounded-lg px-4 py-3 text-sm font-bold transition hover:bg-white/10"
                  >
                    🧾 Admin Orders
                  </Link>

                </div>
              )}

              {/* LOGGED-IN USER */}

              {!authLoading && user && (
                <div className="mt-2 border-t border-gray-700 pt-4">

                  <div className="mb-4 flex items-center gap-3 px-4">

                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-orange-400 font-black text-gray-950">
                      {getUserInitial()}
                    </div>

                    <div className="min-w-0">

                      <p className="text-xs text-gray-400">
                        Welcome back
                      </p>

                      <p className="truncate text-sm font-black text-white">
                        {getUserName()}
                      </p>

                    </div>

                  </div>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full rounded-lg border border-gray-500 px-5 py-3 text-sm font-bold transition hover:border-white hover:bg-white hover:text-gray-950"
                  >
                    Logout
                  </button>

                </div>
              )}

              {/* GUEST */}

              {!authLoading && !user && (
                <div className="mt-3 grid grid-cols-2 gap-3 border-t border-gray-700 pt-4">

                  <Link
                    href="/login"
                    onClick={closeMenu}
                    className="rounded-lg border border-white px-5 py-3 text-center text-sm font-bold transition hover:bg-white hover:text-gray-950"
                  >
                    Login
                  </Link>

                  <Link
                    href="/register"
                    onClick={closeMenu}
                    className="rounded-lg bg-orange-500 px-5 py-3 text-center text-sm font-black text-white transition hover:bg-orange-600"
                  >
                    Register
                  </Link>

                </div>
              )}

            </div>

          </div>
        )}

      </div>
    </nav>
  );
}