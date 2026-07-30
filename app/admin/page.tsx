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

  // ==========================================
  // LOAD DASHBOARD DATA
  // ==========================================

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      try {
        const [ordersResponse, productsResponse] = await Promise.all([
          fetch("/api/admin/orders", {
            credentials: "include",
            cache: "no-store",
          }),

          fetch("/api/admin/products", {
            credentials: "include",
            cache: "no-store",
          }),
        ]);

        const ordersData = await ordersResponse.json();
        const productsData = await productsResponse.json();

        if (!ordersResponse.ok || !ordersData.success) {
          throw new Error(ordersData.message || "Failed to load orders");
        }

        if (!productsResponse.ok || !productsData.success) {
          throw new Error(productsData.message || "Failed to load products");
        }

        if (cancelled) {
          return;
        }

        const orders = ordersData.orders || [];
        const products = productsData.products || [];

        const revenue = orders
          .filter(
            (order: { orderStatus?: string }) =>
              order.orderStatus !== "cancelled",
          )
          .reduce(
            (
              total: number,
              order: {
                totalAmount?: number;
              },
            ) => total + Number(order.totalAmount || 0),
            0,
          );

        setData({
          admin: ordersData.admin || null,
          totalOrders: orders.length,
          totalProducts: products.length,
          totalRevenue: revenue,
        });
      } catch (error) {
        console.error("Dashboard Error:", error);

        if (!cancelled) {
          setError(
            error instanceof Error ? error.message : "Failed to load dashboard",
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

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 px-6 py-16">
        <div className="mx-auto max-w-7xl text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-black" />

          <p className="mt-4 text-gray-600">Loading admin dashboard...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-7xl">
        {/* HEADER */}

        <div className="mb-10">
          <p className="text-sm font-semibold uppercase tracking-wider text-gray-500">
            BharatMart
          </p>

          <h1 className="mt-2 text-3xl font-bold text-gray-900 sm:text-4xl">
            Admin Dashboard
          </h1>

          {data.admin && (
            <p className="mt-2 text-gray-600">Welcome, {data.admin.name}</p>
          )}
        </div>

        {/* ERROR */}

        {error && (
          <div className="mb-8 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {/* STAT CARDS */}

        <div className="grid gap-6 md:grid-cols-3">
          {/* PRODUCTS */}

          <div className="rounded-2xl bg-white p-7 shadow-sm">
            <div className="text-3xl">📦</div>

            <p className="mt-5 text-sm font-medium text-gray-500">
              Total Products
            </p>

            <p className="mt-2 text-4xl font-bold text-gray-900">
              {data.totalProducts}
            </p>
          </div>

          {/* ORDERS */}

          <div className="rounded-2xl bg-white p-7 shadow-sm">
            <div className="text-3xl">🛍️</div>

            <p className="mt-5 text-sm font-medium text-gray-500">
              Total Orders
            </p>

            <p className="mt-2 text-4xl font-bold text-gray-900">
              {data.totalOrders}
            </p>
          </div>

          {/* REVENUE */}

          <div className="rounded-2xl bg-white p-7 shadow-sm">
            <div className="text-3xl">💰</div>

            <p className="mt-5 text-sm font-medium text-gray-500">
              Total Revenue
            </p>

            <p className="mt-2 text-4xl font-bold text-gray-900">
              ₹{data.totalRevenue.toLocaleString("en-IN")}
            </p>
          </div>
        </div>

        {/* MANAGEMENT */}

        <div className="mt-10">
          <h2 className="text-2xl font-bold text-gray-900">Management</h2>

          <div className="mt-5 grid gap-6 md:grid-cols-2">
            {/* PRODUCT MANAGEMENT */}

            <Link
              href="/admin/products"
              className="group rounded-2xl bg-black p-8 text-white transition hover:-translate-y-1"
            >
              <div className="text-4xl">📦</div>

              <h3 className="mt-5 text-2xl font-bold">Manage Products</h3>

              <p className="mt-2 text-gray-300">
                Add, edit, update stock and delete products.
              </p>

              <p className="mt-6 font-semibold">Open Product Management →</p>
            </Link>

            {/* ORDER MANAGEMENT */}

            <Link
              href="/admin/orders"
              className="group rounded-2xl bg-white p-8 shadow-sm transition hover:-translate-y-1"
            >
              <div className="text-4xl">🛍️</div>

              <h3 className="mt-5 text-2xl font-bold text-gray-900">
                Manage Orders
              </h3>

              <p className="mt-2 text-gray-600">
                View orders and update order/payment status.
              </p>

              <p className="mt-6 font-semibold text-gray-900">
                Open Order Management →
              </p>
            </Link>
          </div>
        </div>

        {/* QUICK ACTIONS */}

        <div className="mt-10 rounded-2xl bg-white p-7 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900">Quick Actions</h2>

          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/admin/products/add"
              className="rounded-xl bg-black px-5 py-3 font-semibold text-white"
            >
              + Add Product
            </Link>

            <Link
              href="/admin/products"
              className="rounded-xl border border-gray-300 px-5 py-3 font-semibold text-gray-900"
            >
              View Products
            </Link>

            <Link
              href="/admin/orders"
              className="rounded-xl border border-gray-300 px-5 py-3 font-semibold text-gray-900"
            >
              View Orders
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
