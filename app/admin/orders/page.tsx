"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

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

type SortOption =
  | "newest"
  | "oldest"
  | "high"
  | "low";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [updatingId, setUpdatingId] =
    useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] =
    useState("all");
  const [paymentStatusFilter, setPaymentStatusFilter] =
    useState("all");
  const [sortBy, setSortBy] =
    useState<SortOption>("newest");

  // ============================================================
  // LOAD ORDERS
  // ============================================================

  useEffect(() => {
    let cancelled = false;

    async function loadOrders() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "/api/admin/orders",
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
          },
        );

        const contentType =
          response.headers.get("content-type");

        if (
          !contentType?.includes("application/json")
        ) {
          throw new Error(
            "Invalid server response.",
          );
        }

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message ||
              "Failed to fetch admin orders",
          );
        }

        if (!cancelled) {
          setOrders(
            Array.isArray(data.orders)
              ? data.orders
              : [],
          );
          setError("");
        }
      } catch (error) {
        console.error(
          "Admin Orders Page Error:",
          error,
        );

        if (!cancelled) {
          setError(
            error instanceof Error
              ? error.message
              : "Failed to load orders",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadOrders();

    return () => {
      cancelled = true;
    };
  }, []);

  // ============================================================
  // REFRESH
  // ============================================================

  const refreshOrders = async () => {
    try {
      setLoading(true);
      setError("");
      setMessage("");

      const response = await fetch(
        "/api/admin/orders",
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        },
      );

      const contentType =
        response.headers.get("content-type");

      if (
        !contentType?.includes("application/json")
      ) {
        throw new Error(
          "Invalid server response.",
        );
      }

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
            "Failed to fetch admin orders",
        );
      }

      setOrders(
        Array.isArray(data.orders)
          ? data.orders
          : [],
      );

      setMessage(
        "Orders refreshed successfully.",
      );

      window.setTimeout(() => {
        setMessage("");
      }, 3000);
    } catch (error) {
      console.error(
        "Refresh Orders Error:",
        error,
      );

      setError(
        error instanceof Error
          ? error.message
          : "Failed to refresh orders",
      );
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // UPDATE ORDER
  // ============================================================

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

      const response = await fetch(
        `/api/admin/orders/${orderId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify(updateData),
        },
      );

      const contentType =
        response.headers.get("content-type");

      if (
        !contentType?.includes("application/json")
      ) {
        throw new Error(
          "Invalid server response.",
        );
      }

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
            "Failed to update order",
        );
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

      setMessage(
        "Order updated successfully.",
      );

      window.setTimeout(() => {
        setMessage("");
      }, 3000);
    } catch (error) {
      console.error(
        "Update Order Error:",
        error,
      );

      setError(
        error instanceof Error
          ? error.message
          : "Failed to update order",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // ============================================================
  // STATUS HELPERS
  // ============================================================

  const getOrderStatusStyle = (
    status: string,
  ) => {
    switch (status?.toLowerCase()) {
      case "placed":
        return "bg-amber-50 text-amber-700 border-amber-200";

      case "confirmed":
        return "bg-blue-50 text-blue-700 border-blue-200";

      case "shipped":
        return "bg-purple-50 text-purple-700 border-purple-200";

      case "delivered":
        return "bg-green-50 text-green-700 border-green-200";

      case "cancelled":
        return "bg-red-50 text-red-700 border-red-200";

      default:
        return "bg-gray-50 text-gray-700 border-gray-200";
    }
  };

  const getPaymentStatusStyle = (
    status: string,
  ) => {
    switch (status?.toLowerCase()) {
      case "paid":
        return "bg-green-50 text-green-700 border-green-200";

      case "pending":
        return "bg-amber-50 text-amber-700 border-amber-200";

      case "failed":
        return "bg-red-50 text-red-700 border-red-200";

      case "refunded":
        return "bg-purple-50 text-purple-700 border-purple-200";

      default:
        return "bg-gray-50 text-gray-700 border-gray-200";
    }
  };

  const formatStatus = (
    status: string,
  ) => {
    if (!status) {
      return "Unknown";
    }

    return status
      .split("-")
      .join(" ")
      .replace(/\b\w/g, (letter) =>
        letter.toUpperCase(),
      );
  };

  const formatDate = (
    date: string,
  ) => {
    try {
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
    } catch {
      return "-";
    }
  };

  const formatTime = (
    date: string,
  ) => {
    try {
      return new Date(
        date,
      ).toLocaleTimeString(
        "en-IN",
        {
          hour: "2-digit",
          minute: "2-digit",
        },
      );
    } catch {
      return "-";
    }
  };

  // ============================================================
  // STATISTICS
  // ============================================================

  const totalOrders =
    orders.length;

  const placedOrders =
    orders.filter(
      (order) =>
        order.orderStatus === "placed",
    ).length;

  const confirmedOrders =
    orders.filter(
      (order) =>
        order.orderStatus === "confirmed",
    ).length;

  const shippedOrders =
    orders.filter(
      (order) =>
        order.orderStatus === "shipped",
    ).length;

  const deliveredOrders =
    orders.filter(
      (order) =>
        order.orderStatus === "delivered",
    ).length;

  const cancelledOrders =
    orders.filter(
      (order) =>
        order.orderStatus === "cancelled",
    ).length;

  // ============================================================
  // FILTER + SEARCH + SORT
  // ============================================================

  const filteredOrders =
    useMemo(() => {
      const searchValue =
        search.trim().toLowerCase();

      const result =
        orders.filter((order) => {
          const customer =
            order.customer;

          const matchesSearch =
            !searchValue ||
            order._id
              .toLowerCase()
              .includes(searchValue) ||
            customer?.fullName
              ?.toLowerCase()
              .includes(searchValue) ||
            customer?.email
              ?.toLowerCase()
              .includes(searchValue) ||
            customer?.phone
              ?.toLowerCase()
              .includes(searchValue);

          const matchesOrderStatus =
            orderStatusFilter ===
              "all" ||
            order.orderStatus?.toLowerCase() ===
              orderStatusFilter;

          const matchesPaymentStatus =
            paymentStatusFilter ===
              "all" ||
            order.paymentStatus?.toLowerCase() ===
              paymentStatusFilter;

          return (
            matchesSearch &&
            matchesOrderStatus &&
            matchesPaymentStatus
          );
        });

      return [...result].sort(
        (a, b) => {
          if (sortBy === "newest") {
            return (
              new Date(
                b.createdAt,
              ).getTime() -
              new Date(
                a.createdAt,
              ).getTime()
            );
          }

          if (sortBy === "oldest") {
            return (
              new Date(
                a.createdAt,
              ).getTime() -
              new Date(
                b.createdAt,
              ).getTime()
            );
          }

          if (sortBy === "high") {
            return (
              Number(
                b.totalAmount,
              ) -
              Number(
                a.totalAmount,
              )
            );
          }

          return (
            Number(
              a.totalAmount,
            ) -
            Number(
              b.totalAmount,
            )
          );
        },
      );
    }, [
      orders,
      search,
      orderStatusFilter,
      paymentStatusFilter,
      sortBy,
    ]);

  const hasFilters =
    search.trim() !== "" ||
    orderStatusFilter !== "all" ||
    paymentStatusFilter !== "all" ||
    sortBy !== "newest";

  const clearFilters = () => {
    setSearch("");
    setOrderStatusFilter("all");
    setPaymentStatusFilter("all");
    setSortBy("newest");
  };

  // ============================================================
  // LOADING
  // ============================================================

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f3f4f6] px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="rounded-3xl border border-gray-200 bg-white p-12 text-center shadow-sm">

            <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-gray-200 border-t-orange-500" />

            <h2 className="mt-6 text-xl font-black text-gray-950">
              Loading NexCart Orders
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Please wait while we load your orders.
            </p>

          </div>
        </div>
      </main>
    );
  }

  // ============================================================
  // ERROR
  // ============================================================

  if (
    error &&
    orders.length === 0
  ) {
    return (
      <main className="min-h-screen bg-[#f3f4f6] px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto flex min-h-[70vh] max-w-xl items-center justify-center">

          <div className="w-full rounded-3xl border border-gray-200 bg-white p-10 text-center shadow-sm">

            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-50 text-4xl">
              ⚠️
            </div>

            <h1 className="mt-6 text-2xl font-black text-gray-950">
              Unable to Open Orders
            </h1>

            <p className="mt-3 text-sm leading-6 text-gray-600">
              {error}
            </p>

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">

              <button
                type="button"
                onClick={refreshOrders}
                className="rounded-xl bg-orange-500 px-6 py-3 font-black text-white transition hover:bg-orange-600"
              >
                Try Again
              </button>

              <Link
                href="/"
                className="rounded-xl border border-gray-300 bg-white px-6 py-3 font-black text-gray-900 transition hover:bg-gray-50"
              >
                Go Home
              </Link>

            </div>

          </div>

        </div>
      </main>
    );
  }

  // ============================================================
  // MAIN
  // ============================================================

  return (
    <main className="min-h-screen bg-[#f3f4f6] text-gray-950">

      <div className="mx-auto max-w-[1500px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">

        {/* ======================================================
            HEADER
        ======================================================= */}

        <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#131921] via-gray-900 to-orange-950 text-white shadow-xl">

          <div className="relative p-6 sm:p-8 lg:p-10">

            <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-orange-500/10" />

            <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">

              <div>

                <div className="flex items-center gap-3">

                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500 text-xl">
                    🛒
                  </div>

                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.18em] text-orange-300">
                      NexCart Admin
                    </p>

                    <p className="mt-0.5 text-sm font-medium text-gray-300">
                      E-commerce control center
                    </p>
                  </div>

                </div>

                <h1 className="mt-7 text-3xl font-black tracking-tight sm:text-4xl">
                  Order Management
                </h1>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-300 sm:text-base">
                  View customer orders, monitor
                  payments, and manage order
                  fulfillment from one place.
                </p>

              </div>

              <button
                type="button"
                onClick={refreshOrders}
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-3.5 text-sm font-black text-white shadow-lg transition hover:bg-orange-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span className="text-lg">
                  ↻
                </span>
                Refresh Orders
              </button>

            </div>

          </div>

        </section>

        {/* ======================================================
            MESSAGES
        ======================================================= */}

        {message && (
          <div className="mt-5 flex items-center gap-3 rounded-2xl border border-green-200 bg-green-50 px-5 py-4 text-sm font-bold text-green-800">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-green-600 text-white">
              ✓
            </span>
            {message}
          </div>
        )}

        {error &&
          orders.length > 0 && (
            <div className="mt-5 flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-bold text-red-800">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-red-600 text-white">
                !
              </span>
              {error}
            </div>
          )}

        {/* ======================================================
            STATISTICS
        ======================================================= */}

        <section className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-bold text-gray-600">
              Total Orders
            </p>

            <p className="mt-3 text-3xl font-black">
              {totalOrders}
            </p>

            <p className="mt-3 text-xs text-gray-500">
              All customer orders
            </p>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-bold text-gray-600">
              Placed
            </p>

            <p className="mt-3 text-3xl font-black text-amber-700">
              {placedOrders}
            </p>

            <p className="mt-3 text-xs text-gray-500">
              Awaiting confirmation
            </p>
          </div>

          <div className="rounded-2xl border border-blue-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-bold text-gray-600">
              Confirmed
            </p>

            <p className="mt-3 text-3xl font-black text-blue-700">
              {confirmedOrders}
            </p>

            <p className="mt-3 text-xs text-gray-500">
              Orders confirmed
            </p>
          </div>

          <div className="rounded-2xl border border-purple-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-bold text-gray-600">
              Shipped
            </p>

            <p className="mt-3 text-3xl font-black text-purple-700">
              {shippedOrders}
            </p>

            <p className="mt-3 text-xs text-gray-500">
              In delivery process
            </p>
          </div>

          <div className="rounded-2xl border border-green-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-bold text-gray-600">
              Delivered
            </p>

            <p className="mt-3 text-3xl font-black text-green-700">
              {deliveredOrders}
            </p>

            <p className="mt-3 text-xs text-gray-500">
              Successfully delivered
            </p>
          </div>

        </section>

        {/* ======================================================
            CANCELLED
        ======================================================= */}

        {cancelledOrders > 0 && (
          <div className="mt-5 flex items-center justify-between rounded-2xl border border-red-200 bg-red-50 px-5 py-4">

            <div className="flex items-center gap-3">

              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-red-100">
                ❌
              </span>

              <div>
                <p className="font-black text-red-900">
                  Cancelled Orders
                </p>

                <p className="text-sm text-red-700">
                  Orders that have been cancelled
                </p>
              </div>

            </div>

            <span className="text-2xl font-black text-red-700">
              {cancelledOrders}
            </span>

          </div>
        )}

        {/* ======================================================
            SEARCH + FILTERS
        ======================================================= */}

        {orders.length > 0 && (
          <section className="mt-7 rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">

            <div className="flex flex-col gap-5">

              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">

                <div>
                  <h2 className="text-xl font-black text-gray-950">
                    Find Orders
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Search and filter your store orders.
                  </p>
                </div>

                <span className="w-fit rounded-full bg-orange-50 px-3 py-1.5 text-xs font-black text-orange-600">
                  {filteredOrders.length}{" "}
                  of {orders.length} orders
                </span>

              </div>

              <div className="grid gap-4 lg:grid-cols-[1fr_200px_200px_180px]">

                {/* SEARCH */}

                <div>
                  <label
                    htmlFor="order-search"
                    className="mb-2 block text-xs font-black uppercase tracking-wider text-gray-500"
                  >
                    Search
                  </label>

                  <div className="flex overflow-hidden rounded-xl border border-gray-300 bg-white focus-within:border-orange-500 focus-within:ring-4 focus-within:ring-orange-100">

                    <span className="flex items-center pl-4 text-gray-400">
                      🔍
                    </span>

                    <input
                      id="order-search"
                      type="search"
                      value={search}
                      onChange={(event) =>
                        setSearch(
                          event.target.value,
                        )
                      }
                      placeholder="Order ID, customer, email..."
                      className="min-w-0 flex-1 bg-white px-3 py-3 text-sm font-medium text-gray-950 outline-none placeholder:text-gray-400"
                    />

                    {search && (
                      <button
                        type="button"
                        onClick={() =>
                          setSearch("")
                        }
                        className="px-4 text-gray-400 hover:text-gray-900"
                      >
                        ✕
                      </button>
                    )}

                  </div>
                </div>

                {/* ORDER STATUS */}

                <div>
                  <label
                    htmlFor="order-status-filter"
                    className="mb-2 block text-xs font-black uppercase tracking-wider text-gray-500"
                  >
                    Order Status
                  </label>

                  <select
                    id="order-status-filter"
                    value={orderStatusFilter}
                    onChange={(event) =>
                      setOrderStatusFilter(
                        event.target.value,
                      )
                    }
                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm font-bold text-gray-950 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-100"
                  >
                    <option value="all">
                      All Orders
                    </option>

                    <option value="placed">
                      Placed
                    </option>

                    <option value="confirmed">
                      Confirmed
                    </option>

                    <option value="shipped">
                      Shipped
                    </option>

                    <option value="delivered">
                      Delivered
                    </option>

                    <option value="cancelled">
                      Cancelled
                    </option>
                  </select>
                </div>

                {/* PAYMENT */}

                <div>
                  <label
                    htmlFor="payment-status-filter"
                    className="mb-2 block text-xs font-black uppercase tracking-wider text-gray-500"
                  >
                    Payment
                  </label>

                  <select
                    id="payment-status-filter"
                    value={paymentStatusFilter}
                    onChange={(event) =>
                      setPaymentStatusFilter(
                        event.target.value,
                      )
                    }
                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm font-bold text-gray-950 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-100"
                  >
                    <option value="all">
                      All Payments
                    </option>

                    <option value="pending">
                      Pending
                    </option>

                    <option value="paid">
                      Paid
                    </option>

                    <option value="failed">
                      Failed
                    </option>

                    <option value="refunded">
                      Refunded
                    </option>
                  </select>
                </div>

                {/* SORT */}

                <div>
                  <label
                    htmlFor="order-sort"
                    className="mb-2 block text-xs font-black uppercase tracking-wider text-gray-500"
                  >
                    Sort By
                  </label>

                  <select
                    id="order-sort"
                    value={sortBy}
                    onChange={(event) =>
                      setSortBy(
                        event.target.value as SortOption,
                      )
                    }
                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm font-bold text-gray-950 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-100"
                  >
                    <option value="newest">
                      Newest First
                    </option>

                    <option value="oldest">
                      Oldest First
                    </option>

                    <option value="high">
                      Highest Amount
                    </option>

                    <option value="low">
                      Lowest Amount
                    </option>
                  </select>
                </div>

              </div>

              {hasFilters && (
                <div className="flex items-center justify-between border-t border-gray-100 pt-4">

                  <p className="text-xs font-medium text-gray-500">
                    Filters are active.
                  </p>

                  <button
                    type="button"
                    onClick={clearFilters}
                    className="rounded-lg px-3 py-2 text-xs font-black text-orange-600 transition hover:bg-orange-50"
                  >
                    Clear Filters
                  </button>

                </div>
              )}

            </div>

          </section>
        )}

        {/* ======================================================
            ORDERS
        ======================================================= */}

        {orders.length === 0 ? (
          <section className="mt-7 rounded-3xl border border-gray-200 bg-white p-12 text-center shadow-sm">

            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gray-100 text-5xl">
              📦
            </div>

            <h2 className="mt-6 text-2xl font-black text-gray-950">
              No orders found
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-600">
              Customer orders will appear here
              when customers place orders through
              your store.
            </p>

          </section>
        ) : filteredOrders.length === 0 ? (
          <section className="mt-7 rounded-3xl border border-gray-200 bg-white p-12 text-center shadow-sm">

            <div className="text-5xl">
              🔎
            </div>

            <h2 className="mt-5 text-2xl font-black text-gray-950">
              No matching orders
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Try changing your search or filters.
            </p>

            <button
              type="button"
              onClick={clearFilters}
              className="mt-6 rounded-xl bg-orange-500 px-6 py-3 text-sm font-black text-white transition hover:bg-orange-600"
            >
              Clear Filters
            </button>

          </section>
        ) : (
          <section className="mt-7 space-y-6">

            {filteredOrders.map(
              (order) => {
                const isUpdating =
                  updatingId ===
                  order._id;

                return (
                  <article
                    key={order._id}
                    className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm transition hover:shadow-md"
                  >

                    {/* ORDER HEADER */}

                    <div className="border-b border-gray-200 bg-[#fafafa] px-5 py-5 sm:px-7">

                      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

                        <div className="min-w-0">

                          <div className="flex flex-wrap items-center gap-3">

                            <span className="rounded-lg bg-gray-900 px-3 py-1.5 text-xs font-black uppercase tracking-wide text-white">
                              Order
                            </span>

                            <span className="text-xs font-medium text-gray-500">
                              {formatDate(
                                order.createdAt,
                              )}{" "}
                              •{" "}
                              {formatTime(
                                order.createdAt,
                              )}
                            </span>

                          </div>

                          <p className="mt-3 break-all font-mono text-sm font-bold text-gray-950">
                            {order._id}
                          </p>

                        </div>

                        <div className="flex flex-wrap gap-2">

                          <span
                            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold ${getOrderStatusStyle(
                              order.orderStatus,
                            )}`}
                          >
                            <span className="h-2 w-2 rounded-full bg-current" />
                            {formatStatus(
                              order.orderStatus,
                            )}
                          </span>

                          <span
                            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold ${getPaymentStatusStyle(
                              order.paymentStatus,
                            )}`}
                          >
                            💳{" "}
                            {formatStatus(
                              order.paymentStatus,
                            )}
                          </span>

                        </div>

                      </div>

                    </div>

                    {/* ORDER BODY */}

                    <div className="p-5 sm:p-7">

                      {/* INFO */}

                      <div className="grid gap-6 lg:grid-cols-3">

                        {/* CUSTOMER */}

                        <div className="rounded-2xl border border-gray-200 bg-white p-5">

                          <div className="flex items-center gap-3">

                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-lg">
                              👤
                            </div>

                            <div>
                              <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                                Customer
                              </p>

                              <h2 className="mt-0.5 text-base font-black text-gray-950">
                                Customer Details
                              </h2>
                            </div>

                          </div>

                          <div className="mt-5 space-y-3">

                            <p className="text-base font-bold text-gray-950">
                              {order.customer
                                ?.fullName ||
                                "Customer"}
                            </p>

                            <div className="flex gap-3">
                              <span className="text-gray-400">
                                ✉
                              </span>

                              <p className="break-all text-sm text-gray-700">
                                {order.customer
                                  ?.email ||
                                  "-"}
                              </p>
                            </div>

                            <div className="flex gap-3">
                              <span className="text-gray-400">
                                ☎
                              </span>

                              <p className="text-sm text-gray-700">
                                {order.customer
                                  ?.phone ||
                                  "-"}
                              </p>
                            </div>

                          </div>

                        </div>

                        {/* ADDRESS */}

                        <div className="rounded-2xl border border-gray-200 bg-white p-5">

                          <div className="flex items-center gap-3">

                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-lg">
                              📍
                            </div>

                            <div>
                              <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                                Delivery
                              </p>

                              <h2 className="mt-0.5 text-base font-black text-gray-950">
                                Delivery Address
                              </h2>
                            </div>

                          </div>

                          <div className="mt-5 text-sm leading-6 text-gray-700">

                            <p className="font-semibold text-gray-950">
                              {order.customer
                                ?.address ||
                                "-"}
                            </p>

                            <p className="mt-1">
                              {order.customer
                                ?.city ||
                                ""}

                              {order.customer
                                ?.city &&
                                order.customer
                                  ?.state
                                ? ", "
                                : ""}

                              {order.customer
                                ?.state ||
                                ""}
                            </p>

                            <p className="font-semibold text-gray-900">
                              {order.customer
                                ?.pincode ||
                                ""}
                            </p>

                          </div>

                        </div>

                        {/* SUMMARY */}

                        <div className="rounded-2xl border border-gray-200 bg-white p-5">

                          <div className="flex items-center gap-3">

                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-lg">
                              🧾
                            </div>

                            <div>
                              <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                                Summary
                              </p>

                              <h2 className="mt-0.5 text-base font-black text-gray-950">
                                Order Information
                              </h2>
                            </div>

                          </div>

                          <div className="mt-5 space-y-3 text-sm">

                            <div className="flex items-center justify-between gap-4">
                              <span className="text-gray-500">
                                Date
                              </span>

                              <span className="font-semibold text-gray-900">
                                {formatDate(
                                  order.createdAt,
                                )}
                              </span>
                            </div>

                            <div className="flex items-center justify-between gap-4">
                              <span className="text-gray-500">
                                Payment
                              </span>

                              <span className="font-semibold capitalize text-gray-900">
                                {order.paymentMethod ||
                                  "-"}
                              </span>
                            </div>

                            <div className="mt-4 border-t border-gray-100 pt-4">

                              <div className="flex items-center justify-between gap-4">

                                <span className="font-bold text-gray-700">
                                  Total Amount
                                </span>

                                <span className="text-xl font-black text-gray-950">
                                  ₹
                                  {Number(
                                    order.totalAmount,
                                  ).toLocaleString(
                                    "en-IN",
                                  )}
                                </span>

                              </div>

                            </div>

                          </div>

                        </div>

                      </div>

                      {/* PRODUCTS */}

                      <div className="mt-7 border-t border-gray-200 pt-7">

                        <div className="flex items-center justify-between">

                          <div>
                            <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                              Order Items
                            </p>

                            <h2 className="mt-1 text-xl font-black text-gray-950">
                              Products
                            </h2>
                          </div>

                          <span className="rounded-full bg-gray-100 px-3 py-1.5 text-xs font-bold text-gray-700">
                            {order.items
                              ?.length ||
                              0}{" "}
                            {order.items
                              ?.length ===
                            1
                              ? "Item"
                              : "Items"}
                          </span>

                        </div>

                        <div className="mt-5 space-y-3">

                          {order.items?.map(
                            (
                              item,
                              index,
                            ) => (
                              <div
                                key={`${item.productId}-${index}`}
                                className="flex flex-col gap-4 rounded-2xl border border-gray-200 bg-gray-50/60 p-4 transition hover:bg-gray-50 sm:flex-row sm:items-center sm:justify-between"
                              >

                                <div className="flex min-w-0 items-center gap-4">

                                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-white">

                                    {item.image ? (
                                      <img
                                        src={
                                          item.image
                                        }
                                        alt={
                                          item.title
                                        }
                                        className="h-full w-full object-contain"
                                      />
                                    ) : (
                                      <span className="text-2xl">
                                        📦
                                      </span>
                                    )}

                                  </div>

                                  <div className="min-w-0">

                                    <p className="truncate text-base font-bold text-gray-950">
                                      {item.title}
                                    </p>

                                    <div className="mt-1 flex flex-wrap items-center gap-2 text-sm">

                                      <span className="font-semibold text-gray-700">
                                        ₹
                                        {Number(
                                          item.price,
                                        ).toLocaleString(
                                          "en-IN",
                                        )}
                                      </span>

                                      <span className="text-gray-400">
                                        ×
                                      </span>

                                      <span className="font-medium text-gray-600">
                                        {
                                          item.quantity
                                        }
                                      </span>

                                    </div>

                                  </div>

                                </div>

                                <div className="shrink-0 border-t border-gray-200 pt-3 sm:border-0 sm:pt-0 sm:text-right">

                                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                                    Item Total
                                  </p>

                                  <p className="mt-1 text-lg font-black text-gray-950">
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

                      </div>

                      {/* ADMIN CONTROLS */}

                      <div className="mt-7 rounded-2xl border border-gray-200 bg-[#fafafa] p-5 sm:p-6">

                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">

                          <div>
                            <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                              Administration
                            </p>

                            <h2 className="mt-1 text-lg font-black text-gray-950">
                              Manage Order
                            </h2>
                          </div>

                          {isUpdating && (
                            <span className="inline-flex items-center gap-2 text-sm font-semibold text-orange-600">

                              <span className="h-4 w-4 animate-spin rounded-full border-2 border-orange-200 border-t-orange-600" />

                              Updating...

                            </span>
                          )}

                        </div>

                        <div className="mt-5 grid gap-5 md:grid-cols-2">

                          {/* ORDER STATUS */}

                          <div>

                            <label
                              htmlFor={`order-status-${order._id}`}
                              className="mb-2 block text-sm font-bold text-gray-900"
                            >
                              Order Status
                            </label>

                            <select
                              id={`order-status-${order._id}`}
                              value={
                                order.orderStatus
                              }
                              disabled={
                                isUpdating
                              }
                              onChange={(
                                event,
                              ) =>
                                updateOrder(
                                  order._id,
                                  {
                                    orderStatus:
                                      event
                                        .target
                                        .value,
                                  },
                                )
                              }
                              className="w-full cursor-pointer rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm font-semibold text-gray-900 outline-none transition hover:border-orange-400 focus:border-orange-500 focus:ring-4 focus:ring-orange-100 disabled:cursor-not-allowed disabled:bg-gray-100"
                            >

                              <option value="placed">
                                Placed
                              </option>

                              <option value="confirmed">
                                Confirmed
                              </option>

                              <option value="shipped">
                                Shipped
                              </option>

                              <option value="delivered">
                                Delivered
                              </option>

                              <option value="cancelled">
                                Cancelled
                              </option>

                            </select>

                          </div>

                          {/* PAYMENT STATUS */}

                          <div>

                            <label
                              htmlFor={`payment-status-${order._id}`}
                              className="mb-2 block text-sm font-bold text-gray-900"
                            >
                              Payment Status
                            </label>

                            <select
                              id={`payment-status-${order._id}`}
                              value={
                                order.paymentStatus
                              }
                              disabled={
                                isUpdating
                              }
                              onChange={(
                                event,
                              ) =>
                                updateOrder(
                                  order._id,
                                  {
                                    paymentStatus:
                                      event
                                        .target
                                        .value,
                                  },
                                )
                              }
                              className="w-full cursor-pointer rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm font-semibold text-gray-900 outline-none transition hover:border-orange-400 focus:border-orange-500 focus:ring-4 focus:ring-orange-100 disabled:cursor-not-allowed disabled:bg-gray-100"
                            >

                              <option value="pending">
                                Pending
                              </option>

                              <option value="paid">
                                Paid
                              </option>

                              <option value="failed">
                                Failed
                              </option>

                              <option value="refunded">
                                Refunded
                              </option>

                            </select>

                          </div>

                        </div>

                        <div className="mt-5 flex flex-wrap gap-2">

                          <span className="rounded-lg bg-white px-3 py-2 text-xs font-semibold text-gray-600 ring-1 ring-gray-200">
                            Order ID:{" "}
                            <span className="font-mono text-gray-900">
                              {order._id.slice(
                                -8,
                              )}
                            </span>
                          </span>

                          <span className="rounded-lg bg-white px-3 py-2 text-xs font-semibold text-gray-600 ring-1 ring-gray-200">
                            Items:{" "}
                            <span className="text-gray-900">
                              {order.items
                                ?.length ||
                                0}
                            </span>
                          </span>

                          <span className="rounded-lg bg-white px-3 py-2 text-xs font-semibold text-gray-600 ring-1 ring-gray-200">
                            Payment:{" "}
                            <span className="capitalize text-gray-900">
                              {order.paymentMethod ||
                                "-"}
                            </span>
                          </span>

                        </div>

                      </div>

                    </div>

                  </article>
                );
              },
            )}

          </section>
        )}

      </div>
    </main>
  );
}