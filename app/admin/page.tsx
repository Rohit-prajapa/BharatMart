"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface Admin {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface DashboardData {
  admin: Admin | null;
  totalOrders: number;
  totalProducts: number;
  totalRevenue: number;
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData>({
    admin: null,
    totalOrders: 0,
    totalProducts: 0,
    totalRevenue: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ============================================================
  // LOAD DASHBOARD DATA
  // ============================================================

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      try {
        setLoading(true);
        setError("");

        const [
          ordersResponse,
          productsResponse,
        ] = await Promise.all([
          fetch("/api/admin/orders", {
            credentials: "include",
            cache: "no-store",
          }),
          fetch("/api/admin/products", {
            credentials: "include",
            cache: "no-store",
          }),
        ]);

        const ordersContentType =
          ordersResponse.headers.get(
            "content-type",
          );

        const productsContentType =
          productsResponse.headers.get(
            "content-type",
          );

        if (
          !ordersContentType?.includes(
            "application/json",
          )
        ) {
          throw new Error(
            "Invalid orders API response",
          );
        }

        if (
          !productsContentType?.includes(
            "application/json",
          )
        ) {
          throw new Error(
            "Invalid products API response",
          );
        }

        const ordersData =
          await ordersResponse.json();

        const productsData =
          await productsResponse.json();

        if (
          !ordersResponse.ok ||
          !ordersData.success
        ) {
          throw new Error(
            ordersData.message ||
              "Failed to load orders",
          );
        }

        if (
          !productsResponse.ok ||
          !productsData.success
        ) {
          throw new Error(
            productsData.message ||
              "Failed to load products",
          );
        }

        if (cancelled) {
          return;
        }

        const orders =
          Array.isArray(ordersData.orders)
            ? ordersData.orders
            : [];

        const products =
          Array.isArray(
            productsData.products,
          )
            ? productsData.products
            : [];

        const revenue = orders
          .filter(
            (order: {
              orderStatus?: string;
            }) =>
              order.orderStatus !==
              "cancelled",
          )
          .reduce(
            (
              total: number,
              order: {
                totalAmount?: number;
              },
            ) =>
              total +
              Number(
                order.totalAmount || 0,
              ),
            0,
          );

        setData({
          admin:
            ordersData.admin || null,
          totalOrders: orders.length,
          totalProducts:
            products.length,
          totalRevenue: revenue,
        });
      } catch (error) {
        console.error(
          "Dashboard Error:",
          error,
        );

        if (!cancelled) {
          setError(
            error instanceof Error
              ? error.message
              : "Failed to load dashboard",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadDashboard();

    return () => {
      cancelled = true;
    };
  }, []);

  // ============================================================
  // LOADING
  // ============================================================

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f3f4f6] px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-7xl">

          <div className="rounded-3xl bg-white p-12 text-center shadow-sm ring-1 ring-gray-200">

            <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-gray-200 border-t-orange-500" />

            <h2 className="mt-5 text-lg font-black text-gray-900">
              Loading NexCart Dashboard...
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Preparing your store analytics
            </p>

          </div>
        </div>
      </main>
    );
  }

  // ============================================================
  // DASHBOARD
  // ============================================================

  return (
    <main className="min-h-screen bg-[#f3f4f6] px-4 py-6 sm:px-6 lg:px-8 lg:py-10">

      <div className="mx-auto max-w-7xl">

        {/* ====================================================
            HEADER
        ===================================================== */}

        <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#131921] via-gray-900 to-orange-950 text-white shadow-xl">

          <div className="relative p-6 sm:p-8 lg:p-10">

            <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-orange-500/10" />

            <div className="absolute -bottom-28 right-24 h-72 w-72 rounded-full bg-orange-500/5" />

            <div className="relative">

              <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">

                <div>

                  <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-orange-400/20 bg-orange-500/10 px-4 py-2 text-xs font-black uppercase tracking-widest text-orange-300">
                    👑 NexCart Admin
                  </div>

                  <h1 className="text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
                    Admin Dashboard
                  </h1>

                  <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-300 sm:text-base">
                    Manage your NexCart store,
                    products and orders from
                    one place.
                  </p>

                </div>

                {data.admin && (
                  <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">

                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-500 font-black text-gray-950">
                      {data.admin.name
                        ?.charAt(0)
                        .toUpperCase() ||
                        "A"}
                    </div>

                    <div>

                      <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                        Signed in as
                      </p>

                      <p className="mt-1 font-black text-white">
                        {data.admin.name}
                      </p>

                      <p className="text-xs text-gray-400">
                        {data.admin.email}
                      </p>

                    </div>

                  </div>
                )}

              </div>

            </div>
          </div>
        </section>

        {/* ====================================================
            ERROR
        ===================================================== */}

        {error && (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm font-semibold text-red-700">
            <div className="flex items-start gap-3">
              <span className="text-xl">
                ⚠️
              </span>

              <div>
                <p className="font-black">
                  Dashboard Error
                </p>

                <p className="mt-1">
                  {error}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ====================================================
            STATISTICS
        ===================================================== */}

        <section className="mt-7">

          <div className="mb-4">

            <h2 className="text-xl font-black text-gray-950">
              Store Overview
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Your store performance at a glance
            </p>

          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

            {/* PRODUCTS */}

            <div className="group overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">

              <div className="flex items-start justify-between p-6">

                <div>

                  <p className="text-xs font-black uppercase tracking-wider text-gray-500">
                    Total Products
                  </p>

                  <p className="mt-3 text-4xl font-black text-gray-950">
                    {data.totalProducts}
                  </p>

                  <p className="mt-2 text-xs font-medium text-gray-500">
                    Products available in store
                  </p>

                </div>

                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-100 text-2xl">
                  📦
                </div>

              </div>

              <div className="h-1 bg-orange-500" />

            </div>

            {/* ORDERS */}

            <div className="group overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">

              <div className="flex items-start justify-between p-6">

                <div>

                  <p className="text-xs font-black uppercase tracking-wider text-gray-500">
                    Total Orders
                  </p>

                  <p className="mt-3 text-4xl font-black text-gray-950">
                    {data.totalOrders}
                  </p>

                  <p className="mt-2 text-xs font-medium text-gray-500">
                    Orders received by store
                  </p>

                </div>

                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-2xl">
                  🛍️
                </div>

              </div>

              <div className="h-1 bg-blue-500" />

            </div>

            {/* REVENUE */}

            <div className="group overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg sm:col-span-2 lg:col-span-1">

              <div className="flex items-start justify-between p-6">

                <div className="min-w-0">

                  <p className="text-xs font-black uppercase tracking-wider text-gray-500">
                    Total Revenue
                  </p>

                  <p className="mt-3 truncate text-3xl font-black text-gray-950 sm:text-4xl">
                    ₹
                    {data.totalRevenue.toLocaleString(
                      "en-IN",
                    )}
                  </p>

                  <p className="mt-2 text-xs font-medium text-gray-500">
                    Excluding cancelled orders
                  </p>

                </div>

                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-green-100 text-2xl">
                  💰
                </div>

              </div>

              <div className="h-1 bg-green-500" />

            </div>

          </div>
        </section>

        {/* ====================================================
            MANAGEMENT
        ===================================================== */}

        <section className="mt-10">

          <div className="mb-5">

            <h2 className="text-2xl font-black text-gray-950">
              Store Management
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Manage products and customer orders
            </p>

          </div>

          <div className="grid gap-5 lg:grid-cols-2">

            {/* PRODUCT MANAGEMENT */}

            <Link
              href="/admin/products"
              className="group overflow-hidden rounded-3xl bg-gradient-to-br from-orange-500 to-orange-600 p-[1px] shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
            >

              <div className="h-full rounded-[23px] bg-gradient-to-br from-orange-500 to-orange-600 p-7 text-white sm:p-8">

                <div className="flex items-start justify-between">

                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 text-3xl">
                    📦
                  </div>

                  <span className="rounded-full bg-white/15 px-3 py-1 text-[10px] font-black uppercase tracking-wider">
                    Products
                  </span>

                </div>

                <h3 className="mt-7 text-2xl font-black">
                  Manage Products
                </h3>

                <p className="mt-2 max-w-md text-sm leading-6 text-orange-50">
                  Add new products, edit existing
                  products, update prices and stock,
                  or remove products from your store.
                </p>

                <div className="mt-7 inline-flex items-center rounded-xl bg-white px-5 py-3 text-sm font-black text-orange-600 transition group-hover:bg-gray-950 group-hover:text-white">
                  Open Product Management
                  <span className="ml-2 transition group-hover:translate-x-1">
                    →
                  </span>
                </div>

              </div>

            </Link>

            {/* ORDER MANAGEMENT */}

            <Link
              href="/admin/orders"
              className="group overflow-hidden rounded-3xl border border-gray-200 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-xl sm:p-8"
            >

              <div className="flex items-start justify-between">

                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-3xl">
                  🛍️
                </div>

                <span className="rounded-full bg-blue-50 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-blue-600">
                  Orders
                </span>

              </div>

              <h3 className="mt-7 text-2xl font-black text-gray-950">
                Manage Orders
              </h3>

              <p className="mt-2 max-w-md text-sm leading-6 text-gray-600">
                View customer orders, review payment
                information and update order status.
              </p>

              <div className="mt-7 inline-flex items-center rounded-xl bg-gray-950 px-5 py-3 text-sm font-black text-white transition group-hover:bg-orange-500">
                Open Order Management
                <span className="ml-2 transition group-hover:translate-x-1">
                  →
                </span>
              </div>

            </Link>

          </div>
        </section>

        {/* ====================================================
            QUICK ACTIONS
        ===================================================== */}

        <section className="mt-10 rounded-3xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">

          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">

            <div>

              <h2 className="text-xl font-black text-gray-950">
                Quick Actions
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Quickly access common admin tasks
              </p>

            </div>

            <span className="text-xs font-bold text-gray-400">
              NexCart Admin
            </span>

          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">

            <Link
              href="/admin/products/add"
              className="group flex items-center justify-between rounded-xl bg-orange-500 px-5 py-4 text-sm font-black text-white transition hover:bg-orange-600 hover:shadow-md"
            >

              <span>
                + Add Product
              </span>

              <span className="transition group-hover:translate-x-1">
                →
              </span>

            </Link>

            <Link
              href="/admin/products"
              className="group flex items-center justify-between rounded-xl border border-gray-200 bg-white px-5 py-4 text-sm font-black text-gray-900 transition hover:border-orange-300 hover:bg-orange-50"
            >

              <span>
                📦 View Products
              </span>

              <span className="transition group-hover:translate-x-1">
                →
              </span>

            </Link>

            <Link
              href="/admin/orders"
              className="group flex items-center justify-between rounded-xl border border-gray-200 bg-white px-5 py-4 text-sm font-black text-gray-900 transition hover:border-orange-300 hover:bg-orange-50"
            >

              <span>
                🧾 View Orders
              </span>

              <span className="transition group-hover:translate-x-1">
                →
              </span>

            </Link>

          </div>
        </section>

        {/* ====================================================
            FOOTER INFO
        ===================================================== */}

        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pb-4 text-[11px] font-medium text-gray-400">

          <span>
            🔒 Secure Admin Panel
          </span>

          <span>
            ✓ NexCart Store Management
          </span>

          <span>
            📊 Real-time Store Data
          </span>

        </div>

      </div>
    </main>
  );
}