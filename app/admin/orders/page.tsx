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

interface Customer {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

interface Order {
  _id: string;
  customer: Customer;
  items: OrderItem[];
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  createdAt: string;
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // ==========================================
  // INITIAL FETCH
  // ==========================================

  useEffect(() => {
    let cancelled = false;

    async function loadOrders() {
      try {
        const response = await fetch("/api/admin/orders", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to fetch admin orders");
        }

        if (!cancelled) {
          setOrders(Array.isArray(data.orders) ? data.orders : []);
          setError("");
        }
      } catch (error) {
        console.error("Admin Orders Page Error:", error);

        if (!cancelled) {
          setError(
            error instanceof Error ? error.message : "Failed to load orders",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadOrders();

    return () => {
      cancelled = true;
    };
  }, []);

  // ==========================================
  // MANUAL REFRESH
  // ==========================================

  const refreshOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/admin/orders", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to fetch admin orders");
      }

      setOrders(Array.isArray(data.orders) ? data.orders : []);
    } catch (error) {
      console.error("Refresh Orders Error:", error);

      setError(
        error instanceof Error ? error.message : "Failed to refresh orders",
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // UPDATE ORDER
  // ==========================================

  const updateOrder = async (
    orderId: string,
    updateData: {
      orderStatus?: string;
      paymentStatus?: string;
    },
  ) => {
    try {
      setUpdatingId(orderId);
      setError("");
      setMessage("");

      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",

        headers: {
          "Content-Type": "application/json",
        },

        credentials: "include",

        body: JSON.stringify(updateData),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to update order");
      }

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order._id === orderId
            ? {
                ...order,
                ...data.order,
              }
            : order,
        ),
      );

      setMessage("Order updated successfully.");

      window.setTimeout(() => {
        setMessage("");
      }, 3000);
    } catch (error) {
      console.error("Update Order Error:", error);

      setError(
        error instanceof Error ? error.message : "Failed to update order",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-16">
        <div className="mx-auto max-w-5xl rounded-2xl bg-white p-10 text-center shadow-sm">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-black" />

          <p className="mt-5 text-gray-600">Loading admin orders...</p>
        </div>
      </main>
    );
  }

  // ==========================================
  // ERROR
  // ==========================================

  if (error && orders.length === 0) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-16">
        <div className="mx-auto max-w-xl rounded-2xl bg-white p-10 text-center shadow-sm">
          <div className="text-5xl">⚠️</div>

          <h1 className="mt-5 text-2xl font-bold text-gray-900">
            Unable to open Admin Orders
          </h1>

          <p className="mt-3 text-gray-600">{error}</p>

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={refreshOrders}
              className="rounded-xl bg-black px-6 py-3 font-semibold text-white"
            >
              Try Again
            </button>

            <Link
              href="/"
              className="rounded-xl border border-gray-300 px-6 py-3 font-semibold"
            >
              Go Home
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-7xl">
        {/* HEADER */}

        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-gray-500">
              BharatMart Admin
            </p>

            <h1 className="mt-1 text-3xl font-bold text-gray-900 sm:text-4xl">
              Order Management
            </h1>

            <p className="mt-2 text-gray-600">
              View customer orders and manage their status.
            </p>
          </div>

          <button
            type="button"
            onClick={refreshOrders}
            className="rounded-xl border border-gray-300 bg-white px-5 py-3 font-semibold text-gray-900 transition hover:bg-gray-100"
          >
            Refresh Orders
          </button>
        </div>

        {/* SUCCESS */}

        {message && (
          <div className="mt-6 rounded-xl border border-green-200 bg-green-50 p-4 font-medium text-green-700">
            ✓ {message}
          </div>
        )}

        {/* ERROR */}

        {error && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {/* STATS */}

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Total Orders</p>

            <p className="mt-2 text-3xl font-bold">{orders.length}</p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Processing</p>

            <p className="mt-2 text-3xl font-bold">
              {
                orders.filter((order) => order.orderStatus === "processing")
                  .length
              }
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Shipped</p>

            <p className="mt-2 text-3xl font-bold">
              {orders.filter((order) => order.orderStatus === "shipped").length}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Delivered</p>

            <p className="mt-2 text-3xl font-bold">
              {
                orders.filter((order) => order.orderStatus === "delivered")
                  .length
              }
            </p>
          </div>
        </div>

        {/* ORDERS */}

        {orders.length === 0 ? (
          <div className="mt-8 rounded-2xl bg-white p-12 text-center shadow-sm">
            <div className="text-6xl">📦</div>

            <h2 className="mt-5 text-2xl font-bold">No orders found</h2>

            <p className="mt-2 text-gray-600">
              Customer orders will appear here.
            </p>
          </div>
        ) : (
          <div className="mt-8 space-y-6">
            {orders.map((order) => {
              const isUpdating = updatingId === order._id;

              return (
                <div
                  key={order._id}
                  className="overflow-hidden rounded-2xl bg-white shadow-sm"
                >
                  {/* ORDER HEADER */}

                  <div className="flex flex-col gap-4 border-b bg-gray-50 p-5 sm:flex-row sm:justify-between">
                    <div>
                      <p className="text-sm text-gray-500">Order ID</p>

                      <p className="break-all font-mono text-sm font-semibold">
                        {order._id}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <span className="rounded-full bg-yellow-100 px-3 py-1 text-sm font-semibold capitalize text-yellow-700">
                        {order.orderStatus}
                      </span>

                      <span className="rounded-full bg-gray-200 px-3 py-1 text-sm font-semibold capitalize">
                        {order.paymentStatus}
                      </span>
                    </div>
                  </div>

                  <div className="p-6">
                    {/* INFORMATION */}

                    <div className="grid gap-6 lg:grid-cols-3">
                      <div>
                        <h2 className="font-bold">Customer</h2>

                        <div className="mt-3 space-y-1 text-sm text-gray-600">
                          <p className="font-semibold text-gray-900">
                            {order.customer?.fullName || "Customer"}
                          </p>

                          <p>{order.customer?.email || "-"}</p>

                          <p>{order.customer?.phone || "-"}</p>
                        </div>
                      </div>

                      <div>
                        <h2 className="font-bold">Delivery Address</h2>

                        <div className="mt-3 text-sm text-gray-600">
                          <p>{order.customer?.address || "-"}</p>

                          <p>
                            {order.customer?.city || ""},{" "}
                            {order.customer?.state || ""}
                          </p>

                          <p>{order.customer?.pincode || ""}</p>
                        </div>
                      </div>

                      <div>
                        <h2 className="font-bold">Order Information</h2>

                        <div className="mt-3 space-y-2 text-sm">
                          <p>
                            Date:{" "}
                            {new Date(order.createdAt).toLocaleDateString(
                              "en-IN",
                            )}
                          </p>

                          <p className="capitalize">
                            Payment: {order.paymentMethod}
                          </p>

                          <p className="font-bold">
                            Total: ₹
                            {Number(order.totalAmount).toLocaleString("en-IN")}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* PRODUCTS */}

                    <div className="mt-7 border-t pt-6">
                      <h2 className="font-bold">Products</h2>

                      <div className="mt-4 space-y-3">
                        {order.items?.map((item, index) => (
                          <div
                            key={`${item.productId}-${index}`}
                            className="flex items-center justify-between gap-4 rounded-xl border p-4"
                          >
                            <div>
                              <p className="font-semibold">{item.title}</p>

                              <p className="text-sm text-gray-500">
                                ₹{Number(item.price).toLocaleString("en-IN")} ×{" "}
                                {item.quantity}
                              </p>
                            </div>

                            <p className="font-bold">
                              ₹
                              {(
                                Number(item.price) * item.quantity
                              ).toLocaleString("en-IN")}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* ADMIN CONTROLS */}

                    <div className="mt-7 border-t pt-6">
                      <h2 className="font-bold">Admin Controls</h2>

                      <div className="mt-4 grid gap-5 md:grid-cols-2">
                        <div>
                          <label className="mb-2 block text-sm font-semibold">
                            Order Status
                          </label>

                          <select
                            value={order.orderStatus}
                            disabled={isUpdating}
                            onChange={(event) =>
                              updateOrder(order._id, {
                                orderStatus: event.target.value,
                              })
                            }
                            className="w-full rounded-xl border bg-white px-4 py-3"
                          >
                            <option value="placed">Placed</option>

                            <option value="processing">Processing</option>

                            <option value="shipped">Shipped</option>

                            <option value="delivered">Delivered</option>

                            <option value="cancelled">Cancelled</option>
                          </select>
                        </div>

                        <div>
                          <label className="mb-2 block text-sm font-semibold">
                            Payment Status
                          </label>

                          <select
                            value={order.paymentStatus}
                            disabled={isUpdating}
                            onChange={(event) =>
                              updateOrder(order._id, {
                                paymentStatus: event.target.value,
                              })
                            }
                            className="w-full rounded-xl border bg-white px-4 py-3"
                          >
                            <option value="pending">Pending</option>

                            <option value="paid">Paid</option>

                            <option value="failed">Failed</option>

                            <option value="refunded">Refunded</option>
                          </select>
                        </div>
                      </div>

                      {isUpdating && (
                        <p className="mt-4 text-sm text-gray-500">
                          Updating order...
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
