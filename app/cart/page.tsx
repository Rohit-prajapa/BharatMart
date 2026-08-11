"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useCart } from "@/context/CartContext";

// ==========================================
// CONSTANTS
// ==========================================

const FREE_SHIPPING_THRESHOLD = 499;
const STANDARD_SHIPPING_FEE = 49;
const TAX_RATE = 0.05;

interface Coupon {
  code: string;
  description: string;
  type: "percent" | "flat" | "freeship";
  value: number;
  minOrderValue: number;
  maxDiscount?: number;
}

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

// ==========================================
// HELPERS
// ==========================================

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
  )} - ${end.toLocaleDateString("en-IN", options)}`;
}

// ==========================================
// PAGE
// ==========================================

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

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);

  const [couponMessage, setCouponMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const estimatedDelivery = useMemo(() => getEstimatedDelivery(), []);

  // ========================================
  // PRICE CALCULATIONS
  // ========================================

  const subtotal = cartTotal;

  const totalSavings = useMemo(() => {
    return cartItems.reduce((sum, item) => {
      if (item.mrp && item.mrp > item.price) {
        return sum + (item.mrp - item.price) * item.quantity;
      }

      return sum;
    }, 0);
  }, [cartItems]);

  const discount = useMemo(() => {
    if (!appliedCoupon) return 0;

    if (appliedCoupon.type === "percent") {
      const raw = (subtotal * appliedCoupon.value) / 100;

      return appliedCoupon.maxDiscount
        ? Math.min(raw, appliedCoupon.maxDiscount)
        : raw;
    }

    if (appliedCoupon.type === "flat") {
      return Math.min(appliedCoupon.value, subtotal);
    }

    return 0;
  }, [appliedCoupon, subtotal]);

  const isFreeShipping =
    subtotal - discount >= FREE_SHIPPING_THRESHOLD ||
    appliedCoupon?.type === "freeship";

  const shippingFee = isFreeShipping ? 0 : STANDARD_SHIPPING_FEE;

  const taxableAmount = Math.max(subtotal - discount, 0);

  const estimatedTax = taxableAmount * TAX_RATE;

  const orderTotal = taxableAmount + shippingFee + estimatedTax;

  const amountToFreeShipping = Math.max(
    FREE_SHIPPING_THRESHOLD - (subtotal - discount),
    0,
  );

  const totalOrderSavings = totalSavings + discount;

  const shippingProgress = Math.min(
    ((subtotal - discount) / FREE_SHIPPING_THRESHOLD) * 100,
    100,
  );

  // ========================================
  // COUPON HANDLERS
  // ========================================

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();

    if (!code) {
      setCouponMessage({
        type: "error",
        text: "Please enter a coupon code.",
      });
      return;
    }

    const match = AVAILABLE_COUPONS.find((c) => c.code === code);

    if (!match) {
      setCouponMessage({
        type: "error",
        text: "Invalid coupon code.",
      });
      return;
    }

    if (subtotal < match.minOrderValue) {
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
      text: `"${match.code}" applied — ${match.description}.`,
    });
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponMessage(null);
  };

  // ========================================
  // EMPTY CART
  // ========================================

  if (cartItems.length === 0) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50 px-6 py-16">
        <div className="mx-auto w-full max-w-md animate-[fadeIn_0.4s_ease-out] rounded-2xl bg-white p-10 text-center shadow-sm ring-1 ring-gray-100">
          <div className="mb-5 text-6xl">🛒</div>

          <h1 className="text-2xl font-bold text-gray-900">
            Your cart is empty
          </h1>

          <p className="mt-3 text-sm text-gray-500">
            Looks like you haven&apos;t added anything yet. Explore our catalog
            and find something you love.
          </p>

          <Link
            href="/#products"
            className="mt-7 inline-block rounded-lg bg-orange-500 px-8 py-3 font-semibold text-white shadow-sm transition hover:bg-orange-600 active:scale-[0.98]"
          >
            Start Shopping
          </Link>
        </div>
      </main>
    );
  }

  // ========================================
  // MAIN CART
  // ========================================

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:py-10">
      <div className="mx-auto max-w-7xl">
        {/* =====================================
            HEADING
        ====================================== */}

        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
              Shopping Cart
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              {cartCount} {cartCount === 1 ? "item" : "items"} in your cart
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-medium text-gray-500">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-green-100 text-green-700">
              ✓
            </span>
            Secure & encrypted checkout
          </div>
        </div>

        {/* =====================================
            MAIN GRID
        ====================================== */}

        <div className="grid gap-6 lg:grid-cols-3 lg:items-start">
          {/* ===================================
              CART PRODUCTS
          ==================================== */}

          <div className="space-y-4 lg:col-span-2">
            {cartItems.map((item, index) => {
              const hasDiscount = item.mrp && item.mrp > item.price;

              const discountPercent = hasDiscount
                ? Math.round(((item.mrp! - item.price) / item.mrp!) * 100)
                : 0;

              const lowStock =
                item.stock !== undefined && item.stock > 0 && item.stock <= 5;

              const outOfStockForQty =
                item.stock !== undefined && item.quantity >= item.stock;

              return (
                <div
                  key={item._id}
                  style={{
                    animationDelay: `${index * 60}ms`,
                  }}
                  className="group flex animate-[fadeIn_0.4s_ease-out_backwards] flex-col gap-5 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100 transition duration-300 hover:-translate-y-0.5 hover:shadow-md sm:flex-row"
                >
                  {/* IMAGE */}

                  <div className="relative flex h-40 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gray-50 sm:w-40">
                    {hasDiscount && (
                      <span className="absolute left-2 top-2 z-10 rounded-full bg-orange-500 px-2 py-0.5 text-[11px] font-bold text-white">
                        {discountPercent}% OFF
                      </span>
                    )}

                    <img
                      src={item.image}
                      alt={item.title}
                      className="h-full w-full object-contain p-3 transition duration-300 group-hover:scale-105"
                    />
                  </div>

                  {/* INFORMATION */}

                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        {item.category && (
                          <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                            {item.category}
                          </span>
                        )}

                        {item.brand && (
                          <span className="text-xs font-medium text-gray-400">
                            {item.brand}
                          </span>
                        )}
                      </div>

                      <h2 className="mt-1.5 line-clamp-1 text-lg font-bold text-gray-900 sm:text-xl">
                        {item.title}
                      </h2>

                      {item.description && (
                        <p className="mt-1 line-clamp-1 text-sm text-gray-500">
                          {item.description}
                        </p>
                      )}

                      <div className="mt-2.5 flex items-baseline gap-2">
                        <p className="text-xl font-bold text-gray-900">
                          {formatINR(item.price)}
                        </p>

                        {hasDiscount && (
                          <p className="text-sm text-gray-400 line-through">
                            {formatINR(item.mrp!)}
                          </p>
                        )}
                      </div>

                      {lowStock && (
                        <p className="mt-1 text-xs font-semibold text-amber-600">
                          Only {item.stock} left — order soon
                        </p>
                      )}
                    </div>

                    {/* =================================
                        QUANTITY + REMOVE
                    ================================== */}

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                      {/* QUANTITY CONTROL */}

                      <div className="flex w-fit items-center overflow-hidden rounded-xl border border-gray-200 bg-gray-50 shadow-sm">
                        {/* MINUS */}

                        <button
                          type="button"
                          onClick={() => decreaseQuantity(item._id)}
                          disabled={item.quantity <= 1}
                          className="flex h-10 w-10 items-center justify-center text-lg font-bold text-gray-700 transition-all duration-200 hover:bg-white hover:text-orange-600 active:scale-90 disabled:cursor-not-allowed disabled:opacity-30"
                          aria-label={`Decrease quantity of ${item.title}`}
                        >
                          −
                        </button>

                        {/* QUANTITY */}

                        <div className="flex h-10 min-w-12 items-center justify-center border-x border-gray-200 bg-white px-3">
                          <span className="text-sm font-bold text-gray-900">
                            {item.quantity}
                          </span>
                        </div>

                        {/* PLUS */}

                        <button
                          type="button"
                          onClick={() => increaseQuantity(item._id)}
                          disabled={outOfStockForQty}
                          className="flex h-10 w-10 items-center justify-center text-lg font-bold text-gray-700 transition-all duration-200 hover:bg-white hover:text-orange-600 active:scale-90 disabled:cursor-not-allowed disabled:opacity-30"
                          aria-label={`Increase quantity of ${item.title}`}
                        >
                          +
                        </button>
                      </div>

                      {/* REMOVE */}

                      <button
                        type="button"
                        onClick={() => removeFromCart(item._id)}
                        className="group/remove flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-red-500 transition-all duration-200 hover:bg-red-50 hover:text-red-700 active:scale-95"
                      >
                        <span className="text-base transition-transform duration-200 group-hover/remove:scale-110">
                          🗑️
                        </span>

                        <span>Remove</span>
                      </button>
                    </div>

                    {/* STOCK FEEDBACK */}

                    {outOfStockForQty && item.stock !== undefined && (
                      <p className="mt-2 text-xs font-medium text-amber-600">
                        ⚠️ Maximum available quantity is {item.stock}
                      </p>
                    )}
                  </div>

                  {/* ITEM SUBTOTAL */}

                  <div className="flex flex-row items-center justify-between border-t border-gray-100 pt-3 sm:flex-col sm:items-end sm:justify-start sm:border-0 sm:pt-0 sm:text-right">
                    <p className="text-xs text-gray-500">Subtotal</p>

                    <p className="text-lg font-bold text-gray-900 sm:mt-1">
                      {formatINR(item.price * item.quantity)}
                    </p>
                  </div>
                </div>
              );
            })}

            {/* =================================
                BOTTOM BUTTONS
            ================================== */}

            <div className="flex flex-wrap justify-between gap-3 pt-2">
              <Link
                href="/#products"
                className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-800 transition hover:bg-gray-50"
              >
                ← Continue Shopping
              </Link>

              <button
                type="button"
                onClick={clearCart}
                className="rounded-lg border border-red-200 px-5 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 active:scale-95"
              >
                Clear Cart
              </button>
            </div>
          </div>

          {/* ===================================
              RIGHT SIDEBAR
          ==================================== */}

          <div className="space-y-4 lg:sticky lg:top-24">
            {/* =================================
                COUPON CARD
            ================================== */}

            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
              <h3 className="text-sm font-bold text-gray-900">
                Have a coupon?
              </h3>

              {appliedCoupon ? (
                <div className="mt-3 flex items-center justify-between rounded-lg bg-green-50 px-4 py-3">
                  <div>
                    <p className="text-sm font-bold text-green-700">
                      {appliedCoupon.code}
                    </p>

                    <p className="text-xs text-green-600">
                      {appliedCoupon.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleRemoveCoupon}
                    className="text-xs font-semibold text-red-600 hover:text-red-800"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Enter coupon code"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm uppercase tracking-wide outline-none transition focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                  />

                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    className="shrink-0 rounded-lg bg-gray-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-black active:scale-[0.98]"
                  >
                    Apply
                  </button>
                </div>
              )}

              {couponMessage && (
                <p
                  className={`mt-2 text-xs font-medium ${
                    couponMessage.type === "success"
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                >
                  {couponMessage.text}
                </p>
              )}

              <div className="mt-3 flex flex-wrap gap-1.5">
                {AVAILABLE_COUPONS.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => {
                      setCouponInput(c.code);
                      setCouponMessage(null);
                    }}
                    className="rounded-full border border-dashed border-gray-300 px-2.5 py-1 text-[11px] font-semibold text-gray-500 transition hover:border-orange-400 hover:text-orange-600"
                  >
                    {c.code}
                  </button>
                ))}
              </div>
            </div>

            {/* =================================
                FREE SHIPPING PROGRESS
            ================================== */}

            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-gray-900">
                    🚚 Free Shipping
                  </p>

                  {amountToFreeShipping > 0 ? (
                    <p className="mt-1 text-xs text-gray-500">
                      Add{" "}
                      <span className="font-bold text-orange-600">
                        {formatINR(amountToFreeShipping)}
                      </span>{" "}
                      more to unlock free delivery
                    </p>
                  ) : (
                    <p className="mt-1 text-xs font-semibold text-green-600">
                      🎉 You unlocked FREE delivery!
                    </p>
                  )}
                </div>

                <span className="text-sm font-bold text-gray-900">
                  {amountToFreeShipping > 0 ? "₹499" : "FREE"}
                </span>
              </div>

              {/* PROGRESS BAR */}

              <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full bg-orange-500 transition-all duration-500"
                  style={{
                    width: `${shippingProgress}%`,
                  }}
                />
              </div>

              <div className="mt-2 flex justify-between text-[11px] text-gray-400">
                <span>₹0</span>
                <span>₹499</span>
              </div>
            </div>

            {/* =================================
                PREMIUM ORDER SUMMARY
            ================================== */}

            <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100">
              {/* HEADER */}

              <div className="border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white px-6 py-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-extrabold text-gray-900">
                      Order Summary
                    </h2>

                    <p className="mt-1 text-xs text-gray-500">
                      Review your order before checkout
                    </p>
                  </div>

                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 text-lg">
                    🧾
                  </div>
                </div>
              </div>

              {/* CONTENT */}

              <div className="p-6">
                <div className="space-y-3 text-sm">
                  {/* PRICE */}

                  <div className="flex justify-between text-gray-600">
                    <span>Price ({cartCount} items)</span>

                    <span className="font-medium text-gray-900">
                      {formatINR(subtotal)}
                    </span>
                  </div>

                  {/* PRODUCT DISCOUNT */}

                  {totalSavings > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Product discount</span>

                      <span className="font-medium">
                        − {formatINR(totalSavings)}
                      </span>
                    </div>
                  )}

                  {/* COUPON */}

                  {discount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Coupon ({appliedCoupon?.code})</span>

                      <span className="font-medium">
                        − {formatINR(discount)}
                      </span>
                    </div>
                  )}

                  {/* SHIPPING */}

                  <div className="flex justify-between text-gray-600">
                    <span>Shipping</span>

                    {shippingFee === 0 ? (
                      <span className="font-semibold text-green-600">FREE</span>
                    ) : (
                      <span className="font-medium text-gray-900">
                        {formatINR(shippingFee)}
                      </span>
                    )}
                  </div>

                  {/* TAX */}

                  <div className="flex justify-between text-gray-600">
                    <span>Estimated tax</span>

                    <span className="font-medium text-gray-900">
                      {formatINR(estimatedTax)}
                    </span>
                  </div>

                  {/* FREE SHIPPING MESSAGE */}

                  {amountToFreeShipping > 0 && (
                    <p className="rounded-lg bg-orange-50 px-3 py-2 text-xs font-medium text-orange-700">
                      Add {formatINR(amountToFreeShipping)} more to get FREE
                      delivery
                    </p>
                  )}

                  {/* SAVINGS */}

                  {totalOrderSavings > 0 && (
                    <div className="mt-4 rounded-xl border border-green-100 bg-green-50 p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-green-100 text-sm">
                            🎉
                          </span>

                          <div>
                            <p className="text-xs font-bold text-green-700">
                              You&apos;re saving
                            </p>

                            <p className="text-[11px] text-green-600">
                              Great deal on your order!
                            </p>
                          </div>
                        </div>

                        <span className="text-sm font-extrabold text-green-700">
                          {formatINR(totalOrderSavings)}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* DIVIDER */}

                <hr className="my-5 border-gray-200" />

                {/* ORDER TOTAL */}

                <div className="flex items-center justify-between">
                  <span className="text-base font-bold text-gray-900">
                    Order Total
                  </span>

                  <span className="text-2xl font-extrabold text-gray-900">
                    {formatINR(orderTotal)}
                  </span>
                </div>

                <p className="mt-1.5 text-xs text-gray-500">
                  Inclusive of all applicable taxes
                </p>

                {/* DELIVERY */}

                <div className="mt-5 flex items-center gap-3 rounded-lg bg-gray-50 px-4 py-3">
                  <span className="text-xl">🚚</span>

                  <div>
                    <p className="text-xs font-semibold text-gray-900">
                      Estimated delivery
                    </p>

                    <p className="text-xs text-gray-500">{estimatedDelivery}</p>
                  </div>
                </div>

                {/* CHECKOUT */}

                <Link
                  href="/checkout"
                  className="mt-6 block w-full rounded-lg bg-orange-500 px-6 py-3.5 text-center font-bold text-white shadow-sm transition hover:bg-orange-600 active:scale-[0.98]"
                >
                  Proceed to Checkout
                </Link>

                {/* TRUST */}

                <div className="mt-4 flex items-center justify-center gap-4 text-[11px] text-gray-400">
                  <span>🔒 Secure Payment</span>

                  <span>↩ Easy Returns</span>

                  <span>✓ Verified Sellers</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
