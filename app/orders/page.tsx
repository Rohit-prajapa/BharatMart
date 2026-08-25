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
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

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
          },
        );

        const data = await response.json();

        if (response.status === 401) {
          throw new Error(
            data.message ||
              "Please login to view your orders",
          );
        }

        if (!response.ok || !data.success) {
          throw new Error(
            data.message ||
              "Failed to fetch orders",
          );
        }

        setOrders(
          Array.isArray(data.orders)
            ? data.orders
            : [],
        );
      } catch (error) {
        console.error(
          "Orders Page Error:",
          error,
        );

        setError(
          error instanceof Error
            ? error.message
            : "Failed to load orders",
        );
      } finally {
        setLoading(false);
      }
    };

    void fetchOrders();
  }, []);

  const visibleOrders = orders.filter(
    (order) => {
      const value = search
        .trim()
        .toLowerCase();

      if (!value) {
        return true;
      }

      if (
        order._id
          .toLowerCase()
          .includes(value)
      ) {
        return true;
      }

      return order.items.some((item) =>
        item.title
          .toLowerCase()
          .includes(value),
      );
    },
  );

  const getStatusClass = (
    status: string,
  ) => {
    const value = status.toLowerCase();

    if (value === "delivered") {
      return "border-green-200 bg-green-50 text-green-700";
    }

    if (value === "shipped") {
      return "border-blue-200 bg-blue-50 text-blue-700";
    }

    if (value === "processing") {
      return "border-purple-200 bg-purple-50 text-purple-700";
    }

    if (value === "cancelled") {
      return "border-red-200 bg-red-50 text-red-700";
    }

    return "border-yellow-200 bg-yellow-50 text-yellow-700";
  };

  const getStatusIcon = (
    status: string,
  ) => {
    const value = status.toLowerCase();

    if (value === "delivered") return "✓";
    if (value === "shipped") return "🚚";
    if (value === "processing") return "⏳";
    if (value === "cancelled") return "✕";

    return "•";
  };

  const getPaymentClass = (
    status: string,
  ) => {
    const value = status.toLowerCase();

    if (
      value === "paid" ||
      value === "success" ||
      value === "completed"
    ) {
      return "border-green-200 bg-green-50 text-green-700";
    }

    if (value === "failed") {
      return "border-red-200 bg-red-50 text-red-700";
    }

    return "border-gray-200 bg-gray-50 text-gray-600";
  };

  const formatDate = (
    date: string,
  ) => {
    return new Date(
      date,
    ).toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      },
    );
  };

  const totalSpent = orders
    .filter(
      (order) =>
        order.orderStatus.toLowerCase() !==
        "cancelled",
    )
    .reduce(
      (total, order) =>
        total +
        Number(order.totalAmount || 0),
      0,
    );

  const activeOrders = orders.filter(
    (order) => {
      const status =
        order.orderStatus.toLowerCase();

      return (
        status !== "delivered" &&
        status !== "cancelled"
      );
    },
  ).length;

  const shippedOrders = orders.filter(
    (order) =>
      order.orderStatus.toLowerCase() ===
      "shipped",
  ).length;

  const deliveredOrders =
    orders.filter(
      (order) =>
        order.orderStatus.toLowerCase() ===
        "delivered",
    ).length;

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f5f7fa] px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-7xl">

          <div className="animate-pulse">

            <div className="h-10 w-56 rounded-xl bg-gray-200" />

            <div className="mt-3 h-5 w-80 rounded bg-gray-200" />

            <div className="mt-8 h-28 rounded-2xl bg-white" />

            <div className="mt-6 grid gap-4 sm:grid-cols-4">
              <div className="h-24 rounded-2xl bg-white" />
              <div className="h-24 rounded-2xl bg-white" />
              <div className="h-24 rounded-2xl bg-white" />
              <div className="h-24 rounded-2xl bg-white" />
            </div>

            <div className="mt-6 space-y-5">
              <div className="h-80 rounded-3xl bg-white" />
              <div className="h-80 rounded-3xl bg-white" />
            </div>

          </div>

        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-[#f5f7fa] px-4 py-16">
        <div className="mx-auto max-w-xl">

          <div className="overflow-hidden rounded-3xl border border-gray-200 bg-white text-center shadow-sm">

            <div className="h-2 bg-red-500" />

            <div className="p-10">

              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-50 text-4xl">
                ⚠️
              </div>

              <p className="mt-6 text-xs font-black uppercase tracking-widest text-orange-500">
                NexCart
              </p>

              <h1 className="mt-2 text-2xl font-black text-gray-950">
                Unable to load orders
              </h1>

              <p className="mt-3 text-sm leading-6 text-gray-500">
                {error}
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">

                <Link
                  href="/login"
                  className="rounded-xl bg-gray-950 px-6 py-3 text-sm font-black text-white transition hover:bg-black"
                >
                  Login
                </Link>

                <Link
                  href="/products"
                  className="rounded-xl border border-gray-300 bg-white px-6 py-3 text-sm font-black text-gray-900 transition hover:bg-gray-50"
                >
                  Browse Products
                </Link>

              </div>

            </div>

          </div>

        </div>
      </main>
    );
  }

  if (orders.length === 0) {
    return (
      <main className="min-h-screen bg-[#f5f7fa] px-4 py-16">
        <div className="mx-auto flex min-h-[65vh] max-w-xl items-center justify-center">

          <div className="w-full overflow-hidden rounded-3xl border border-gray-200 bg-white text-center shadow-sm">

            <div className="h-2 bg-orange-500" />

            <div className="p-10 sm:p-12">

              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-orange-50 text-5xl">
                📦
              </div>

              <p className="mt-6 text-xs font-black uppercase tracking-widest text-orange-500">
                NexCart
              </p>

              <h1 className="mt-2 text-3xl font-black text-gray-950">
                No orders yet
              </h1>

              <p className="mt-3 text-sm leading-6 text-gray-500">
                You haven&apos;t placed any
                orders yet. Start shopping and
                your orders will appear here.
              </p>

              <Link
                href="/products"
                className="mt-8 inline-flex rounded-xl bg-orange-500 px-8 py-3.5 text-sm font-black text-white transition hover:bg-orange-600"
              >
                Start Shopping →
              </Link>

            </div>

          </div>

        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f5f7fa] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">

      <div className="mx-auto max-w-7xl">

        {/* HEADER */}

        <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">

          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">

            <div>

              <div className="mb-2 flex items-center gap-2">

                <span className="rounded-full bg-orange-50 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-orange-600">
                  NexCart
                </span>

                <span className="text-xs font-semibold text-gray-400">
                  Your Account
                </span>

              </div>

              <h1 className="text-3xl font-black tracking-tight text-gray-950 sm:text-4xl">
                My Orders
              </h1>

              <p className="mt-2 text-sm text-gray-500">
                Track and manage all your purchases
                in one place.
              </p>

            </div>

            <Link
              href="/products"
              className="inline-flex items-center justify-center rounded-xl bg-orange-500 px-6 py-3 text-sm font-black text-white transition hover:bg-orange-600"
            >
              Continue Shopping →
            </Link>

          </div>

          {/* SEARCH */}

          <div className="relative mt-7">

            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
              🔍
            </span>

            <input
              type="text"
              value={search}
              onChange={(event) =>
                setSearch(
                  event.target.value,
                )
              }
              placeholder="Search by order ID or product name"
              className="w-full rounded-xl border border-gray-300 bg-white py-3.5 pl-11 pr-4 text-sm font-medium text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-orange-500 focus:ring-4 focus:ring-orange-100"
            />

            {search && (
              <button
                type="button"
                onClick={() =>
                  setSearch("")
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-3 py-1.5 text-xs font-black text-gray-500 hover:bg-gray-100"
              >
                Clear
              </button>
            )}

          </div>

        </div>

        {/* SUMMARY */}

        <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wide text-gray-400">
              Total Orders
            </p>

            <p className="mt-2 text-3xl font-black text-gray-950">
              {orders.length}
            </p>
          </div>

          <div className="rounded-2xl border border-orange-200 bg-orange-50 p-5">
            <p className="text-xs font-bold uppercase tracking-wide text-orange-600">
              Active
            </p>

            <p className="mt-2 text-3xl font-black text-orange-700">
              {activeOrders}
            </p>
          </div>

          <div className="rounded-2xl border border-blue-200 bg-blue-50 p-5">
            <p className="text-xs font-bold uppercase tracking-wide text-blue-600">
              Shipped
            </p>

            <p className="mt-2 text-3xl font-black text-blue-700">
              {shippedOrders}
            </p>
          </div>

          <div className="rounded-2xl border border-green-200 bg-green-50 p-5">
            <p className="text-xs font-bold uppercase tracking-wide text-green-600">
              Delivered
            </p>

            <p className="mt-2 text-3xl font-black text-green-700">
              {deliveredOrders}
            </p>
          </div>

        </div>

        {/* SPENDING */}

        <div className="mt-4 flex flex-col justify-between gap-3 rounded-2xl border border-gray-200 bg-white px-5 py-4 shadow-sm sm:flex-row sm:items-center">

          <div className="flex items-center gap-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50">
              💰
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-gray-400">
                Total Spent
              </p>

              <p className="mt-0.5 text-lg font-black text-gray-950">
                ₹
                {totalSpent.toLocaleString(
                  "en-IN",
                )}
              </p>
            </div>

          </div>

          <p className="text-xs text-gray-400">
            Excluding cancelled orders
          </p>

        </div>

        {/* RESULTS */}

        <div className="mt-8 flex items-center justify-between">

          <p className="text-sm text-gray-500">
            Showing{" "}
            <span className="font-black text-gray-950">
              {visibleOrders.length}
            </span>{" "}
            orders
          </p>

          {search && (
            <button
              type="button"
              onClick={() =>
                setSearch("")
              }
              className="text-xs font-black text-orange-600 hover:underline"
            >
              Clear Search
            </button>
          )}

        </div>

        {/* NO MATCH */}

        {visibleOrders.length === 0 ? (
          <div className="mt-5 rounded-3xl border border-gray-200 bg-white p-12 text-center shadow-sm">

            <div className="text-5xl">
              🔍
            </div>

            <h2 className="mt-4 text-xl font-black text-gray-950">
              No matching orders
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Try another order ID or product
              name.
            </p>

            <button
              type="button"
              onClick={() =>
                setSearch("")
              }
              className="mt-6 rounded-xl bg-gray-950 px-6 py-3 text-sm font-black text-white transition hover:bg-black"
            >
              Show All Orders
            </button>

          </div>
        ) : (

          <div className="mt-5 space-y-6">

            {visibleOrders.map(
              (order) => {

                const orderStatus =
                  order.orderStatus.toLowerCase();

                return (
                  <article
                    key={order._id}
                    className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm transition duration-300 hover:shadow-lg"
                  >

                    {/* ORDER HEADER */}

                    <div className="border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white px-5 py-5 sm:px-7">

                      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

                        <div className="grid gap-5 sm:grid-cols-3">

                          <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                              Order Placed
                            </p>

                            <p className="mt-1 text-sm font-black text-gray-950">
                              {formatDate(
                                order.createdAt,
                              )}
                            </p>
                          </div>

                          <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                              Total
                            </p>

                            <p className="mt-1 text-sm font-black text-gray-950">
                              ₹
                              {Number(
                                order.totalAmount,
                              ).toLocaleString(
                                "en-IN",
                              )}
                            </p>
                          </div>

                          <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                              Order ID
                            </p>

                            <p
                              title={order._id}
                              className="mt-1 max-w-[220px] truncate font-mono text-xs font-bold text-gray-600"
                            >
                              {order._id}
                            </p>
                          </div>

                        </div>

                        <Link
                          href={`/order-success/${order._id}`}
                          className="text-sm font-black text-orange-600 hover:text-orange-700 hover:underline"
                        >
                          View Details →
                        </Link>

                      </div>

                    </div>

                    {/* STATUS */}

                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-4 sm:px-7">

                      <div className="flex flex-wrap items-center gap-2">

                        <span
                          className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-black ${getStatusClass(
                            order.orderStatus,
                          )}`}
                        >
                          <span>
                            {getStatusIcon(
                              order.orderStatus,
                            )}
                          </span>

                          <span className="capitalize">
                            {order.orderStatus}
                          </span>
                        </span>

                        {orderStatus ===
                          "delivered" && (
                          <span className="text-xs font-bold text-green-600">
                            Delivered successfully
                          </span>
                        )}

                        {orderStatus ===
                          "shipped" && (
                          <span className="text-xs font-bold text-blue-600">
                            On the way
                          </span>
                        )}

                        {orderStatus ===
                          "processing" && (
                          <span className="text-xs font-bold text-purple-600">
                            Preparing your order
                          </span>
                        )}

                      </div>

                      <span
                        className={`rounded-full border px-3 py-1.5 text-[10px] font-black capitalize ${getPaymentClass(
                          order.paymentStatus,
                        )}`}
                      >
                        Payment:{" "}
                        {order.paymentStatus}
                      </span>

                    </div>

                    {/* ITEMS */}

                    <div className="px-5 sm:px-7">

                      {order.items.map(
                        (
                          item,
                          index,
                        ) => (
                          <div
                            key={`${item.productId}-${index}`}
                            className="flex flex-col gap-4 border-b border-gray-100 py-6 sm:flex-row sm:items-center"
                          >

                            {/* IMAGE */}

                            <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-gray-200 bg-gray-50">

                              {item.image ? (
                                <img
                                  src={
                                    item.image
                                  }
                                  alt={
                                    item.title
                                  }
                                  className="h-full w-full object-contain p-2"
                                />
                              ) : (
                                <span className="text-4xl">
                                  📦
                                </span>
                              )}

                            </div>

                            {/* PRODUCT */}

                            <div className="min-w-0 flex-1">

                              <h2 className="line-clamp-2 text-base font-black text-gray-950 sm:text-lg">
                                {item.title}
                              </h2>

                              <div className="mt-3 flex flex-wrap gap-2">

                                <span className="rounded-lg bg-gray-100 px-3 py-1.5 text-[10px] font-black text-gray-600">
                                  Qty:{" "}
                                  {
                                    item.quantity
                                  }
                                </span>

                                <span className="rounded-lg bg-orange-50 px-3 py-1.5 text-[10px] font-black text-orange-600">
                                  ₹
                                  {Number(
                                    item.price,
                                  ).toLocaleString(
                                    "en-IN",
                                  )}{" "}
                                  each
                                </span>

                              </div>

                            </div>

                            {/* ITEM TOTAL */}

                            <div className="sm:text-right">

                              <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                                Item Total
                              </p>

                              <p className="mt-1 text-xl font-black text-gray-950">
                                ₹
                                {(
                                  Number(
                                    item.price,
                                  ) *
                                  item.quantity
                                ).toLocaleString(
                                  "en-IN",
                                )}
                              </p>

                            </div>

                          </div>
                        ),
                      )}

                    </div>

                    {/* FOOTER */}

                    <div className="bg-gray-50 px-5 py-5 sm:px-7">

                      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

                        <div className="flex flex-col gap-4 sm:flex-row sm:gap-8">

                          <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                              Payment Method
                            </p>

                            <p className="mt-1 text-sm font-black text-gray-950">
                              {order.paymentMethod ===
                              "cod"
                                ? "Cash on Delivery"
                                : order.paymentMethod}
                            </p>
                          </div>

                          <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                              Order Total
                            </p>

                            <p className="mt-1 text-lg font-black text-gray-950">
                              ₹
                              {Number(
                                order.totalAmount,
                              ).toLocaleString(
                                "en-IN",
                              )}
                            </p>
                          </div>

                        </div>

                        <div className="flex flex-col gap-2 sm:flex-row">

                          <Link
                            href="/products"
                            className="rounded-xl border border-gray-300 bg-white px-5 py-3 text-center text-sm font-black text-gray-900 transition hover:bg-gray-100"
                          >
                            Buy Again
                          </Link>

                          <Link
                            href={`/order-success/${order._id}`}
                            className="rounded-xl bg-orange-500 px-5 py-3 text-center text-sm font-black text-white transition hover:bg-orange-600"
                          >
                            View Order →
                          </Link>

                        </div>

                      </div>

                    </div>

                  </article>
                );
              },
            )}

          </div>
        )}

      </div>
    </main>
  );
}