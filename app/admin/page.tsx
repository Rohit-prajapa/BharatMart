"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface OrderItem {
  productId: string;
  title: string;
  price: number;
  quantity: number;
  image?: string;
}

interface Order {
  _id: string;

  user?: {
    name?: string;
    email?: string;
  };

  customer?: {
    fullName?: string;
    email?: string;
    phone?: string;
    address?: string;
    city?: string;
    state?: string;
    pincode?: string;
  };

  items: OrderItem[];

  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  createdAt: string;
}

const statuses = ["placed", "confirmed", "shipped", "delivered", "cancelled"];

export default function AdminPage() {
  const router = useRouter();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Fetch all orders
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await fetch("/api/admin/orders", {
          cache: "no-store",
        });

        const data = await response.json();

        if (response.status === 401) {
          router.replace("/login");
          return;
        }

        if (response.status === 403) {
          router.replace("/");
          return;
        }

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to fetch orders");
        }

        setOrders(data.orders || []);
      } catch (error) {
        console.error("Admin Orders Error:", error);

        setError(
          error instanceof Error ? error.message : "Failed to load orders",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [router]);

  // Update order status
  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      setUpdatingId(orderId);

      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          orderStatus: newStatus,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to update order");
      }

      // Update UI immediately
      setOrders((currentOrders) =>
        currentOrders.map((currentOrder) =>
          currentOrder._id === orderId
            ? {
                ...currentOrder,
                orderStatus: newStatus,
              }
            : currentOrder,
        ),
      );
    } catch (error) {
      console.error("Update Status Error:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Failed to update order status",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-100">
        <h2 className="text-xl font-semibold text-gray-800">
          Loading Admin Dashboard...
        </h2>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-100">
        <div className="rounded-xl bg-white p-8 shadow">
          <h2 className="text-2xl font-bold text-red-600">Error</h2>

          <p className="mt-2 text-gray-600">{error}</p>
        </div>
      </main>
    );
  }

  const placedOrders = orders.filter(
    (order) => order.orderStatus === "placed",
  ).length;

  const shippedOrders = orders.filter(
    (order) => order.orderStatus === "shipped",
  ).length;

  const deliveredOrders = orders.filter(
    (order) => order.orderStatus === "delivered",
  ).length;

  return (
    <main className="min-h-screen bg-gray-100 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-7xl">
        {/* Heading */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900">Admin Dashboard</h1>

          <p className="mt-2 text-gray-600">
            Manage BharatMart customer orders
          </p>
        </div>

        {/* Statistics */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Total Orders</p>

            <p className="mt-2 text-3xl font-bold text-gray-900">
              {orders.length}
            </p>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Placed</p>

            <p className="mt-2 text-3xl font-bold text-gray-900">
              {placedOrders}
            </p>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Shipped</p>

            <p className="mt-2 text-3xl font-bold text-gray-900">
              {shippedOrders}
            </p>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Delivered</p>

            <p className="mt-2 text-3xl font-bold text-gray-900">
              {deliveredOrders}
            </p>
          </div>
        </div>

        {/* Orders */}
        {orders.length === 0 ? (
          <div className="rounded-xl bg-white p-12 text-center shadow-sm">
            <h2 className="text-2xl font-bold text-gray-800">No orders yet</h2>

            <p className="mt-2 text-gray-500">
              Customer orders will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div
                key={order._id}
                className="rounded-xl bg-white p-6 shadow-sm"
              >
                {/* Order Header */}
                <div className="flex flex-col gap-5 border-b pb-5 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <p className="text-xs font-medium uppercase text-gray-500">
                      Order ID
                    </p>

                    <p className="mt-1 font-semibold text-gray-900">
                      #{order._id}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium uppercase text-gray-500">
                      Customer
                    </p>

                    <p className="mt-1 font-semibold text-gray-900">
                      {order.customer?.fullName ||
                        order.user?.name ||
                        "Customer"}
                    </p>

                    <p className="text-sm text-gray-500">
                      {order.customer?.email || order.user?.email || ""}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium uppercase text-gray-500">
                      Total
                    </p>

                    <p className="mt-1 text-xl font-bold text-gray-900">
                      ₹{order.totalAmount.toLocaleString("en-IN")}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium uppercase text-gray-500">
                      Order Date
                    </p>

                    <p className="mt-1 font-medium text-gray-900">
                      {new Date(order.createdAt).toLocaleDateString("en-IN")}
                    </p>
                  </div>
                </div>

                {/* Products */}
                <div className="mt-5">
                  <h3 className="mb-3 font-bold text-gray-900">Products</h3>

                  <div className="space-y-2">
                    {order.items.map((item, index) => (
                      <div
                        key={`${item.productId}-${index}`}
                        className="flex items-center justify-between rounded-lg bg-gray-50 p-3"
                      >
                        <div>
                          <p className="font-medium text-gray-900">
                            {item.title}
                          </p>

                          <p className="text-sm text-gray-500">
                            Quantity: {item.quantity}
                          </p>
                        </div>

                        <p className="font-semibold text-gray-900">
                          ₹
                          {(item.price * item.quantity).toLocaleString("en-IN")}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Payment */}
                <div className="mt-5 flex flex-wrap gap-6 border-t pt-5">
                  <div>
                    <p className="text-xs uppercase text-gray-500">
                      Payment Method
                    </p>

                    <p className="mt-1 font-semibold uppercase text-gray-900">
                      {order.paymentMethod}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs uppercase text-gray-500">
                      Payment Status
                    </p>

                    <p className="mt-1 font-semibold capitalize text-gray-900">
                      {order.paymentStatus}
                    </p>
                  </div>
                </div>

                {/* Status Control */}
                <div className="mt-5 border-t pt-5">
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Order Status
                  </label>

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <select
                      value={order.orderStatus}
                      disabled={updatingId === order._id}
                      onChange={(event) =>
                        updateOrderStatus(order._id, event.target.value)
                      }
                      className="rounded-lg border border-gray-300 bg-white px-4 py-3 font-medium capitalize text-gray-900 outline-none focus:border-black disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {statuses.map((status) => (
                        <option key={status} value={status}>
                          {status.charAt(0).toUpperCase() + status.slice(1)}
                        </option>
                      ))}
                    </select>

                    {updatingId === order._id && (
                      <p className="self-center text-sm font-medium text-gray-500">
                        Updating...
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
