"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useCart } from "@/context/CartContext";

// ==========================================
// CONSTANTS
// ==========================================

const FREE_SHIPPING_THRESHOLD = 499;
const STANDARD_SHIPPING_FEE = 49;
const TAX_RATE = 0.05;

interface ShippingForm {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

interface FormErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
}

const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Chandigarh",
  "Puducherry",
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

export default function CheckoutPage() {
  const router = useRouter();

  const { cartItems, cartCount, cartTotal, clearCart } = useCart();

  const [authChecked, setAuthChecked] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const [form, setForm] = useState<ShippingForm>({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const estimatedDelivery = useMemo(() => getEstimatedDelivery(), []);

  // ========================================
  // AUTH CHECK + PREFILL USER DETAILS
  // ========================================

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch("/api/auth/me", {
          method: "GET",
          credentials: "include",
        });

        if (!res.ok) {
          setIsAuthenticated(false);
          setAuthChecked(true);

          router.replace("/login?redirect=/checkout");

          return;
        }

        const data = await res.json();
        const user = data?.user;

        if (user) {
          setForm((prev) => ({
            ...prev,
            fullName: user.name || prev.fullName,
            email: user.email || prev.email,
          }));
        }

        setIsAuthenticated(true);
      } catch (error) {
        console.error("Auth check failed:", error);

        setIsAuthenticated(false);

        router.replace("/login?redirect=/checkout");
      } finally {
        setAuthChecked(true);
      }
    };

    checkAuth();
  }, [router]);

  // ========================================
  // REDIRECT IF CART IS EMPTY
  // ========================================

  useEffect(() => {
    if (authChecked && isAuthenticated && cartItems.length === 0) {
      router.replace("/cart");
    }
  }, [authChecked, isAuthenticated, cartItems.length, router]);

  // ========================================
  // PRICE CALCULATIONS
  // ========================================

  const subtotal = cartTotal;

  const isFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD;

  const shippingFee = isFreeShipping ? 0 : STANDARD_SHIPPING_FEE;

  const estimatedTax = subtotal * TAX_RATE;

  const orderTotal = subtotal + shippingFee + estimatedTax;

  // Premium checkout savings
  const shippingSavings = isFreeShipping ? STANDARD_SHIPPING_FEE : 0;
  const totalSavings = shippingSavings;

  // ========================================
  // FORM HANDLER
  // ========================================

  const handleChange = (field: keyof ShippingForm, value: string) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [field]: undefined,
    }));
  };

  // ========================================
  // FORM VALIDATION
  // ========================================

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!form.fullName.trim()) {
      newErrors.fullName = "Full name is required.";
    } else if (form.fullName.trim().length < 3) {
      newErrors.fullName = "Name must be at least 3 characters.";
    }

    if (!form.email.trim()) {
      newErrors.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      newErrors.email = "Enter a valid email address.";
    }

    if (!form.phone.trim()) {
      newErrors.phone = "Phone number is required.";
    } else if (!/^[6-9]\d{9}$/.test(form.phone.trim())) {
      newErrors.phone = "Enter a valid 10-digit Indian mobile number.";
    }

    if (!form.address.trim()) {
      newErrors.address = "Address is required.";
    } else if (form.address.trim().length < 10) {
      newErrors.address = "Please enter a complete address.";
    }

    if (!form.city.trim()) {
      newErrors.city = "City is required.";
    }

    if (!form.state.trim()) {
      newErrors.state = "State is required.";
    }

    if (!form.pincode.trim()) {
      newErrors.pincode = "Pincode is required.";
    } else if (!/^\d{6}$/.test(form.pincode.trim())) {
      newErrors.pincode = "Enter a valid 6-digit pincode.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // ========================================
  // PLACE ORDER
  // ========================================

  const handlePlaceOrder = async () => {
    setSubmitError(null);

    if (!validateForm()) {
      const firstErrorField = document.querySelector("[data-error='true']");

      firstErrorField?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });

      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          customer: {
            fullName: form.fullName.trim(),
            email: form.email.trim(),
            phone: form.phone.trim(),
            address: form.address.trim(),
            city: form.city.trim(),
            state: form.state.trim(),
            pincode: form.pincode.trim(),
          },

          items: cartItems.map((item) => ({
            productId: item._id,
            quantity: item.quantity,
          })),

          paymentMethod: "cod",
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setSubmitError(
          data?.message || "Failed to place order. Please try again.",
        );

        setIsSubmitting(false);

        return;
      }

      clearCart();

      router.push(`/order-success/${data.order._id}`);
    } catch (error) {
      console.error("Order placement failed:", error);

      setSubmitError(
        "Something went wrong. Please check your connection and try again.",
      );

      setIsSubmitting(false);
    }
  };

  // ========================================
  // LOADING STATE
  // ========================================

  if (!authChecked || !isAuthenticated || cartItems.length === 0) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-orange-500" />

          <p className="text-sm text-gray-500">Loading checkout...</p>
        </div>
      </main>
    );
  }

  // ========================================
  // MAIN CHECKOUT
  // ========================================

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:py-10">
      <div className="mx-auto max-w-6xl">
        {/* =====================================
            PREMIUM CHECKOUT HEADER
        ====================================== */}

        <div className="mb-8">
          <Link
            href="/cart"
            className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 transition hover:text-orange-600"
          >
            <span>←</span>
            Back to Cart
          </Link>

          <div className="mt-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
                  Checkout
                </h1>

                <p className="mt-1 text-sm text-gray-500">
                  {cartCount} {cartCount === 1 ? "item" : "items"} · Secure
                  checkout
                </p>
              </div>

              <div className="flex items-center gap-2 rounded-full bg-green-50 px-3 py-2 text-xs font-semibold text-green-700">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-green-100">
                  🔒
                </span>
                Secure Checkout
              </div>
            </div>
          </div>

          {/* CHECKOUT PROGRESS */}

          <div className="mt-7 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
            <div className="flex items-center justify-between">
              {/* CART */}

              <div className="flex items-center gap-2 sm:gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-500 text-sm font-bold text-white shadow-sm">
                  ✓
                </div>

                <div className="hidden sm:block">
                  <p className="text-xs font-bold text-green-600">Cart</p>

                  <p className="text-[11px] text-gray-400">Items selected</p>
                </div>
              </div>

              <div className="mx-2 h-px flex-1 bg-green-200 sm:mx-4" />

              {/* ADDRESS */}

              <div className="flex items-center gap-2 sm:gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-500 text-sm font-bold text-white shadow-sm">
                  2
                </div>

                <div className="hidden sm:block">
                  <p className="text-xs font-bold text-orange-600">Address</p>

                  <p className="text-[11px] text-gray-400">Delivery details</p>
                </div>
              </div>

              <div className="mx-2 h-px flex-1 bg-gray-200 sm:mx-4" />

              {/* PAYMENT */}

              <div className="flex items-center gap-2 sm:gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-sm font-bold text-gray-400">
                  3
                </div>

                <div className="hidden sm:block">
                  <p className="text-xs font-bold text-gray-400">Payment</p>

                  <p className="text-[11px] text-gray-400">Secure payment</p>
                </div>
              </div>

              <div className="mx-2 h-px flex-1 bg-gray-200 sm:mx-4" />

              {/* COMPLETE */}

              <div className="flex items-center gap-2 sm:gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-sm font-bold text-gray-400">
                  4
                </div>

                <div className="hidden sm:block">
                  <p className="text-xs font-bold text-gray-400">Complete</p>

                  <p className="text-[11px] text-gray-400">Order placed</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* =====================================
            MAIN CHECKOUT GRID
        ====================================== */}

        <div className="grid gap-6 lg:grid-cols-3 lg:items-start">
          {/* ===================================
              LEFT SIDE
          ==================================== */}

          <div className="space-y-4 lg:col-span-2">
            {/* =================================
                PREMIUM SHIPPING ADDRESS
            ================================== */}

            <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100">
              {/* ADDRESS HEADER */}

              <div className="border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white px-6 py-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-orange-100 text-xl">
                    📍
                  </div>

                  <div>
                    <h2 className="text-lg font-extrabold text-gray-900">
                      Shipping Address
                    </h2>

                    <p className="mt-0.5 text-xs text-gray-500">
                      Where should we deliver your order?
                    </p>
                  </div>
                </div>
              </div>

              {/* FORM CONTENT */}

              <div className="p-6">
                {/* SECURITY MESSAGE */}

                <div className="mb-5 flex items-center gap-2 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3">
                  <span className="text-lg">🔒</span>

                  <p className="text-xs font-medium text-blue-700">
                    Your delivery information is securely protected.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {/* FULL NAME */}

                  <div className="sm:col-span-2">
                    <label className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-gray-700">
                      <span>👤</span>
                      Full Name
                    </label>

                    <input
                      type="text"
                      value={form.fullName}
                      onChange={(e) => handleChange("fullName", e.target.value)}
                      data-error={!!errors.fullName}
                      placeholder="e.g. Rahul Sharma"
                      className={`w-full rounded-lg border px-4 py-2.5 text-sm outline-none transition focus:ring-1 ${
                        errors.fullName
                          ? "border-red-400 focus:border-red-500 focus:ring-red-500"
                          : "border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                      }`}
                    />

                    {errors.fullName && (
                      <p className="mt-1 text-xs font-medium text-red-600">
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  {/* EMAIL */}

                  <div className="sm:col-span-2">
                    <label className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-gray-700">
                      <span>✉️</span>
                      Email Address
                    </label>

                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => handleChange("email", e.target.value)}
                      data-error={!!errors.email}
                      placeholder="e.g. rahul@example.com"
                      className={`w-full rounded-lg border px-4 py-2.5 text-sm outline-none transition focus:ring-1 ${
                        errors.email
                          ? "border-red-400 focus:border-red-500 focus:ring-red-500"
                          : "border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                      }`}
                    />

                    {errors.email && (
                      <p className="mt-1 text-xs font-medium text-red-600">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  {/* PHONE */}

                  <div className="sm:col-span-2">
                    <label className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-gray-700">
                      <span>📱</span>
                      Phone Number
                    </label>

                    <div className="flex">
                      <span className="flex items-center rounded-l-lg border border-r-0 border-gray-300 bg-gray-50 px-3 text-sm text-gray-500">
                        +91
                      </span>

                      <input
                        type="tel"
                        value={form.phone}
                        onChange={(e) =>
                          handleChange(
                            "phone",
                            e.target.value.replace(/\D/g, "").slice(0, 10),
                          )
                        }
                        data-error={!!errors.phone}
                        placeholder="10-digit mobile number"
                        className={`w-full rounded-r-lg border px-4 py-2.5 text-sm outline-none transition focus:ring-1 ${
                          errors.phone
                            ? "border-red-400 focus:border-red-500 focus:ring-red-500"
                            : "border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                        }`}
                      />
                    </div>

                    {errors.phone && (
                      <p className="mt-1 text-xs font-medium text-red-600">
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  {/* ADDRESS */}

                  <div className="sm:col-span-2">
                    <label className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-gray-700">
                      <span>🏠</span>
                      Address
                    </label>

                    <textarea
                      value={form.address}
                      onChange={(e) => handleChange("address", e.target.value)}
                      data-error={!!errors.address}
                      rows={3}
                      placeholder="e.g. Flat 402, Shanti Apartments, MG Road"
                      className={`w-full resize-none rounded-lg border px-4 py-2.5 text-sm outline-none transition focus:ring-1 ${
                        errors.address
                          ? "border-red-400 focus:border-red-500 focus:ring-red-500"
                          : "border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                      }`}
                    />

                    {errors.address && (
                      <p className="mt-1 text-xs font-medium text-red-600">
                        {errors.address}
                      </p>
                    )}
                  </div>

                  {/* CITY */}

                  <div>
                    <label className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-gray-700">
                      <span>🏙️</span>
                      City
                    </label>

                    <input
                      type="text"
                      value={form.city}
                      onChange={(e) => handleChange("city", e.target.value)}
                      data-error={!!errors.city}
                      placeholder="e.g. Pune"
                      className={`w-full rounded-lg border px-4 py-2.5 text-sm outline-none transition focus:ring-1 ${
                        errors.city
                          ? "border-red-400 focus:border-red-500 focus:ring-red-500"
                          : "border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                      }`}
                    />

                    {errors.city && (
                      <p className="mt-1 text-xs font-medium text-red-600">
                        {errors.city}
                      </p>
                    )}
                  </div>

                  {/* STATE */}

                  <div>
                    <label className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-gray-700">
                      <span>🗺️</span>
                      State
                    </label>

                    <select
                      value={form.state}
                      onChange={(e) => handleChange("state", e.target.value)}
                      data-error={!!errors.state}
                      className={`w-full rounded-lg border bg-white px-4 py-2.5 text-sm outline-none transition focus:ring-1 ${
                        errors.state
                          ? "border-red-400 focus:border-red-500 focus:ring-red-500"
                          : "border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                      }`}
                    >
                      <option value="">Select state</option>

                      {INDIAN_STATES.map((state) => (
                        <option key={state} value={state}>
                          {state}
                        </option>
                      ))}
                    </select>

                    {errors.state && (
                      <p className="mt-1 text-xs font-medium text-red-600">
                        {errors.state}
                      </p>
                    )}
                  </div>

                  {/* PINCODE */}

                  <div>
                    <label className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-gray-700">
                      <span>📮</span>
                      Pincode
                    </label>

                    <input
                      type="text"
                      value={form.pincode}
                      onChange={(e) =>
                        handleChange(
                          "pincode",
                          e.target.value.replace(/\D/g, "").slice(0, 6),
                        )
                      }
                      data-error={!!errors.pincode}
                      placeholder="e.g. 422001"
                      className={`w-full rounded-lg border px-4 py-2.5 text-sm outline-none transition focus:ring-1 ${
                        errors.pincode
                          ? "border-red-400 focus:border-red-500 focus:ring-red-500"
                          : "border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                      }`}
                    />

                    {errors.pincode && (
                      <p className="mt-1 text-xs font-medium text-red-600">
                        {errors.pincode}
                      </p>
                    )}
                  </div>
                </div>

                {/* DELIVERY NOTE */}

                <div className="mt-5 flex items-start gap-3 rounded-xl bg-green-50 px-4 py-3">
                  <span className="mt-0.5 text-lg">🚚</span>

                  <div>
                    <p className="text-xs font-bold text-green-700">
                      Fast & Reliable Delivery
                    </p>

                    <p className="mt-0.5 text-[11px] text-green-600">
                      We&apos;ll deliver your order safely to the address
                      provided above.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* =================================
                CART ITEMS PREVIEW
            ================================== */}

            <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">
                    Items in Order
                  </h2>

                  <p className="mt-1 text-xs text-gray-500">
                    {cartCount} {cartCount === 1 ? "item" : "items"} ready for
                    delivery
                  </p>
                </div>

                <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-orange-600">
                  {cartCount}
                </span>
              </div>

              <div className="mt-4 divide-y divide-gray-100">
                {cartItems.map((item) => (
                  <div key={item._id} className="flex items-center gap-4 py-3">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-50">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="h-full w-full object-contain p-1.5"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-sm font-semibold text-gray-900">
                        {item.title}
                      </p>

                      <p className="text-xs text-gray-500">
                        Qty: {item.quantity}
                      </p>
                    </div>

                    <p className="text-sm font-bold text-gray-900">
                      {formatINR(item.price * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* BACK TO CART */}

            <Link
              href="/cart"
              className="inline-block text-sm font-semibold text-gray-600 transition hover:text-orange-600"
            >
              ← Back to Cart
            </Link>
          </div>

          {/* ===================================
              RIGHT SIDE — ORDER SUMMARY
          ==================================== */}

          <div className="lg:sticky lg:top-24">
            <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100">
              {/* SUMMARY HEADER */}

              <div className="border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white px-6 py-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-extrabold text-gray-900">
                      Order Summary
                    </h2>

                    <p className="mt-1 text-xs text-gray-500">
                      Review your order before placing it
                    </p>
                  </div>

                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 text-lg">
                    🧾
                  </div>
                </div>
              </div>

              {/* SUMMARY CONTENT */}

              <div className="p-6">
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <span>Price ({cartCount} items)</span>

                    <span className="font-medium text-gray-900">
                      {formatINR(subtotal)}
                    </span>
                  </div>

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

                  <div className="flex justify-between text-gray-600">
                    <span>Estimated tax</span>

                    <span className="font-medium text-gray-900">
                      {formatINR(estimatedTax)}
                    </span>
                  </div>
                </div>

                {!isFreeShipping && (
                  <div className="mt-4 rounded-lg bg-orange-50 px-3 py-2 text-xs font-medium text-orange-700">
                    Add {formatINR(FREE_SHIPPING_THRESHOLD - subtotal)} more to
                    get FREE delivery.
                  </div>
                )}

                {isFreeShipping && (
                  <div className="mt-4 rounded-lg bg-green-50 px-3 py-2 text-xs font-semibold text-green-700">
                    🎉 You unlocked FREE delivery!
                  </div>
                )}

                <hr className="my-5 border-gray-200" />

                {/* PREMIUM SAVINGS */}
                {totalSavings > 0 && (
                  <div className="mb-4 flex items-center justify-between rounded-xl border border-green-100 bg-green-50 px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100">
                        🎉
                      </div>

                      <div>
                        <p className="text-xs font-bold text-green-700">
                          You&apos;re Saving
                        </p>

                        <p className="text-[11px] text-green-600">
                          Free shipping unlocked
                        </p>
                      </div>
                    </div>

                    <span className="text-sm font-extrabold text-green-700">
                      {formatINR(totalSavings)}
                    </span>
                  </div>
                )}

                {/* FINAL TOTAL */}
                <div className="rounded-xl bg-gray-50 px-4 py-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-gray-500">
                        Total Amount
                      </p>

                      <p className="text-base font-bold text-gray-900">
                        Order Total
                      </p>
                    </div>

                    <span className="text-2xl font-extrabold text-gray-900">
                      {formatINR(orderTotal)}
                    </span>
                  </div>
                </div>

                <p className="mt-2 text-xs text-gray-400">
                  Final total is calculated by the server from current product
                  prices.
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

                {/* PAYMENT METHOD */}

                <div className="mt-4 rounded-xl border border-gray-200 p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-100">
                        💵
                      </div>

                      <div>
                        <p className="text-sm font-bold text-gray-900">
                          Cash on Delivery
                        </p>

                        <p className="text-[11px] text-gray-500">
                          Pay when your order arrives
                        </p>
                      </div>
                    </div>

                    <span className="rounded-full bg-green-50 px-2 py-1 text-[10px] font-bold text-green-600">
                      SELECTED
                    </span>
                  </div>
                </div>

                {/* ERROR */}

                {submitError && (
                  <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                    {submitError}
                  </p>
                )}

                {/* PLACE ORDER */}

                <button
                  type="button"
                  onClick={handlePlaceOrder}
                  disabled={isSubmitting}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-orange-500 px-6 py-3.5 text-center font-bold text-white shadow-sm transition hover:bg-orange-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                      Placing Order...
                    </>
                  ) : (
                    <>
                      <span>Place Order</span>
                      <span>•</span>
                      <span>{formatINR(orderTotal)}</span>
                    </>
                  )}
                </button>

                {/* TRUST BADGES */}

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
