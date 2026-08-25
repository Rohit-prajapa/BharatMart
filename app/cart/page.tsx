"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { useCart } from "@/context/CartContext";

interface Coupon {
  code: string;
  description: string;
  type: "percent" | "flat" | "freeship";
  value: number;
  minOrderValue: number;
  maxDiscount?: number;
}

const FREE_SHIPPING_THRESHOLD = 499;
const STANDARD_SHIPPING_FEE = 49;
const TAX_RATE = 0.05;

const AVAILABLE_COUPONS: Coupon[] = [
  {
    code: "WELCOME10",
    description: "10% off on your order",
    type: "percent",
    value: 10,
    minOrderValue: 500,
    maxDiscount: 500,
  },
  {
    code: "FLAT50",
    description: "Flat ₹50 off",
    type: "flat",
    value: 50,
    minOrderValue: 999,
  },
  {
    code: "FREESHIP",
    description: "Free delivery on this order",
    type: "freeship",
    value: 0,
    minOrderValue: 0,
  },
];

function formatINR(amount: number) {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

function getEstimatedDelivery() {
  const start = new Date();
  const end = new Date();

  start.setDate(start.getDate() + 3);
  end.setDate(end.getDate() + 6);

  const options: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "short",
  };

  return `${start.toLocaleDateString(
    "en-IN",
    options,
  )} - ${end.toLocaleDateString(
    "en-IN",
    options,
  )}`;
}

export default function CartPage() {
  const {
    cartItems,
    cartCount,
    cartTotal,
    removeFromCart,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
  } = useCart();

  const [couponInput, setCouponInput] =
    useState("");

  const [appliedCoupon, setAppliedCoupon] =
    useState<Coupon | null>(null);

  const [couponMessage, setCouponMessage] =
    useState<{
      type: "success" | "error";
      text: string;
    } | null>(null);

  const estimatedDelivery = useMemo(
    () => getEstimatedDelivery(),
    [],
  );

  // ============================================================
  // PRICE CALCULATIONS
  // ============================================================

  const subtotal = cartTotal;

  const discount = useMemo(() => {
    if (!appliedCoupon) {
      return 0;
    }

    if (appliedCoupon.type === "percent") {
      const raw =
        (subtotal * appliedCoupon.value) /
        100;

      if (appliedCoupon.maxDiscount) {
        return Math.min(
          raw,
          appliedCoupon.maxDiscount,
        );
      }

      return raw;
    }

    if (appliedCoupon.type === "flat") {
      return Math.min(
        appliedCoupon.value,
        subtotal,
      );
    }

    return 0;
  }, [appliedCoupon, subtotal]);

  const isFreeShipping =
    subtotal - discount >=
      FREE_SHIPPING_THRESHOLD ||
    appliedCoupon?.type === "freeship";

  const shippingFee = isFreeShipping
    ? 0
    : STANDARD_SHIPPING_FEE;

  const taxableAmount = Math.max(
    subtotal - discount,
    0,
  );

  const estimatedTax =
    taxableAmount * TAX_RATE;

  const orderTotal =
    taxableAmount +
    shippingFee +
    estimatedTax;

  const amountToFreeShipping =
    Math.max(
      FREE_SHIPPING_THRESHOLD -
        (subtotal - discount),
      0,
    );

  const shippingProgress = Math.min(
    ((subtotal - discount) /
      FREE_SHIPPING_THRESHOLD) *
      100,
    100,
  );

  // ============================================================
  // APPLY COUPON
  // ============================================================

  const handleApplyCoupon = () => {
    const code = couponInput
      .trim()
      .toUpperCase();

    if (!code) {
      setCouponMessage({
        type: "error",
        text: "Please enter a coupon code.",
      });
      return;
    }

    const match =
      AVAILABLE_COUPONS.find(
        (coupon) =>
          coupon.code === code,
      );

    if (!match) {
      setCouponMessage({
        type: "error",
        text: "Invalid coupon code.",
      });
      return;
    }

    if (
      subtotal < match.minOrderValue
    ) {
      setCouponMessage({
        type: "error",
        text: `This coupon requires a minimum order of ${formatINR(
          match.minOrderValue,
        )}.`,
      });
      return;
    }

    setAppliedCoupon(match);

    setCouponMessage({
      type: "success",
      text: `"${match.code}" applied successfully.`,
    });
  };

  // ============================================================
  // REMOVE COUPON
  // ============================================================

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponMessage(null);
  };

  // ============================================================
  // EMPTY CART
  // ============================================================

  if (cartItems.length === 0) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-16 sm:px-6">

        <div className="mx-auto flex min-h-[65vh] max-w-xl items-center justify-center">

          <div className="w-full overflow-hidden rounded-3xl border border-gray-200 bg-white text-center shadow-sm">

            <div className="h-2 bg-orange-500" />

            <div className="p-10 sm:p-12">

              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-orange-50 text-5xl">
                🛒
              </div>

              <p className="mt-6 text-xs font-black uppercase tracking-widest text-orange-500">
                NexCart
              </p>

              <h1 className="mt-2 text-3xl font-black text-gray-950">
                Your Cart is Empty
              </h1>

              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-gray-500">
                Looks like you haven&apos;t added
                anything yet. Explore NexCart and
                find something you love.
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

  // ============================================================
  // CART PAGE
  // ============================================================

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">

      <div className="mx-auto max-w-7xl">

        {/* HEADER */}

        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">

          <div>

            <p className="text-xs font-black uppercase tracking-widest text-orange-500">
              NexCart
            </p>

            <h1 className="mt-2 text-3xl font-black text-gray-950 sm:text-4xl">
              Shopping Cart
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              {cartCount}{" "}
              {cartCount === 1
                ? "item"
                : "items"}{" "}
              in your cart
            </p>

          </div>

          <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-xs font-bold text-green-700">
            🔒 Secure &amp; encrypted checkout
          </div>

        </div>

        {/* FREE SHIPPING */}

        <div className="mb-6 overflow-hidden rounded-2xl border border-orange-100 bg-orange-50">

          <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">

            <div className="flex items-center gap-4">

              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-orange-100 text-xl">
                🚚
              </div>

              <div>

                <p className="font-black text-gray-950">
                  {amountToFreeShipping > 0
                    ? `Add ${formatINR(
                        amountToFreeShipping,
                      )} more for FREE delivery`
                    : "You unlocked FREE delivery!"}
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  Free shipping on orders
                  above ₹499
                </p>

              </div>

            </div>

            <div className="w-full sm:w-56">

              <div className="mb-2 flex justify-between text-[10px] font-bold text-gray-500">
                <span>₹0</span>
                <span>₹499</span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-gray-200">

                <div
                  className="h-full rounded-full bg-orange-500 transition-all"
                  style={{
                    width: `${shippingProgress}%`,
                  }}
                />

              </div>

            </div>

          </div>

        </div>

        {/* MAIN */}

        <div className="grid gap-6 lg:grid-cols-[1fr_390px]">

          {/* ====================================================
              LEFT
          ===================================================== */}

          <div className="space-y-5">

            {/* ITEMS HEADER */}

            <div className="flex items-center justify-between rounded-2xl border border-gray-200 bg-white px-5 py-4 shadow-sm">

              <div>

                <p className="text-xs font-black uppercase tracking-widest text-gray-400">
                  Your Items
                </p>

                <h2 className="mt-1 text-lg font-black text-gray-950">
                  Cart Products
                </h2>

              </div>

              <button
                type="button"
                onClick={clearCart}
                className="rounded-lg px-3 py-2 text-xs font-black text-red-500 transition hover:bg-red-50"
              >
                Clear Cart
              </button>

            </div>

            {/* PRODUCTS */}

            {cartItems.map(
              (item, index) => (
                <article
                  key={item._id}
                  className="group overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
                  style={{
                    animationDelay: `${index * 50}ms`,
                  }}
                >

                  <div className="p-5 sm:p-6">

                    <div className="flex flex-col gap-5 sm:flex-row">

                      {/* IMAGE */}

                      <div className="flex h-44 w-full shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gray-50 sm:h-40 sm:w-40">

                        <img
                          src={item.image}
                          alt={item.title}
                          className="h-full w-full object-contain p-4 transition duration-300 group-hover:scale-105"
                        />

                      </div>

                      {/* DETAILS */}

                      <div className="min-w-0 flex-1">

                        {item.category && (
                          <span className="inline-block rounded-full bg-gray-100 px-3 py-1 text-[10px] font-black uppercase tracking-wide text-gray-500">
                            {item.category}
                          </span>
                        )}

                        <h2 className="mt-2 line-clamp-2 text-lg font-black text-gray-950 sm:text-xl">
                          {item.title}
                        </h2>

                        {item.description && (
                          <p className="mt-2 line-clamp-2 text-sm leading-5 text-gray-500">
                            {item.description}
                          </p>
                        )}

                        <p className="mt-4 text-2xl font-black text-gray-950">
                          {formatINR(item.price)}
                        </p>

                        {/* QUANTITY */}

                        <div className="mt-5 flex flex-wrap items-center gap-4">

                          <div className="flex items-center overflow-hidden rounded-xl border border-gray-300">

                            <button
                              type="button"
                              onClick={() =>
                                decreaseQuantity(
                                  item._id,
                                )
                              }
                              disabled={
                                item.quantity <=
                                1
                              }
                              className="flex h-10 w-10 items-center justify-center text-xl font-black text-gray-700 transition hover:bg-gray-50 hover:text-orange-600 disabled:cursor-not-allowed disabled:opacity-30"
                              aria-label={`Decrease quantity of ${item.title}`}
                            >
                              −
                            </button>

                            <div className="flex h-10 min-w-12 items-center justify-center border-x border-gray-300 px-3 text-sm font-black text-gray-950">
                              {item.quantity}
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                increaseQuantity(
                                  item._id,
                                )
                              }
                              className="flex h-10 w-10 items-center justify-center text-xl font-black text-gray-700 transition hover:bg-gray-50 hover:text-orange-600"
                              aria-label={`Increase quantity of ${item.title}`}
                            >
                              +
                            </button>

                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              removeFromCart(
                                item._id,
                              )
                            }
                            className="rounded-lg px-3 py-2 text-sm font-bold text-red-500 transition hover:bg-red-50"
                          >
                            🗑 Remove
                          </button>

                        </div>

                      </div>

                      {/* TOTAL */}

                      <div className="border-t border-gray-100 pt-4 sm:border-0 sm:pt-1 sm:text-right">

                        <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">
                          Item Total
                        </p>

                        <p className="mt-1 text-xl font-black text-gray-950">
                          {formatINR(
                            item.price *
                              item.quantity,
                          )}
                        </p>

                      </div>

                    </div>

                  </div>

                </article>
              ),
            )}

            {/* CONTINUE SHOPPING */}

            <div className="pt-2">

              <Link
                href="/products"
                className="inline-flex rounded-xl border border-gray-300 bg-white px-6 py-3 text-sm font-black text-gray-900 transition hover:bg-gray-50"
              >
                ← Continue Shopping
              </Link>

            </div>

          </div>

          {/* ====================================================
              RIGHT
          ===================================================== */}

          <aside className="space-y-5 lg:sticky lg:top-24">

            {/* COUPON */}

            <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">

              <div className="flex items-center gap-3">

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50">
                  🏷️
                </div>

                <div>

                  <h3 className="font-black text-gray-950">
                    Apply Coupon
                  </h3>

                  <p className="text-xs text-gray-500">
                    Save more on your order
                  </p>

                </div>

              </div>

              {appliedCoupon ? (
                <div className="mt-5 flex items-center justify-between rounded-xl border border-green-200 bg-green-50 p-4">

                  <div>

                    <p className="text-sm font-black text-green-700">
                      ✓{" "}
                      {appliedCoupon.code}
                    </p>

                    <p className="mt-1 text-xs text-green-600">
                      {
                        appliedCoupon.description
                      }
                    </p>

                  </div>

                  <button
                    type="button"
                    onClick={
                      handleRemoveCoupon
                    }
                    className="text-xs font-black text-red-600"
                  >
                    Remove
                  </button>

                </div>
              ) : (
                <div className="mt-5 flex overflow-hidden rounded-xl border border-gray-300">

                  <input
                    type="text"
                    value={couponInput}
                    onChange={(event) =>
                      setCouponInput(
                        event.target.value,
                      )
                    }
                    onKeyDown={(event) => {
                      if (
                        event.key ===
                        "Enter"
                      ) {
                        handleApplyCoupon();
                      }
                    }}
                    placeholder="Enter coupon"
                    className="min-w-0 flex-1 px-4 py-3 text-sm font-bold uppercase outline-none placeholder:normal-case placeholder:font-medium"
                  />

                  <button
                    type="button"
                    onClick={
                      handleApplyCoupon
                    }
                    className="bg-gray-950 px-5 py-3 text-sm font-black text-white"
                  >
                    Apply
                  </button>

                </div>
              )}

              {couponMessage && (
                <p
                  className={`mt-3 rounded-lg px-3 py-2 text-xs font-bold ${
                    couponMessage.type ===
                    "success"
                      ? "bg-green-50 text-green-700"
                      : "bg-red-50 text-red-600"
                  }`}
                >
                  {couponMessage.text}
                </p>
              )}

              <div className="mt-4 flex flex-wrap gap-2">

                {AVAILABLE_COUPONS.map(
                  (coupon) => (
                    <button
                      key={coupon.code}
                      type="button"
                      onClick={() => {
                        setCouponInput(
                          coupon.code,
                        );
                        setCouponMessage(
                          null,
                        );
                      }}
                      className="rounded-full border border-dashed border-gray-300 px-3 py-1.5 text-[10px] font-black text-gray-500 transition hover:border-orange-400 hover:bg-orange-50"
                    >
                      {coupon.code}
                    </button>
                  ),
                )}

              </div>

            </section>

            {/* SUMMARY */}

            <section className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">

              <div className="border-b border-gray-100 bg-gray-50 px-6 py-5">

                <p className="text-[10px] font-black uppercase tracking-widest text-orange-600">
                  NexCart
                </p>

                <h2 className="mt-1 text-xl font-black text-gray-950">
                  Order Summary
                </h2>

              </div>

              <div className="p-6">

                <div className="space-y-4 text-sm">

                  <div className="flex justify-between text-gray-600">

                    <span>
                      Price ({cartCount}{" "}
                      {cartCount === 1
                        ? "item"
                        : "items"})
                    </span>

                    <span className="font-bold text-gray-950">
                      {formatINR(subtotal)}
                    </span>

                  </div>

                  {discount > 0 && (
                    <div className="flex justify-between text-green-600">

                      <span>
                        Coupon Discount
                      </span>

                      <span className="font-black">
                        −{" "}
                        {formatINR(
                          discount,
                        )}
                      </span>

                    </div>
                  )}

                  <div className="flex justify-between text-gray-600">

                    <span>
                      Shipping
                    </span>

                    {shippingFee === 0 ? (
                      <span className="font-black text-green-600">
                        FREE
                      </span>
                    ) : (
                      <span className="font-bold text-gray-950">
                        {formatINR(
                          shippingFee,
                        )}
                      </span>
                    )}

                  </div>

                  <div className="flex justify-between text-gray-600">

                    <span>
                      Estimated Tax
                    </span>

                    <span className="font-bold text-gray-950">
                      {formatINR(
                        estimatedTax,
                      )}
                    </span>

                  </div>

                </div>

                {amountToFreeShipping >
                  0 && (
                  <div className="mt-5 rounded-xl bg-orange-50 p-3 text-xs font-bold leading-5 text-orange-700">
                    🚚 Add{" "}
                    {formatINR(
                      amountToFreeShipping,
                    )}{" "}
                    more for FREE delivery.
                  </div>
                )}

                <div className="my-6 border-t border-dashed border-gray-200" />

                <div className="flex items-end justify-between">

                  <div>

                    <p className="text-sm font-black text-gray-950">
                      Order Total
                    </p>

                    <p className="mt-1 text-[10px] text-gray-400">
                      Inclusive of applicable
                      taxes
                    </p>

                  </div>

                  <p className="text-2xl font-black text-gray-950">
                    {formatINR(orderTotal)}
                  </p>

                </div>

                {/* DELIVERY */}

                <div className="mt-5 rounded-2xl bg-gray-50 p-4">

                  <p className="text-xs font-black text-gray-950">
                    🚚 Estimated Delivery
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    {estimatedDelivery}
                  </p>

                </div>

                {/* CHECKOUT */}

                <Link
                  href="/checkout"
                  className="mt-6 flex w-full items-center justify-center rounded-xl bg-orange-500 px-6 py-4 text-sm font-black text-white transition hover:bg-orange-600"
                >
                  Proceed to Checkout →
                </Link>

                <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[9px] font-bold text-gray-400">

                  <div className="rounded-lg bg-gray-50 p-2">
                    🔒
                    <br />
                    Secure
                  </div>

                  <div className="rounded-lg bg-gray-50 p-2">
                    ↩
                    <br />
                    Returns
                  </div>

                  <div className="rounded-lg bg-gray-50 p-2">
                    ✓
                    <br />
                    Trusted
                  </div>

                </div>

              </div>

            </section>

          </aside>

        </div>

      </div>

    </main>
  );
}