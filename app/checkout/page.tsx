"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useCart } from "@/context/CartContext";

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

const inputBase =
  "w-full rounded-xl border bg-white px-4 py-3 text-[15px] font-medium text-gray-900 placeholder:text-gray-400 shadow-sm outline-none transition-all duration-200";

const normalInput =
  `${inputBase} border-gray-300 focus:border-orange-500 focus:ring-4 focus:ring-orange-100`;

const errorInput =
  `${inputBase} border-red-400 focus:border-red-500 focus:ring-4 focus:ring-red-100`;

export default function CheckoutPage() {
  const router = useRouter();

  const {
    cartItems,
    cartCount,
    cartTotal,
    clearCart,
  } = useCart();

  const [authChecked, setAuthChecked] =
    useState(false);

  const [isAuthenticated, setIsAuthenticated] =
    useState(false);

  const [form, setForm] =
    useState<ShippingForm>({
      fullName: "",
      email: "",
      phone: "",
      address: "",
      city: "",
      state: "",
      pincode: "",
    });

  const [errors, setErrors] =
    useState<FormErrors>({});

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const [submitError, setSubmitError] =
    useState<string | null>(null);

  const estimatedDelivery = useMemo(
    () => getEstimatedDelivery(),
    [],
  );

  /* =========================================================
     AUTH CHECK
  ========================================================= */

  useEffect(() => {
    let cancelled = false;

    async function checkAuth() {
      try {
        const response = await fetch(
          "/api/auth/me",
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
          },
        );

        if (!response.ok) {
          if (!cancelled) {
            setIsAuthenticated(false);
            setAuthChecked(true);
          }

          router.replace(
            "/login?redirect=/checkout",
          );

          return;
        }

        const data = await response.json();
        const user = data?.user;

        if (cancelled) return;

        if (user) {
          setForm((previous) => ({
            ...previous,
            fullName:
              user.name ||
              previous.fullName,
            email:
              user.email ||
              previous.email,
          }));
        }

        setIsAuthenticated(true);
      } catch (error) {
        console.error(
          "Auth check failed:",
          error,
        );

        if (!cancelled) {
          setIsAuthenticated(false);
        }

        router.replace(
          "/login?redirect=/checkout",
        );
      } finally {
        if (!cancelled) {
          setAuthChecked(true);
        }
      }
    }

    void checkAuth();

    return () => {
      cancelled = true;
    };
  }, [router]);

  /* =========================================================
     EMPTY CART REDIRECT
  ========================================================= */

  useEffect(() => {
    if (
      authChecked &&
      isAuthenticated &&
      cartItems.length === 0
    ) {
      router.replace("/cart");
    }
  }, [
    authChecked,
    isAuthenticated,
    cartItems.length,
    router,
  ]);

  /* =========================================================
     PRICE CALCULATIONS
  ========================================================= */

  const subtotal = cartTotal;

  const isFreeShipping =
    subtotal >= FREE_SHIPPING_THRESHOLD;

  const shippingFee = isFreeShipping
    ? 0
    : STANDARD_SHIPPING_FEE;

  const estimatedTax =
    subtotal * TAX_RATE;

  const orderTotal =
    subtotal +
    shippingFee +
    estimatedTax;

  const shippingSavings =
    isFreeShipping
      ? STANDARD_SHIPPING_FEE
      : 0;

  /* =========================================================
     FORM CHANGE
  ========================================================= */

  const handleChange = (
    field: keyof ShippingForm,
    value: string,
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [field]: undefined,
    }));

    setSubmitError(null);
  };

  /* =========================================================
     VALIDATION
  ========================================================= */

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!form.fullName.trim()) {
      newErrors.fullName =
        "Full name is required.";
    } else if (
      form.fullName.trim().length < 3
    ) {
      newErrors.fullName =
        "Name must be at least 3 characters.";
    }

    if (!form.email.trim()) {
      newErrors.email =
        "Email is required.";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        form.email.trim(),
      )
    ) {
      newErrors.email =
        "Enter a valid email address.";
    }

    if (!form.phone.trim()) {
      newErrors.phone =
        "Phone number is required.";
    } else if (
      !/^[6-9]\d{9}$/.test(
        form.phone.trim(),
      )
    ) {
      newErrors.phone =
        "Enter a valid 10-digit Indian mobile number.";
    }

    if (!form.address.trim()) {
      newErrors.address =
        "Address is required.";
    } else if (
      form.address.trim().length < 10
    ) {
      newErrors.address =
        "Please enter a complete address.";
    }

    if (!form.city.trim()) {
      newErrors.city =
        "City is required.";
    }

    if (!form.state.trim()) {
      newErrors.state =
        "State is required.";
    }

    if (!form.pincode.trim()) {
      newErrors.pincode =
        "Pincode is required.";
    } else if (
      !/^\d{6}$/.test(
        form.pincode.trim(),
      )
    ) {
      newErrors.pincode =
        "Enter a valid 6-digit pincode.";
    }

    setErrors(newErrors);

    return (
      Object.keys(newErrors).length === 0
    );
  };

  /* =========================================================
     PLACE ORDER
  ========================================================= */

  const handlePlaceOrder = async () => {
    setSubmitError(null);

    if (!validateForm()) {
      const firstErrorField =
        document.querySelector(
          "[data-error='true']",
        );

      firstErrorField?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });

      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(
        "/api/orders",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            customer: {
              fullName:
                form.fullName.trim(),
              email:
                form.email.trim(),
              phone:
                form.phone.trim(),
              address:
                form.address.trim(),
              city:
                form.city.trim(),
              state:
                form.state.trim(),
              pincode:
                form.pincode.trim(),
            },

            items: cartItems.map(
              (item) => ({
                productId: item._id,
                quantity: item.quantity,
              }),
            ),

            paymentMethod: "cod",
          }),
        },
      );

      const data =
        await response.json();

      if (
        !response.ok ||
        !data.success
      ) {
        setSubmitError(
          data?.message ||
            "Failed to place order. Please try again.",
        );

        setIsSubmitting(false);
        return;
      }

      clearCart();

      router.push(
        `/order-success/${data.order._id}`,
      );
    } catch (error) {
      console.error(
        "Order placement failed:",
        error,
      );

      setSubmitError(
        "Something went wrong. Please check your connection and try again.",
      );

      setIsSubmitting(false);
    }
  };

  /* =========================================================
     LOADING
  ========================================================= */

  if (
    !authChecked ||
    !isAuthenticated ||
    cartItems.length === 0
  ) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f5f7fa] px-4">

        <div className="w-full max-w-sm rounded-3xl border border-gray-200 bg-white p-8 text-center shadow-lg">

          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 text-3xl">
            🛒
          </div>

          <div className="mx-auto mt-6 h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-orange-500" />

          <p className="mt-5 text-sm font-bold text-gray-700">
            Loading secure checkout...
          </p>

          <p className="mt-1 text-xs text-gray-400">
            Please wait a moment
          </p>

        </div>

      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f5f7fa] px-4 py-6 sm:px-6 lg:px-8 lg:py-10">

      <div className="mx-auto max-w-7xl">

        {/* =====================================================
            HEADER
        ====================================================== */}

        <div className="mb-7">

          <Link
            href="/cart"
            className="group inline-flex items-center gap-2 text-sm font-bold text-gray-600 transition hover:text-orange-600"
          >
            <span className="text-lg transition-transform group-hover:-translate-x-1">
              ←
            </span>

            Back to Cart
          </Link>

          <div className="mt-5 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">

            <div>

              <div className="mb-2 flex items-center gap-2">

                <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-black uppercase tracking-wider text-orange-600">
                  NexCart
                </span>

                <span className="text-xs font-semibold text-gray-400">
                  Secure Shopping
                </span>

              </div>

              <h1 className="text-3xl font-black tracking-tight text-gray-950 sm:text-4xl">
                Checkout
              </h1>

              <p className="mt-2 text-sm text-gray-500">
                Complete your delivery details
                and place your order.
              </p>

            </div>

            <div className="flex w-fit items-center gap-3 rounded-2xl border border-green-200 bg-green-50 px-4 py-3">

              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-100">
                🔒
              </div>

              <div>

                <p className="text-xs font-black text-green-700">
                  Secure Checkout
                </p>

                <p className="mt-0.5 text-[10px] text-green-600">
                  Your information is protected
                </p>

              </div>

            </div>

          </div>

          {/* PROGRESS */}

          <div className="mt-7 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

            <div className="grid grid-cols-4">

              <div className="flex items-center gap-2 p-3 sm:gap-3 sm:p-5">

                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-500 text-sm font-black text-white">
                  ✓
                </div>

                <div className="hidden sm:block">
                  <p className="text-xs font-black text-green-600">
                    Cart
                  </p>
                  <p className="mt-0.5 text-[11px] text-gray-400">
                    Items selected
                  </p>
                </div>

              </div>

              <div className="flex items-center gap-2 border-l border-gray-100 bg-orange-50 p-3 sm:gap-3 sm:p-5">

                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-500 text-sm font-black text-white">
                  2
                </div>

                <div className="hidden sm:block">
                  <p className="text-xs font-black text-orange-600">
                    Address
                  </p>
                  <p className="mt-0.5 text-[11px] text-gray-500">
                    Delivery details
                  </p>
                </div>

              </div>

              <div className="flex items-center gap-2 border-l border-gray-100 p-3 sm:gap-3 sm:p-5">

                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100 text-sm font-black text-gray-400">
                  3
                </div>

                <div className="hidden sm:block">
                  <p className="text-xs font-bold text-gray-400">
                    Payment
                  </p>
                  <p className="mt-0.5 text-[11px] text-gray-400">
                    Payment method
                  </p>
                </div>

              </div>

              <div className="flex items-center gap-2 border-l border-gray-100 p-3 sm:gap-3 sm:p-5">

                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100 text-sm font-black text-gray-400">
                  4
                </div>

                <div className="hidden sm:block">
                  <p className="text-xs font-bold text-gray-400">
                    Complete
                  </p>
                  <p className="mt-0.5 text-[11px] text-gray-400">
                    Order placed
                  </p>
                </div>

              </div>

            </div>

          </div>

        </div>

        {/* =====================================================
            MAIN GRID
        ====================================================== */}

        <div className="grid items-start gap-6 lg:grid-cols-3">

          {/* ===================================================
              LEFT
          ==================================================== */}

          <div className="space-y-6 lg:col-span-2">

            {/* DELIVERY */}

            <section className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">

              <div className="border-b border-gray-200 bg-gradient-to-r from-white via-white to-orange-50 px-5 py-5 sm:px-7">

                <div className="flex items-center justify-between gap-4">

                  <div className="flex items-center gap-4">

                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-orange-100 text-xl">
                      📍
                    </div>

                    <div>

                      <h2 className="text-lg font-black text-gray-950 sm:text-xl">
                        Delivery Information
                      </h2>

                      <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                        Where should we deliver
                        your order?
                      </p>

                    </div>

                  </div>

                  <span className="hidden rounded-full bg-green-50 px-3 py-1.5 text-[10px] font-black text-green-600 sm:block">
                    REQUIRED
                  </span>

                </div>

              </div>

              <div className="p-5 sm:p-7">

                <div className="mb-7 flex items-start gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-4">

                  <span className="text-lg">
                    🔒
                  </span>

                  <div>

                    <p className="text-sm font-black text-blue-800">
                      Your information is secure
                    </p>

                    <p className="mt-1 text-xs leading-5 text-blue-600">
                      Your personal and delivery
                      information is protected
                      and used only for order
                      processing.
                    </p>

                  </div>

                </div>

                <div className="grid gap-5 sm:grid-cols-2">

                  {/* NAME */}

                  <div className="sm:col-span-2">

                    <label
                      htmlFor="fullName"
                      className="mb-2 block text-sm font-black text-gray-800"
                    >
                      Full Name
                    </label>

                    <input
                      id="fullName"
                      type="text"
                      value={form.fullName}
                      onChange={(event) =>
                        handleChange(
                          "fullName",
                          event.target.value,
                        )
                      }
                      data-error={
                        !!errors.fullName
                      }
                      placeholder="Enter your full name"
                      autoComplete="name"
                      className={
                        errors.fullName
                          ? errorInput
                          : normalInput
                      }
                    />

                    {errors.fullName && (
                      <p className="mt-2 text-xs font-bold text-red-600">
                        ⚠ {errors.fullName}
                      </p>
                    )}

                  </div>

                  {/* EMAIL */}

                  <div className="sm:col-span-2">

                    <label
                      htmlFor="email"
                      className="mb-2 block text-sm font-black text-gray-800"
                    >
                      Email Address
                    </label>

                    <input
                      id="email"
                      type="email"
                      value={form.email}
                      onChange={(event) =>
                        handleChange(
                          "email",
                          event.target.value,
                        )
                      }
                      data-error={
                        !!errors.email
                      }
                      placeholder="Enter your email address"
                      autoComplete="email"
                      className={
                        errors.email
                          ? errorInput
                          : normalInput
                      }
                    />

                    {errors.email && (
                      <p className="mt-2 text-xs font-bold text-red-600">
                        ⚠ {errors.email}
                      </p>
                    )}

                  </div>

                  {/* PHONE */}

                  <div className="sm:col-span-2">

                    <label
                      htmlFor="phone"
                      className="mb-2 block text-sm font-black text-gray-800"
                    >
                      Phone Number
                    </label>

                    <div className="flex">

                      <div className="flex h-[50px] shrink-0 items-center rounded-l-xl border border-r-0 border-gray-300 bg-gray-100 px-4 text-sm font-black text-gray-700">
                        +91
                      </div>

                      <input
                        id="phone"
                        type="tel"
                        value={form.phone}
                        onChange={(event) =>
                          handleChange(
                            "phone",
                            event.target.value
                              .replace(/\D/g, "")
                              .slice(0, 10),
                          )
                        }
                        data-error={
                          !!errors.phone
                        }
                        placeholder="10-digit mobile number"
                        autoComplete="tel"
                        className={`rounded-l-none ${
                          errors.phone
                            ? errorInput
                            : normalInput
                        }`}
                      />

                    </div>

                    {errors.phone && (
                      <p className="mt-2 text-xs font-bold text-red-600">
                        ⚠ {errors.phone}
                      </p>
                    )}

                  </div>

                  {/* ADDRESS */}

                  <div className="sm:col-span-2">

                    <label
                      htmlFor="address"
                      className="mb-2 block text-sm font-black text-gray-800"
                    >
                      Full Address
                    </label>

                    <textarea
                      id="address"
                      value={form.address}
                      onChange={(event) =>
                        handleChange(
                          "address",
                          event.target.value,
                        )
                      }
                      data-error={
                        !!errors.address
                      }
                      rows={4}
                      placeholder="House/Flat No., Building, Street, Area, Landmark"
                      autoComplete="street-address"
                      className={`resize-none ${
                        errors.address
                          ? errorInput
                          : normalInput
                      }`}
                    />

                    <p className="mt-1.5 text-[11px] text-gray-400">
                      Include house number,
                      building and nearby
                      landmark.
                    </p>

                    {errors.address && (
                      <p className="mt-2 text-xs font-bold text-red-600">
                        ⚠ {errors.address}
                      </p>
                    )}

                  </div>

                  {/* CITY */}

                  <div>

                    <label
                      htmlFor="city"
                      className="mb-2 block text-sm font-black text-gray-800"
                    >
                      City
                    </label>

                    <input
                      id="city"
                      type="text"
                      value={form.city}
                      onChange={(event) =>
                        handleChange(
                          "city",
                          event.target.value,
                        )
                      }
                      data-error={
                        !!errors.city
                      }
                      placeholder="e.g. Pune"
                      autoComplete="address-level2"
                      className={
                        errors.city
                          ? errorInput
                          : normalInput
                      }
                    />

                    {errors.city && (
                      <p className="mt-2 text-xs font-bold text-red-600">
                        ⚠ {errors.city}
                      </p>
                    )}

                  </div>

                  {/* STATE */}

                  <div>

                    <label
                      htmlFor="state"
                      className="mb-2 block text-sm font-black text-gray-800"
                    >
                      State
                    </label>

                    <select
                      id="state"
                      value={form.state}
                      onChange={(event) =>
                        handleChange(
                          "state",
                          event.target.value,
                        )
                      }
                      data-error={
                        !!errors.state
                      }
                      className={`h-[50px] ${
                        errors.state
                          ? errorInput
                          : normalInput
                      }`}
                    >

                      <option value="">
                        Select your state
                      </option>

                      {INDIAN_STATES.map(
                        (state) => (
                          <option
                            key={state}
                            value={state}
                          >
                            {state}
                          </option>
                        ),
                      )}

                    </select>

                    {errors.state && (
                      <p className="mt-2 text-xs font-bold text-red-600">
                        ⚠ {errors.state}
                      </p>
                    )}

                  </div>

                  {/* PINCODE */}

                  <div>

                    <label
                      htmlFor="pincode"
                      className="mb-2 block text-sm font-black text-gray-800"
                    >
                      Pincode
                    </label>

                    <input
                      id="pincode"
                      type="text"
                      inputMode="numeric"
                      value={form.pincode}
                      onChange={(event) =>
                        handleChange(
                          "pincode",
                          event.target.value
                            .replace(/\D/g, "")
                            .slice(0, 6),
                        )
                      }
                      data-error={
                        !!errors.pincode
                      }
                      placeholder="6-digit pincode"
                      autoComplete="postal-code"
                      className={
                        errors.pincode
                          ? errorInput
                          : normalInput
                      }
                    />

                    {errors.pincode && (
                      <p className="mt-2 text-xs font-bold text-red-600">
                        ⚠ {errors.pincode}
                      </p>
                    )}

                  </div>

                </div>

                {/* DELIVERY FEATURES */}

                <div className="mt-7 grid gap-3 sm:grid-cols-2">

                  <div className="rounded-2xl border border-green-200 bg-green-50 p-4">

                    <div className="flex items-start gap-3">

                      <span className="text-xl">
                        🚚
                      </span>

                      <div>
                        <p className="text-sm font-black text-green-800">
                          Fast Delivery
                        </p>

                        <p className="mt-1 text-xs leading-5 text-green-700">
                          Expected:
                          <span className="ml-1 font-black">
                            {
                              estimatedDelivery
                            }
                          </span>
                        </p>
                      </div>

                    </div>

                  </div>

                  <div className="rounded-2xl border border-purple-200 bg-purple-50 p-4">

                    <div className="flex items-start gap-3">

                      <span className="text-xl">
                        📦
                      </span>

                      <div>
                        <p className="text-sm font-black text-purple-800">
                          Safe Packaging
                        </p>

                        <p className="mt-1 text-xs leading-5 text-purple-700">
                          Carefully packed for
                          safe delivery.
                        </p>
                      </div>

                    </div>

                  </div>

                </div>

              </div>

            </section>

            {/* ORDER ITEMS */}

            <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">

              <div className="flex items-center justify-between">

                <div>

                  <p className="text-[10px] font-black uppercase tracking-widest text-orange-600">
                    Your Cart
                  </p>

                  <h2 className="mt-1 text-lg font-black text-gray-950">
                    Items in Your Order
                  </h2>

                  <p className="mt-1 text-xs text-gray-500">
                    {cartCount}{" "}
                    {cartCount === 1
                      ? "item"
                      : "items"}{" "}
                    ready for delivery
                  </p>

                </div>

                <span className="flex h-10 min-w-10 items-center justify-center rounded-full bg-orange-50 px-3 text-sm font-black text-orange-600">
                  {cartCount}
                </span>

              </div>

              <div className="mt-5 divide-y divide-gray-100">

                {cartItems.map(
                  (item) => (
                    <div
                      key={item._id}
                      className="flex items-center gap-4 py-4"
                    >

                      <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-gray-200 bg-gray-50">

                        <img
                          src={item.image}
                          alt={item.title}
                          className="h-full w-full object-contain p-2"
                        />

                      </div>

                      <div className="min-w-0 flex-1">

                        <p className="line-clamp-2 text-sm font-black text-gray-900">
                          {item.title}
                        </p>

                        <div className="mt-2 flex flex-wrap items-center gap-2">

                          <span className="rounded-lg bg-gray-100 px-2 py-1 text-[10px] font-black text-gray-600">
                            Qty:{" "}
                            {
                              item.quantity
                            }
                          </span>

                          <span className="text-[11px] text-gray-400">
                            ×{" "}
                            {formatINR(
                              item.price,
                            )}{" "}
                            each
                          </span>

                        </div>

                      </div>

                      <p className="shrink-0 text-sm font-black text-gray-950 sm:text-base">
                        {formatINR(
                          item.price *
                            item.quantity,
                        )}
                      </p>

                    </div>
                  ),
                )}

              </div>

              <Link
                href="/cart"
                className="mt-5 inline-flex items-center gap-2 text-sm font-black text-orange-600 transition hover:text-orange-700"
              >
                ← Edit Cart
              </Link>

            </section>

          </div>

          {/* ===================================================
              RIGHT SUMMARY
          ==================================================== */}

          <aside className="lg:sticky lg:top-6">

            <div className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-lg">

              {/* HEADER */}

              <div className="bg-gradient-to-r from-gray-950 to-gray-800 px-5 py-5 text-white sm:px-6">

                <div className="flex items-center justify-between">

                  <div>

                    <p className="text-[10px] font-black uppercase tracking-widest text-orange-400">
                      NexCart
                    </p>

                    <h2 className="mt-1 text-xl font-black">
                      Order Summary
                    </h2>

                  </div>

                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-xl">
                    🧾
                  </div>

                </div>

              </div>

              <div className="p-5 sm:p-6">

                <div className="space-y-4">

                  <div className="flex items-center justify-between text-sm">

                    <span className="text-gray-600">
                      Price ({cartCount}{" "}
                      {cartCount === 1
                        ? "item"
                        : "items"})
                    </span>

                    <span className="font-black text-gray-900">
                      {formatINR(
                        subtotal,
                      )}
                    </span>

                  </div>

                  <div className="flex items-center justify-between text-sm">

                    <span className="text-gray-600">
                      Delivery
                    </span>

                    {isFreeShipping ? (
                      <span className="font-black text-green-600">
                        FREE
                      </span>
                    ) : (
                      <span className="font-black text-gray-900">
                        {formatINR(
                          shippingFee,
                        )}
                      </span>
                    )}

                  </div>

                  <div className="flex items-center justify-between text-sm">

                    <span className="text-gray-600">
                      Estimated Tax
                    </span>

                    <span className="font-black text-gray-900">
                      {formatINR(
                        estimatedTax,
                      )}
                    </span>

                  </div>

                </div>

                {!isFreeShipping && (
                  <div className="mt-5 rounded-2xl border border-orange-200 bg-orange-50 p-3.5">

                    <p className="text-xs font-bold leading-5 text-orange-700">
                      🚚 Add{" "}
                      <span className="font-black">
                        {formatINR(
                          FREE_SHIPPING_THRESHOLD -
                            subtotal,
                        )}
                      </span>{" "}
                      more to unlock FREE
                      delivery.
                    </p>

                  </div>
                )}

                {isFreeShipping && (
                  <div className="mt-5 rounded-2xl border border-green-200 bg-green-50 p-3.5">

                    <p className="text-xs font-black text-green-700">
                      🎉 You unlocked FREE
                      delivery!
                    </p>

                  </div>
                )}

                {shippingSavings > 0 && (
                  <div className="mt-4 flex items-center justify-between rounded-2xl border border-green-200 bg-green-50 p-4">

                    <div className="flex items-center gap-3">

                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-100">
                        🎉
                      </div>

                      <div>
                        <p className="text-xs font-black text-green-800">
                          You&apos;re Saving
                        </p>

                        <p className="mt-0.5 text-[10px] text-green-600">
                          Free shipping
                        </p>
                      </div>

                    </div>

                    <span className="text-sm font-black text-green-700">
                      {formatINR(
                        shippingSavings,
                      )}
                    </span>

                  </div>
                )}

                <div className="my-6 border-t border-dashed border-gray-300" />

                {/* TOTAL */}

                <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">

                  <div className="flex items-end justify-between gap-3">

                    <div>

                      <p className="text-xs font-medium text-gray-500">
                        Total Amount
                      </p>

                      <p className="mt-1 text-lg font-black text-gray-950">
                        Order Total
                      </p>

                    </div>

                    <span className="text-2xl font-black text-gray-950">
                      {formatINR(
                        orderTotal,
                      )}
                    </span>

                  </div>

                </div>

                <p className="mt-2 text-[10px] leading-4 text-gray-400">
                  Final total is securely
                  calculated by the server using
                  current product prices.
                </p>

                {/* DELIVERY */}

                <div className="mt-5 rounded-2xl border border-gray-200 p-4">

                  <div className="flex items-center gap-3">

                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-lg">
                      🚚
                    </div>

                    <div>

                      <p className="text-xs font-black text-gray-900">
                        Estimated Delivery
                      </p>

                      <p className="mt-1 text-xs font-semibold text-gray-500">
                        {estimatedDelivery}
                      </p>

                    </div>

                  </div>

                </div>

                {/* PAYMENT */}

                <div className="mt-4 rounded-2xl border-2 border-green-200 bg-green-50 p-4">

                  <div className="flex items-center justify-between gap-3">

                    <div className="flex items-center gap-3">

                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 text-lg">
                        💵
                      </div>

                      <div>

                        <p className="text-sm font-black text-gray-900">
                          Cash on Delivery
                        </p>

                        <p className="mt-0.5 text-[11px] text-gray-500">
                          Pay when your order arrives
                        </p>

                      </div>

                    </div>

                    <span className="rounded-full bg-green-100 px-2.5 py-1 text-[9px] font-black text-green-700">
                      SELECTED
                    </span>

                  </div>

                </div>

                {/* ERROR */}

                {submitError && (
                  <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-4">

                    <p className="text-xs font-bold leading-5 text-red-700">
                      ⚠️ {submitError}
                    </p>

                  </div>
                )}

                {/* PLACE ORDER */}

                <button
                  type="button"
                  onClick={
                    handlePlaceOrder
                  }
                  disabled={
                    isSubmitting
                  }
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-orange-500 px-5 py-4 text-sm font-black text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600 hover:shadow-xl active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
                >

                  {isSubmitting ? (
                    <>
                      <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />

                      <span>
                        Placing Order...
                      </span>
                    </>
                  ) : (
                    <>
                      <span>
                        🔒
                      </span>

                      <span>
                        Place Order
                      </span>

                      <span className="opacity-70">
                        •
                      </span>

                      <span>
                        {formatINR(
                          orderTotal,
                        )}
                      </span>
                    </>
                  )}

                </button>

                {/* TRUST */}

                <div className="mt-5 grid grid-cols-3 gap-2 border-t border-gray-100 pt-5">

                  <div className="text-center">

                    <div className="text-base">
                      🔒
                    </div>

                    <p className="mt-1 text-[9px] font-bold text-gray-500">
                      Secure
                    </p>

                  </div>

                  <div className="border-x border-gray-100 text-center">

                    <div className="text-base">
                      ↩️
                    </div>

                    <p className="mt-1 text-[9px] font-bold text-gray-500">
                      Easy Returns
                    </p>

                  </div>

                  <div className="text-center">

                    <div className="text-base">
                      ✓
                    </div>

                    <p className="mt-1 text-[9px] font-bold text-gray-500">
                      Verified
                    </p>

                  </div>

                </div>

              </div>

            </div>

            {/* SUPPORT */}

            <div className="mt-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">

              <div className="flex items-center gap-3">

                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50">
                  💬
                </div>

                <div>

                  <p className="text-xs font-black text-gray-900">
                    Need help?
                  </p>

                  <p className="mt-0.5 text-[11px] text-gray-500">
                    We&apos;re here to help with
                    your order.
                  </p>

                </div>

              </div>

            </div>

          </aside>

        </div>

        {/* =====================================================
            TRUST BAR
        ====================================================== */}

        <div className="mt-8 rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">

          <div className="grid gap-5 sm:grid-cols-3">

            <div className="flex items-center gap-3">

              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-green-50 text-lg">
                🔒
              </div>

              <div>

                <p className="text-sm font-black text-gray-900">
                  Secure Checkout
                </p>

                <p className="text-xs text-gray-500">
                  Your information is protected
                </p>

              </div>

            </div>

            <div className="flex items-center gap-3">

              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50 text-lg">
                🚚
              </div>

              <div>

                <p className="text-sm font-black text-gray-900">
                  Reliable Delivery
                </p>

                <p className="text-xs text-gray-500">
                  Safe delivery to your doorstep
                </p>

              </div>

            </div>

            <div className="flex items-center gap-3">

              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-orange-50 text-lg">
                💯
              </div>

              <div>

                <p className="text-sm font-black text-gray-900">
                  Trusted Shopping
                </p>

                <p className="text-xs text-gray-500">
                  Quality products from NexCart
                </p>

              </div>

            </div>

          </div>

        </div>

      </div>

    </main>
  );
}