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

function formatINR(amount: number) {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

export default function OrderSuccessPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const [order, setOrder] = useState<Order | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ============================================================
  // FETCH ORDER
  // ============================================================

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `/api/orders/${id}`,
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
            "Invalid server response",
          );
        }

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message ||
              "Failed to load order details",
          );
        }

        setOrder(data.order);
      } catch (error) {
        console.error(
          "Order Success Page Error:",
          error,
        );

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
      void fetchOrder();
    }
  }, [id]);

  // ============================================================
  // LOADING
  // ============================================================

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-16">
        <div className="mx-auto max-w-3xl rounded-3xl bg-white p-10 text-center shadow-sm ring-1 ring-gray-100">

          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-orange-500" />

          <p className="mt-5 text-sm font-medium text-gray-600">
            Loading your order...
          </p>

        </div>
      </main>
    );
  }

  // ============================================================
  // ERROR
  // ============================================================

  if (error || !order) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-16">
        <div className="mx-auto max-w-2xl rounded-3xl bg-white p-10 text-center shadow-sm ring-1 ring-gray-100">

          <div className="text-5xl">
            ⚠️
          </div>

          <h1 className="mt-5 text-2xl font-extrabold text-gray-900">
            Unable to load order
          </h1>

          <p className="mt-3 text-sm text-gray-600">
            {error || "Order not found"}
          </p>

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">

            <Link
              href="/orders"
              className="rounded-xl bg-orange-500 px-6 py-3 text-sm font-bold text-white transition hover:bg-orange-600"
            >
              View My Orders
            </Link>

            <Link
              href="/products"
              className="rounded-xl border border-gray-200 bg-white px-6 py-3 text-sm font-bold text-gray-900 transition hover:bg-gray-50"
            >
              Continue Shopping
            </Link>

          </div>

        </div>
      </main>
    );
  }

  // ============================================================
  // SUCCESS PAGE
  // ============================================================

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:py-12">

      <div className="mx-auto max-w-5xl">

        {/* ======================================================
            SUCCESS HERO
        ======================================================= */}

        <div className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-gray-100">

          <div className="relative bg-gradient-to-br from-green-50 via-white to-orange-50 px-6 py-10 text-center sm:px-10">

            {/* Decorative circles */}

            <div className="absolute -left-12 -top-12 h-32 w-32 rounded-full bg-green-100/50" />

            <div className="absolute -bottom-16 -right-10 h-40 w-40 rounded-full bg-orange-100/50" />

            <div className="relative">

              {/* SUCCESS ICON */}

              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-green-100 text-5xl shadow-sm ring-8 ring-green-50">
                ✓
              </div>

              <p className="mt-6 text-sm font-bold uppercase tracking-wider text-green-600">
                Order Confirmed
              </p>

              <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
                Order Placed Successfully! 🎉
              </h1>

              <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-gray-500 sm:text-base">
                Thank you for shopping with NexCart.
                Your order has been received and is
                now being prepared.
              </p>

              {/* ORDER ID */}

              <div className="mx-auto mt-6 max-w-md rounded-2xl border border-gray-200 bg-white px-5 py-4 shadow-sm">

                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                  Order ID
                </p>

                <p className="mt-1 break-all font-mono text-sm font-bold text-gray-900">
                  {order._id}
                </p>

              </div>

            </div>
          </div>

          {/* ==================================================
              QUICK STATUS
          ================================================== */}

          <div className="grid border-t border-gray-100 sm:grid-cols-3">

            {/* STATUS */}

            <div className="flex items-center gap-3 px-6 py-5">

              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100">
                ✓
              </div>

              <div>

                <p className="text-xs text-gray-400">
                  Status
                </p>

                <p className="text-sm font-bold capitalize text-gray-900">
                  {order.orderStatus}
                </p>

              </div>

            </div>

            {/* DELIVERY */}

            <div className="flex items-center gap-3 border-gray-100 px-6 py-5 sm:border-x">

              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100">
                🚚
              </div>

              <div>

                <p className="text-xs text-gray-400">
                  Delivery
                </p>

                <p className="text-sm font-bold text-gray-900">
                  Estimated soon
                </p>

              </div>

            </div>

            {/* PAYMENT */}

            <div className="flex items-center gap-3 px-6 py-5">

              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100">
                💵
              </div>

              <div>

                <p className="text-xs text-gray-400">
                  Payment
                </p>

                <p className="text-sm font-bold text-gray-900">
                  {order.paymentMethod ===
                  "cod"
                    ? "Cash on Delivery"
                    : order.paymentMethod}
                </p>

              </div>

            </div>

          </div>

        </div>

        {/* ======================================================
            MAIN INFORMATION
        ======================================================= */}

        <div className="mt-6 grid gap-6 lg:grid-cols-3">

          {/* ====================================================
              LEFT SIDE
          ==================================================== */}

          <div className="space-y-6 lg:col-span-2">

            {/* ORDER DETAILS */}

            <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100">

              <div className="flex items-center gap-3">

                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-orange-100 text-xl">
                  🧾
                </div>

                <div>

                  <h2 className="text-lg font-extrabold text-gray-900">
                    Order Details
                  </h2>

                  <p className="text-xs text-gray-500">
                    Information about your order
                  </p>

                </div>

              </div>

              <div className="mt-6 space-y-4">

                {/* DATE */}

                <div className="flex items-center justify-between gap-4 border-b border-gray-100 pb-4">

                  <span className="text-sm text-gray-500">
                    Order Date
                  </span>

                  <span className="text-right text-sm font-semibold text-gray-900">
                    {new Date(
                      order.createdAt,
                    ).toLocaleDateString(
                      "en-IN",
                      {
                        day: "2-digit",
                        month: "long",
                        year: "numeric",
                      },
                    )}
                  </span>

                </div>

                {/* STATUS */}

                <div className="flex items-center justify-between gap-4 border-b border-gray-100 pb-4">

                  <span className="text-sm text-gray-500">
                    Order Status
                  </span>

                  <span className="rounded-full bg-yellow-50 px-3 py-1 text-xs font-bold capitalize text-yellow-700">
                    {order.orderStatus}
                  </span>

                </div>

                {/* PAYMENT METHOD */}

                <div className="flex items-center justify-between gap-4 border-b border-gray-100 pb-4">

                  <span className="text-sm text-gray-500">
                    Payment Method
                  </span>

                  <span className="text-right text-sm font-semibold text-gray-900">
                    {order.paymentMethod ===
                    "cod"
                      ? "Cash on Delivery"
                      : order.paymentMethod}
                  </span>

                </div>

                {/* PAYMENT STATUS */}

                <div className="flex items-center justify-between gap-4">

                  <span className="text-sm text-gray-500">
                    Payment Status
                  </span>

                  <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold capitalize text-green-700">
                    {order.paymentStatus}
                  </span>

                </div>

              </div>

            </div>

            {/* ITEMS ORDERED */}

            <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100">

              <div className="flex items-center justify-between">

                <div>

                  <h2 className="text-lg font-extrabold text-gray-900">
                    Items Ordered
                  </h2>

                  <p className="mt-1 text-xs text-gray-500">
                    {order.items.length}{" "}
                    {order.items.length === 1
                      ? "item"
                      : "items"}{" "}
                    in this order
                  </p>

                </div>

                <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-orange-600">
                  {order.items.length}
                </span>

              </div>

              <div className="mt-5 divide-y divide-gray-100">

                {order.items.map(
                  (item, index) => (
                    <div
                      key={`${item.productId}-${index}`}
                      className="flex gap-4 py-5 first:pt-0 last:pb-0"
                    >

                      {/* IMAGE */}

                      {item.image ? (
                        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gray-50 ring-1 ring-gray-100">

                          <img
                            src={item.image}
                            alt={item.title}
                            className="h-full w-full object-contain p-2"
                          />

                        </div>
                      ) : (
                        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-2xl">
                          📦
                        </div>
                      )}

                      {/* PRODUCT INFO */}

                      <div className="min-w-0 flex-1">

                        <h3 className="line-clamp-2 text-sm font-bold text-gray-900">
                          {item.title}
                        </h3>

                        <p className="mt-2 text-xs text-gray-500">
                          Quantity:{" "}
                          {item.quantity}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {formatINR(
                            item.price,
                          )}{" "}
                          each
                        </p>

                      </div>

                      {/* PRICE */}

                      <div className="text-right">

                        <p className="text-sm font-extrabold text-gray-900">
                          {formatINR(
                            item.price *
                              item.quantity,
                          )}
                        </p>

                      </div>

                    </div>
                  ),
                )}

              </div>

              {/* TOTAL */}

              <div className="mt-5 border-t border-gray-200 pt-5">

                <div className="flex items-center justify-between">

                  <span className="text-base font-bold text-gray-900">
                    Total Amount
                  </span>

                  <span className="text-2xl font-extrabold text-gray-900">
                    {formatINR(
                      order.totalAmount,
                    )}
                  </span>

                </div>

                {order.paymentMethod ===
                  "cod" && (
                  <div className="mt-4 flex items-center gap-2 rounded-xl bg-green-50 px-4 py-3">

                    <span>💵</span>

                    <p className="text-xs font-semibold text-green-700">
                      Pay{" "}
                      {formatINR(
                        order.totalAmount,
                      )}{" "}
                      when your order arrives.
                    </p>

                  </div>
                )}

              </div>

            </div>

          </div>

          {/* ====================================================
              RIGHT SIDE
          ==================================================== */}

          <div className="space-y-6">

            {/* DELIVERY ADDRESS */}

            <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100">

              <div className="flex items-center gap-3">

                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-orange-100 text-xl">
                  📍
                </div>

                <div>

                  <h2 className="text-lg font-extrabold text-gray-900">
                    Delivery Address
                  </h2>

                  <p className="text-xs text-gray-500">
                    Your order will be delivered here
                  </p>

                </div>

              </div>

              <div className="mt-5 rounded-xl bg-gray-50 p-4">

                <p className="text-sm font-bold text-gray-900">
                  {order.customer.fullName}
                </p>

                <p className="mt-3 text-sm leading-6 text-gray-600">
                  {order.customer.address}
                  <br />
                  {order.customer.city},{" "}
                  {order.customer.state}
                  <br />
                  {order.customer.pincode}
                </p>

                <div className="mt-4 border-t border-gray-200 pt-4">

                  <p className="text-xs text-gray-500">
                    📱 {order.customer.phone}
                  </p>

                  <p className="mt-2 break-all text-xs text-gray-500">
                    ✉️ {order.customer.email}
                  </p>

                </div>

              </div>

            </div>

            {/* DELIVERY INFO */}

            <div className="rounded-2xl bg-gradient-to-br from-orange-50 to-green-50 p-6 ring-1 ring-gray-100">

              <div className="text-3xl">
                🚚
              </div>

              <h3 className="mt-3 text-base font-extrabold text-gray-900">
                Fast & Reliable Delivery
              </h3>

              <p className="mt-2 text-xs leading-5 text-gray-600">
                Your order is being prepared.
                You&apos;ll receive updates when
                the order status changes.
              </p>

              <div className="mt-4 rounded-xl bg-white/80 p-3">

                <p className="text-xs font-bold text-gray-900">
                  Order Status
                </p>

                <p className="mt-1 text-sm font-semibold capitalize text-green-700">
                  {order.orderStatus}
                </p>

              </div>

            </div>

          </div>

        </div>

        {/* ======================================================
            ACTION BUTTONS
        ======================================================= */}

        <div className="mt-8 rounded-2xl bg-white p-6 text-center shadow-sm ring-1 ring-gray-100">

          <h2 className="text-lg font-extrabold text-gray-900">
            What would you like to do next?
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            Manage your order or continue shopping.
          </p>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:justify-center">

            <Link
              href="/orders"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-7 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600 active:scale-[0.98]"
            >
              📦 View My Orders
            </Link>

            <Link
              href="/products"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-7 py-3.5 text-sm font-bold text-gray-900 transition hover:bg-gray-50 active:scale-[0.98]"
            >
              🛍️ Continue Shopping
            </Link>

          </div>

          {/* TRUST BADGES */}

          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] text-gray-400">

            <span>
              🔒 Secure Order
            </span>

            <span>
              ✓ Verified Sellers
            </span>

            <span>
              ↩ Easy Returns
            </span>

          </div>

        </div>

      </div>
    </main>
  );
}