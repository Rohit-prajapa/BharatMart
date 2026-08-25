"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface User {
  id?: string;
  _id?: string;
  name: string;
  email: string;
  role?: "user" | "admin";
}

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "/api/auth/me",
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
          },
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message ||
              "Unable to load profile",
          );
        }

        if (!data.authenticated || !data.user) {
          throw new Error(
            "Please login to view your profile.",
          );
        }

        if (!cancelled) {
          setUser(data.user);
        }
      } catch (error) {
        console.error(
          "Profile Page Error:",
          error,
        );

        if (!cancelled) {
          setError(
            error instanceof Error
              ? error.message
              : "Unable to load profile",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadProfile();

    return () => {
      cancelled = true;
    };
  }, []);

  /* ============================================================
     LOADING
  ============================================================ */

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f5f7fa] px-4 py-12 sm:px-6 lg:px-8">

        <div className="mx-auto max-w-5xl">

          <div className="animate-pulse">

            <div className="h-10 w-48 rounded-xl bg-gray-200" />

            <div className="mt-3 h-5 w-72 rounded bg-gray-200" />

            <div className="mt-8 h-64 rounded-3xl bg-white" />

            <div className="mt-6 grid gap-5 md:grid-cols-3">

              <div className="h-36 rounded-3xl bg-white" />
              <div className="h-36 rounded-3xl bg-white" />
              <div className="h-36 rounded-3xl bg-white" />

            </div>

          </div>

        </div>

      </main>
    );
  }

  /* ============================================================
     ERROR
  ============================================================ */

  if (error || !user) {
    return (
      <main className="min-h-screen bg-[#f5f7fa] px-4 py-16 sm:px-6">

        <div className="mx-auto max-w-xl">

          <div className="overflow-hidden rounded-3xl border border-gray-200 bg-white text-center shadow-sm">

            <div className="h-2 bg-orange-500" />

            <div className="p-10">

              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-orange-50 text-4xl">
                👤
              </div>

              <p className="mt-6 text-xs font-black uppercase tracking-widest text-orange-500">
                NexCart
              </p>

              <h1 className="mt-2 text-2xl font-black text-gray-950">
                Profile Unavailable
              </h1>

              <p className="mt-3 text-sm leading-6 text-gray-500">
                {error ||
                  "Please login to view your profile."}
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">

                <Link
                  href="/login"
                  className="rounded-xl bg-orange-500 px-7 py-3 text-sm font-black text-white transition hover:bg-orange-600"
                >
                  Login
                </Link>

                <Link
                  href="/products"
                  className="rounded-xl border border-gray-300 bg-white px-7 py-3 text-sm font-black text-gray-900 transition hover:bg-gray-50"
                >
                  Continue Shopping
                </Link>

              </div>

            </div>

          </div>

        </div>

      </main>
    );
  }

  /* ============================================================
     USER INITIAL
  ============================================================ */

  const initial =
    user.name?.trim().charAt(0).toUpperCase() ||
    "U";

  const isAdmin =
    user.role === "admin";

  /* ============================================================
     PROFILE PAGE
  ============================================================ */

  return (
    <main className="min-h-screen bg-[#f5f7fa] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">

      <div className="mx-auto max-w-5xl">

        {/* ======================================================
            HEADER
        ======================================================= */}

        <div className="mb-8">

          <div className="flex items-center gap-2">

            <span className="rounded-full bg-orange-50 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-orange-600">
              NexCart
            </span>

            <span className="text-xs font-semibold text-gray-400">
              My Account
            </span>

          </div>

          <h1 className="mt-3 text-3xl font-black tracking-tight text-gray-950 sm:text-4xl">
            My Profile
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage your account and quickly access
            your NexCart activity.
          </p>

        </div>

        {/* ======================================================
            PROFILE CARD
        ======================================================= */}

        <section className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">

          {/* TOP */}

          <div className="relative overflow-hidden bg-gradient-to-r from-gray-950 via-gray-900 to-gray-800 px-6 py-8 text-white sm:px-8">

            <div className="absolute -right-10 -top-16 h-40 w-40 rounded-full bg-orange-500/20" />

            <div className="absolute -bottom-20 left-1/3 h-44 w-44 rounded-full bg-orange-500/10" />

            <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">

              {/* AVATAR */}

              <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-orange-500 text-4xl font-black text-white shadow-xl ring-4 ring-white/10">
                {initial}
              </div>

              {/* USER */}

              <div className="min-w-0">

                <div className="flex flex-wrap items-center gap-2">

                  <h2 className="text-2xl font-black sm:text-3xl">
                    {user.name}
                  </h2>

                  {isAdmin && (
                    <span className="rounded-full bg-orange-500 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-white">
                      Admin
                    </span>
                  )}

                </div>

                <p className="mt-2 break-all text-sm text-gray-300">
                  {user.email}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">

                  <span className="rounded-full bg-white/10 px-3 py-1.5 text-[10px] font-bold text-gray-200">
                    ✓ Verified Account
                  </span>

                  <span className="rounded-full bg-white/10 px-3 py-1.5 text-[10px] font-bold text-gray-200">
                    🔒 Secure Profile
                  </span>

                </div>

              </div>

            </div>

          </div>

          {/* ACCOUNT INFO */}

          <div className="p-6 sm:p-8">

            <div className="mb-5">

              <p className="text-xs font-black uppercase tracking-widest text-orange-500">
                Account Information
              </p>

              <h2 className="mt-1 text-xl font-black text-gray-950">
                Personal Details
              </h2>

            </div>

            <div className="grid gap-4 sm:grid-cols-2">

              {/* NAME */}

              <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">

                <div className="flex items-center gap-3">

                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm">
                    👤
                  </div>

                  <div className="min-w-0">

                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                      Full Name
                    </p>

                    <p className="mt-1 truncate text-sm font-black text-gray-950">
                      {user.name}
                    </p>

                  </div>

                </div>

              </div>

              {/* EMAIL */}

              <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">

                <div className="flex items-center gap-3">

                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm">
                    ✉️
                  </div>

                  <div className="min-w-0">

                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                      Email Address
                    </p>

                    <p className="mt-1 truncate text-sm font-black text-gray-950">
                      {user.email}
                    </p>

                  </div>

                </div>

              </div>

              {/* ROLE */}

              <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">

                <div className="flex items-center gap-3">

                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm">
                    🛡️
                  </div>

                  <div>

                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                      Account Role
                    </p>

                    <p className="mt-1 text-sm font-black capitalize text-gray-950">
                      {user.role || "User"}
                    </p>

                  </div>

                </div>

              </div>

              {/* STATUS */}

              <div className="rounded-2xl border border-green-200 bg-green-50 p-5">

                <div className="flex items-center gap-3">

                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-100">
                    ✓
                  </div>

                  <div>

                    <p className="text-[10px] font-black uppercase tracking-widest text-green-600">
                      Account Status
                    </p>

                    <p className="mt-1 text-sm font-black text-green-700">
                      Active
                    </p>

                  </div>

                </div>

              </div>

            </div>

          </div>

        </section>

        {/* ======================================================
            QUICK ACTIONS
        ======================================================= */}

        <section className="mt-6">

          <div className="mb-5">

            <p className="text-xs font-black uppercase tracking-widest text-orange-500">
              Quick Access
            </p>

            <h2 className="mt-1 text-xl font-black text-gray-950">
              Manage Your Account
            </h2>

          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

            {/* ORDERS */}

            <Link
              href="/orders"
              className="group rounded-3xl border border-gray-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
            >

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-2xl transition group-hover:scale-110">
                📦
              </div>

              <h3 className="mt-5 text-lg font-black text-gray-950">
                My Orders
              </h3>

              <p className="mt-2 text-xs leading-5 text-gray-500">
                View your orders, track deliveries,
                and check order status.
              </p>

              <p className="mt-5 text-xs font-black text-orange-600">
                View Orders →
              </p>

            </Link>

            {/* WISHLIST */}

            <Link
              href="/wishlist"
              className="group rounded-3xl border border-gray-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
            >

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-pink-50 text-2xl transition group-hover:scale-110">
                ❤️
              </div>

              <h3 className="mt-5 text-lg font-black text-gray-950">
                My Wishlist
              </h3>

              <p className="mt-2 text-xs leading-5 text-gray-500">
                Access your saved products and
                continue shopping.
              </p>

              <p className="mt-5 text-xs font-black text-pink-600">
                View Wishlist →
              </p>

            </Link>

            {/* SHOPPING */}

            <Link
              href="/products"
              className="group rounded-3xl border border-gray-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
            >

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-green-50 text-2xl transition group-hover:scale-110">
                🛍️
              </div>

              <h3 className="mt-5 text-lg font-black text-gray-950">
                Continue Shopping
              </h3>

              <p className="mt-2 text-xs leading-5 text-gray-500">
                Explore products and discover new
                deals on NexCart.
              </p>

              <p className="mt-5 text-xs font-black text-green-600">
                Browse Products →
              </p>

            </Link>

            {/* CART */}

            <Link
              href="/cart"
              className="group rounded-3xl border border-gray-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
            >

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-2xl transition group-hover:scale-110">
                🛒
              </div>

              <h3 className="mt-5 text-lg font-black text-gray-950">
                Shopping Cart
              </h3>

              <p className="mt-2 text-xs leading-5 text-gray-500">
                Review your selected products and
                proceed to checkout.
              </p>

              <p className="mt-5 text-xs font-black text-blue-600">
                Open Cart →
              </p>

            </Link>

            {/* ABOUT */}

            <Link
              href="/about"
              className="group rounded-3xl border border-gray-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
            >

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-50 text-2xl transition group-hover:scale-110">
                ℹ️
              </div>

              <h3 className="mt-5 text-lg font-black text-gray-950">
                About NexCart
              </h3>

              <p className="mt-2 text-xs leading-5 text-gray-500">
                Learn more about NexCart and the
                technology behind the platform.
              </p>

              <p className="mt-5 text-xs font-black text-purple-600">
                Learn More →
              </p>

            </Link>

            {/* ADMIN */}

            {isAdmin && (
              <Link
                href="/admin"
                className="group rounded-3xl border border-gray-200 bg-gray-950 p-6 text-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >

                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-2xl transition group-hover:scale-110">
                  ⚙️
                </div>

                <h3 className="mt-5 text-lg font-black">
                  Admin Dashboard
                </h3>

                <p className="mt-2 text-xs leading-5 text-gray-400">
                  Manage products, orders, inventory,
                  and your NexCart store.
                </p>

                <p className="mt-5 text-xs font-black text-orange-400">
                  Open Dashboard →
                </p>

              </Link>
            )}

          </div>

        </section>

        {/* ======================================================
            SECURITY
        ======================================================= */}

        <section className="mt-6 rounded-3xl border border-green-200 bg-green-50 p-6 sm:p-7">

          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">

            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-green-100 text-2xl">
              🔒
            </div>

            <div>

              <h2 className="text-lg font-black text-green-900">
                Your Account is Secure
              </h2>

              <p className="mt-1 text-sm leading-6 text-green-700">
                NexCart protects your account using secure
                authentication. Never share your password or
                account credentials with anyone.
              </p>

            </div>

          </div>

        </section>

        {/* ======================================================
            FOOTER
        ======================================================= */}

        <div className="mt-8 rounded-3xl bg-gray-950 px-6 py-8 text-center text-white">

          <div className="text-3xl">
            🛒
          </div>

          <h2 className="mt-3 text-xl font-black">
            Thank you for shopping with NexCart
          </h2>

          <p className="mt-2 text-xs text-gray-400">
            Simple shopping. Secure checkout. Reliable delivery.
          </p>

        </div>

      </div>

    </main>
  );
}