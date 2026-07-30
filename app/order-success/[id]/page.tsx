"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";

interface OrderItem {
  productId: string;
  title: string;
  image: string;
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

export default function OrderSuccessPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ==========================================
  // FETCH ORDER
  // ==========================================

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`/api/orders/${id}`, {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to load order details");
        }

        setOrder(data.order);
      } catch (error) {
        console.error("Order Success Page Error:", error);

        setError(
          error instanceof Error
            ? error.message
            : "Failed to load order details",
        );
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchOrder();
    }
  }, [id]);

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-100 px-4 py-16">
        <div className="mx-auto max-w-3xl rounded-2xl bg-white p-10 text-center shadow-sm">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-black" />

          <p className="mt-5 text-gray-600">Loading your order...</p>
        </div>
      </main>
    );
  }

  // ==========================================
  // ERROR
  // ==========================================

  if (error || !order) {
    return (
      <main className="min-h-screen bg-gray-100 px-4 py-16">
        <div className="mx-auto max-w-2xl rounded-2xl bg-white p-10 text-center shadow-sm">
          <div className="text-5xl">⚠️</div>

          <h1 className="mt-5 text-2xl font-bold text-gray-900">
            Unable to load order
          </h1>

          <p className="mt-3 text-gray-600">{error || "Order not found"}</p>

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/orders"
              className="rounded-lg bg-black px-6 py-3 font-semibold text-white"
            >
              View My Orders
            </Link>

            <Link
              href="/products"
              className="rounded-lg border border-gray-300 px-6 py-3 font-semibold text-gray-900"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // ==========================================
  // SUCCESS PAGE
  // ==========================================

  return (
    <main className="min-h-screen bg-gray-100 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-4xl">
        {/* SUCCESS MESSAGE */}

        <div className="rounded-2xl bg-white p-8 text-center shadow-sm sm:p-10">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-4xl">
            ✓
          </div>

          <h1 className="mt-5 text-3xl font-bold text-gray-900 sm:text-4xl">
            Order Placed Successfully!
          </h1>

          <p className="mx-auto mt-3 max-w-xl text-gray-600">
            Thank you for shopping with BharatMart. Your order has been received
            successfully.
          </p>

          <div className="mt-6 rounded-xl bg-gray-50 p-4">
            <p className="text-sm text-gray-500">Order ID</p>

            <p className="mt-1 break-all font-mono font-semibold text-gray-900">
              {order._id}
            </p>
          </div>
        </div>

        {/* ORDER INFORMATION */}

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {/* ORDER DETAILS */}

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900">Order Details</h2>

            <div className="mt-5 space-y-4">
              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Order Date</span>

                <span className="text-right font-medium text-gray-900">
                  {new Date(order.createdAt).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  })}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Order Status</span>

                <span className="rounded-full bg-yellow-100 px-3 py-1 text-sm font-semibold capitalize text-yellow-700">
                  {order.orderStatus}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Payment Method</span>

                <span className="font-medium uppercase text-gray-900">
                  {order.paymentMethod === "cod"
                    ? "Cash on Delivery"
                    : order.paymentMethod}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Payment Status</span>

                <span className="font-medium capitalize text-gray-900">
                  {order.paymentStatus}
                </span>
              </div>
            </div>
          </div>

          {/* DELIVERY ADDRESS */}

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900">
              Delivery Address
            </h2>

            <div className="mt-5 text-gray-600">
              <p className="font-semibold text-gray-900">
                {order.customer.fullName}
              </p>

              <p className="mt-2">{order.customer.address}</p>

              <p>
                {order.customer.city}, {order.customer.state} -{" "}
                {order.customer.pincode}
              </p>

              <p className="mt-3">Phone: {order.customer.phone}</p>

              <p>Email: {order.customer.email}</p>
            </div>
          </div>
        </div>

        {/* ITEMS */}

        <div className="mt-6 rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900">Items Ordered</h2>

          <div className="mt-5 divide-y">
            {order.items.map((item, index) => (
              <div
                key={`${item.productId}-${index}`}
                className="flex gap-4 py-5 first:pt-0 last:pb-0"
              >
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-20 w-20 rounded-lg border object-contain"
                  />
                ) : (
                  <div className="flex h-20 w-20 items-center justify-center rounded-lg bg-gray-100 text-2xl">
                    📦
                  </div>
                )}

                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{item.title}</h3>

                  <p className="mt-1 text-sm text-gray-500">
                    Quantity: {item.quantity}
                  </p>

                  <p className="mt-1 text-sm text-gray-500">
                    ₹{item.price.toLocaleString("en-IN")} each
                  </p>
                </div>

                <div className="text-right">
                  <p className="font-bold text-gray-900">
                    ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* TOTAL */}

          <div className="mt-6 border-t pt-5">
            <div className="flex items-center justify-between">
              <span className="text-xl font-bold text-gray-900">
                Total Amount
              </span>

              <span className="text-2xl font-bold text-gray-900">
                ₹{order.totalAmount.toLocaleString("en-IN")}
              </span>
            </div>

            {order.paymentMethod === "cod" && (
              <p className="mt-2 text-right text-sm text-gray-500">
                Pay ₹{order.totalAmount.toLocaleString("en-IN")} on delivery.
              </p>
            )}
          </div>
        </div>

        {/* BUTTONS */}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/orders"
            className="rounded-xl bg-black px-7 py-3 text-center font-semibold text-white transition hover:bg-gray-800"
          >
            View My Orders
          </Link>

          <Link
            href="/products"
            className="rounded-xl border border-gray-300 bg-white px-7 py-3 text-center font-semibold text-gray-900 transition hover:bg-gray-50"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </main>
  );
}
