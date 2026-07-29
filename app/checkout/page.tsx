"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCart } from "@/context/CartContext";

interface FormData {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

export default function CheckoutPage() {
  const router = useRouter();

  const { cartItems, clearCart } = useCart();

  const [formData, setFormData] = useState<FormData>({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });

  const [paymentMethod, setPaymentMethod] = useState("cod");

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  // =====================================
  // TOTAL PRICE
  // =====================================

  const totalAmount = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  // =====================================
  // INPUT CHANGE
  // =====================================

  const handleChange = (
    event:
      | React.ChangeEvent<HTMLInputElement>
      | React.ChangeEvent<HTMLTextAreaElement>
      | React.ChangeEvent<HTMLSelectElement>,
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  // =====================================
  // VALIDATION
  // =====================================

  const validateForm = () => {
    if (!formData.fullName.trim()) {
      return "Please enter your full name";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(formData.email)) {
      return "Please enter a valid email address";
    }

    const phoneRegex = /^[6-9]\d{9}$/;

    if (!phoneRegex.test(formData.phone)) {
      return "Please enter a valid 10-digit Indian mobile number";
    }

    if (!formData.address.trim()) {
      return "Please enter your delivery address";
    }

    if (!formData.city.trim()) {
      return "Please enter your city";
    }

    if (!formData.state) {
      return "Please select your state";
    }

    const pincodeRegex = /^[1-9][0-9]{5}$/;

    if (!pincodeRegex.test(formData.pincode)) {
      return "Please enter a valid 6-digit PIN code";
    }

    if (cartItems.length === 0) {
      return "Your cart is empty";
    }

    return "";
  };

  // =====================================
  // PLACE ORDER
  // =====================================

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (loading) {
      return;
    }

    setError("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setLoading(true);

      const items = cartItems.map((item) => ({
        productId: item._id,
        quantity: item.quantity,
      }));

      const response = await fetch("/api/orders", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          customer: {
            fullName: formData.fullName.trim(),

            email: formData.email.trim().toLowerCase(),

            phone: formData.phone.trim(),

            address: formData.address.trim(),

            city: formData.city.trim(),

            state: formData.state,

            pincode: formData.pincode.trim(),
          },

          items,

          paymentMethod,
        }),
      });

      const data = await response.json();

      // Login required
      if (response.status === 401) {
        setError(data.message || "Please login before placing an order");

        return;
      }

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to place order");
      }

      // Clear cart
      clearCart();

      // Go to My Orders
      router.push("/orders");

      router.refresh();
    } catch (error) {
      console.error("Checkout Error:", error);

      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong while placing your order",
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================
  // EMPTY CART
  // =====================================

  if (cartItems.length === 0) {
    return (
      <main className="min-h-screen bg-gray-100 px-4 py-16">
        <div className="mx-auto max-w-xl rounded-2xl bg-white p-10 text-center shadow-sm">
          <div className="text-6xl">🛒</div>

          <h1 className="mt-5 text-3xl font-bold text-gray-900">
            Your cart is empty
          </h1>

          <p className="mt-3 text-gray-500">
            Add some products before proceeding to checkout.
          </p>

          <Link
            href="/products"
            className="mt-6 inline-block rounded-lg bg-black px-6 py-3 font-semibold text-white transition hover:bg-gray-800"
          >
            Continue Shopping
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-7xl">
        {/* Heading */}

        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900">Checkout</h1>

          <p className="mt-2 text-gray-600">
            Complete your delivery information to place your order.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* =================================
              CHECKOUT FORM
          ================================= */}

          <div className="lg:col-span-2">
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl bg-white p-6 shadow-sm sm:p-8"
            >
              <h2 className="mb-6 text-2xl font-bold text-gray-900">
                Delivery Information
              </h2>

              {/* Error */}

              {error && (
                <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-600">
                  {error}
                </div>
              )}

              <div className="grid gap-5 sm:grid-cols-2">
                {/* Full Name */}

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Full Name *
                  </label>

                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    autoComplete="name"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-black"
                  />
                </div>

                {/* Email */}

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Email *
                  </label>

                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="example@gmail.com"
                    autoComplete="email"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-black"
                  />
                </div>

                {/* Phone */}

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Mobile Number *
                  </label>

                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={(event) => {
                      const value = event.target.value.replace(/\D/g, "");

                      if (value.length <= 10) {
                        setFormData((previous) => ({
                          ...previous,
                          phone: value,
                        }));

                        setError("");
                      }
                    }}
                    placeholder="9876543210"
                    maxLength={10}
                    autoComplete="tel"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-black"
                  />
                </div>

                {/* Address */}

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Full Address *
                  </label>

                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="House/Flat No., Street, Area, Landmark"
                    rows={4}
                    autoComplete="street-address"
                    className="w-full resize-none rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-black"
                  />
                </div>

                {/* City */}

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    City *
                  </label>

                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="Pune"
                    autoComplete="address-level2"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-black"
                  />
                </div>

                {/* State */}

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    State *
                  </label>

                  <select
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    autoComplete="address-level1"
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900 outline-none focus:border-black"
                  >
                    <option value="">Select State</option>

                    <option value="Andhra Pradesh">Andhra Pradesh</option>

                    <option value="Arunachal Pradesh">Arunachal Pradesh</option>

                    <option value="Assam">Assam</option>

                    <option value="Bihar">Bihar</option>

                    <option value="Chhattisgarh">Chhattisgarh</option>

                    <option value="Goa">Goa</option>

                    <option value="Gujarat">Gujarat</option>

                    <option value="Haryana">Haryana</option>

                    <option value="Himachal Pradesh">Himachal Pradesh</option>

                    <option value="Jharkhand">Jharkhand</option>

                    <option value="Karnataka">Karnataka</option>

                    <option value="Kerala">Kerala</option>

                    <option value="Madhya Pradesh">Madhya Pradesh</option>

                    <option value="Maharashtra">Maharashtra</option>

                    <option value="Manipur">Manipur</option>

                    <option value="Meghalaya">Meghalaya</option>

                    <option value="Mizoram">Mizoram</option>

                    <option value="Nagaland">Nagaland</option>

                    <option value="Odisha">Odisha</option>

                    <option value="Punjab">Punjab</option>

                    <option value="Rajasthan">Rajasthan</option>

                    <option value="Sikkim">Sikkim</option>

                    <option value="Tamil Nadu">Tamil Nadu</option>

                    <option value="Telangana">Telangana</option>

                    <option value="Tripura">Tripura</option>

                    <option value="Uttar Pradesh">Uttar Pradesh</option>

                    <option value="Uttarakhand">Uttarakhand</option>

                    <option value="West Bengal">West Bengal</option>

                    <option value="Delhi">Delhi</option>

                    <option value="Jammu and Kashmir">Jammu and Kashmir</option>

                    <option value="Ladakh">Ladakh</option>

                    <option value="Chandigarh">Chandigarh</option>

                    <option value="Puducherry">Puducherry</option>
                  </select>
                </div>

                {/* PIN Code */}

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    PIN Code *
                  </label>

                  <input
                    type="text"
                    name="pincode"
                    value={formData.pincode}
                    onChange={(event) => {
                      const value = event.target.value.replace(/\D/g, "");

                      if (value.length <= 6) {
                        setFormData((previous) => ({
                          ...previous,
                          pincode: value,
                        }));

                        setError("");
                      }
                    }}
                    placeholder="411001"
                    maxLength={6}
                    inputMode="numeric"
                    autoComplete="postal-code"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-black"
                  />
                </div>
              </div>

              {/* =============================
                  PAYMENT METHOD
              ============================== */}

              <div className="mt-8 border-t pt-7">
                <h2 className="text-2xl font-bold text-gray-900">
                  Payment Method
                </h2>

                <div className="mt-5 space-y-3">
                  {/* COD */}

                  <label className="flex cursor-pointer items-center gap-4 rounded-xl border border-gray-300 p-4 transition hover:border-black">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cod"
                      checked={paymentMethod === "cod"}
                      onChange={(event) => setPaymentMethod(event.target.value)}
                    />

                    <div>
                      <p className="font-semibold text-gray-900">
                        Cash on Delivery
                      </p>

                      <p className="text-sm text-gray-500">
                        Pay when your order arrives.
                      </p>
                    </div>
                  </label>

                  {/* Online */}

                  <label className="flex cursor-pointer items-center gap-4 rounded-xl border border-gray-300 p-4 transition hover:border-black">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="online"
                      checked={paymentMethod === "online"}
                      onChange={(event) => setPaymentMethod(event.target.value)}
                    />

                    <div>
                      <p className="font-semibold text-gray-900">
                        Online Payment
                      </p>

                      <p className="text-sm text-gray-500">
                        Online payment will be connected in the payment step.
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              {/* Place Order */}

              <button
                type="submit"
                disabled={loading}
                className="mt-8 w-full rounded-xl bg-black px-6 py-4 text-lg font-bold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-400"
              >
                {loading
                  ? "Placing Order..."
                  : `Place Order • ₹${totalAmount.toLocaleString("en-IN")}`}
              </button>
            </form>
          </div>

          {/* =================================
              ORDER SUMMARY
          ================================= */}

          <div>
            <div className="sticky top-28 rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="text-2xl font-bold text-gray-900">
                Order Summary
              </h2>

              <div className="mt-5 space-y-4">
                {cartItems.map((item) => (
                  <div key={item._id} className="flex gap-4 border-b pb-4">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.title}
                        className="h-16 w-16 rounded-lg object-contain"
                      />
                    ) : (
                      <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-gray-100">
                        📦
                      </div>
                    )}

                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">
                        {item.title}
                      </p>

                      <p className="mt-1 text-sm text-gray-500">
                        Qty: {item.quantity}
                      </p>
                    </div>

                    <p className="font-semibold text-gray-900">
                      ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-5 space-y-3">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>

                  <span>₹{totalAmount.toLocaleString("en-IN")}</span>
                </div>

                <div className="flex justify-between text-gray-600">
                  <span>Delivery</span>

                  <span className="font-semibold text-green-600">FREE</span>
                </div>

                <div className="border-t pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-bold text-gray-900">
                      Total
                    </span>

                    <span className="text-2xl font-bold text-gray-900">
                      ₹{totalAmount.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
              </div>

              <p className="mt-5 text-center text-xs text-gray-500">
                🔒 Your checkout information is securely processed.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
