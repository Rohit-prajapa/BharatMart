"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface OrderItem {
  productId: string;
  title: string;
  image?: string;
  price: number;
  quantity: number;
}

interface Order {
  _id: string;

  items: OrderItem[];

  totalAmount: number;

  paymentMethod: string;

  paymentStatus: string;

  orderStatus: string;

  createdAt: string;
}

export default function OrdersPage() {
  const [orders, setOrders] =
    useState<Order[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  // ========================================
  // FETCH ORDERS
  // ========================================

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "/api/orders/my-orders",
          {
            method: "GET",

            credentials: "include",

            cache: "no-store",
          }
        );

        const data =
          await response.json();

        // ==================================
        // NOT LOGGED IN
        // ==================================

        if (response.status === 401) {
          throw new Error(
            data.message ||
              "Please login to view your orders"
          );
        }

        // ==================================
        // OTHER ERROR
        // ==================================

        if (
          !response.ok ||
          !data.success
        ) {
          throw new Error(
            data.message ||
              "Failed to fetch orders"
          );
        }

        // ==================================
        // SET ORDERS
        // ==================================

        setOrders(
          Array.isArray(data.orders)
            ? data.orders
            : []
        );
      } catch (error) {
        console.error(
          "Orders Page Error:",
          error
        );

        setError(
          error instanceof Error
            ? error.message
            : "Failed to load orders"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  // ========================================
  // LOADING
  // ========================================

  if (loading) {
    return (
      <main className="min-h-[70vh] bg-gray-50 px-4 py-16">

        <div className="mx-auto max-w-4xl rounded-2xl bg-white p-10 text-center shadow-sm">

          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-black" />

          <p className="mt-5 text-gray-600">
            Loading your orders...
          </p>

        </div>

      </main>
    );
  }

  // ========================================
  // ERROR
  // ========================================

  if (error) {
    return (
      <main className="min-h-[70vh] bg-gray-50 px-4 py-16">

        <div className="mx-auto max-w-xl rounded-2xl bg-white p-10 text-center shadow-sm">

          <div className="text-5xl">
            ⚠️
          </div>

          <h1 className="mt-5 text-2xl font-bold text-gray-900">
            Unable to load orders
          </h1>

          <p className="mt-3 text-gray-600">
            {error}
          </p>

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">

            <Link
              href="/login"
              className="rounded-xl bg-black px-6 py-3 font-semibold text-white"
            >
              Login
            </Link>

            <Link
              href="/products"
              className="rounded-xl border border-gray-300 px-6 py-3 font-semibold text-gray-900"
            >
              Browse Products
            </Link>

          </div>

        </div>

      </main>
    );
  }

  // ========================================
  // NO ORDERS
  // ========================================

  if (orders.length === 0) {
    return (
      <main className="min-h-[70vh] bg-gray-50 px-4 py-16">

        <div className="mx-auto max-w-xl rounded-2xl bg-white p-10 text-center shadow-sm">

          <div className="text-6xl">
            📦
          </div>

          <h1 className="mt-5 text-3xl font-bold text-gray-900">
            No orders yet
          </h1>

          <p className="mt-3 text-gray-600">
            You have Not placed any orders yet.
          </p>

          <Link
            href="/products"
            className="mt-7 inline-block rounded-xl bg-black px-7 py-3 font-semibold text-white"
          >
            Start Shopping
          </Link>

        </div>

      </main>
    );
  }

  // ========================================
  // ORDERS
  // ========================================

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6">

      <div className="mx-auto max-w-6xl">

        {/* HEADER */}

        <div>

          <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
            My Orders
          </h1>

          <p className="mt-2 text-gray-600">
            View and manage your BharatMart orders.
          </p>

        </div>

        {/* ORDER LIST */}

        <div className="mt-8 space-y-6">

          {orders.map((order) => (

            <div
              key={order._id}
              className="overflow-hidden rounded-2xl bg-white shadow-sm"
            >

              {/* ============================
                  ORDER HEADER
              ============================ */}

              <div className="flex flex-col gap-4 border-b bg-gray-50 p-5 sm:flex-row sm:items-center sm:justify-between">

                <div>

                  <p className="text-sm text-gray-500">
                    Order ID
                  </p>

                  <p className="mt-1 break-all font-mono text-sm font-semibold text-gray-900">
                    {order._id}
                  </p>

                </div>

                <div className="flex flex-wrap gap-3">

                  <span className="rounded-full bg-yellow-100 px-3 py-1 text-sm font-semibold capitalize text-yellow-700">
                    {order.orderStatus}
                  </span>

                  <span className="rounded-full bg-gray-200 px-3 py-1 text-sm font-semibold capitalize text-gray-700">
                    {order.paymentStatus}
                  </span>

                </div>

              </div>

              {/* ============================
                  ORDER BODY
              ============================ */}

              <div className="p-5 sm:p-6">

                {/* DATE */}

                <div className="flex flex-wrap justify-between gap-4">

                  <div>

                    <p className="text-sm text-gray-500">
                      Order Date
                    </p>

                    <p className="mt-1 font-semibold text-gray-900">
                      {new Date(
                        order.createdAt
                      ).toLocaleDateString(
                        "en-IN",
                        {
                          day: "2-digit",
                          month: "long",
                          year: "numeric",
                        }
                      )}
                    </p>

                  </div>

                  <div className="text-right">

                    <p className="text-sm text-gray-500">
                      Total Amount
                    </p>

                    <p className="mt-1 text-xl font-bold text-gray-900">
                      ₹
                      {order.totalAmount.toLocaleString(
                        "en-IN"
                      )}
                    </p>

                  </div>

                </div>

                {/* ============================
                    PRODUCTS
                ============================ */}

                <div className="mt-6 space-y-4">

                  {order.items.map(
                    (item, index) => (

                      <div
                        key={`${item.productId}-${index}`}
                        className="flex items-center gap-4 rounded-xl border border-gray-200 p-4"
                      >

                        {/* IMAGE */}

                        {item.image ? (

                          <img
                            src={item.image}
                            alt={item.title}
                            className="h-16 w-16 rounded-lg object-contain"
                          />

                        ) : (

                          <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-gray-100 text-2xl">
                            📦
                          </div>

                        )}

                        {/* PRODUCT INFO */}

                        <div className="min-w-0 flex-1">

                          <p className="font-semibold text-gray-900">
                            {item.title}
                          </p>

                          <p className="mt-1 text-sm text-gray-500">
                            Quantity:{" "}
                            {item.quantity}
                          </p>

                          <p className="mt-1 text-sm text-gray-500">
                            ₹
                            {item.price.toLocaleString(
                              "en-IN"
                            )}{" "}
                            each
                          </p>

                        </div>

                        {/* ITEM TOTAL */}

                        <div className="text-right">

                          <p className="font-bold text-gray-900">
                            ₹
                            {(
                              item.price *
                              item.quantity
                            ).toLocaleString(
                              "en-IN"
                            )}
                          </p>

                        </div>

                      </div>

                    )
                  )}

                </div>

                {/* ============================
                    PAYMENT
                ============================ */}

                <div className="mt-6 grid gap-4 border-t pt-5 sm:grid-cols-2">

                  <div>

                    <p className="text-sm text-gray-500">
                      Payment Method
                    </p>

                    <p className="mt-1 font-semibold text-gray-900">
                      {order.paymentMethod ===
                      "cod"
                        ? "Cash on Delivery"
                        : order.paymentMethod}
                    </p>

                  </div>

                  <div className="sm:text-right">

                    <Link
                      href={`/order-success/${order._id}`}
                      className="inline-block rounded-xl bg-black px-6 py-3 font-semibold text-white transition hover:bg-gray-800"
                    >
                      View Details
                    </Link>

                  </div>

                </div>

              </div>

            </div>

          ))}

        </div>

      </div>

    </main>
  );
}