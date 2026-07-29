"use client";

import Link from "next/link";
import { useCart } from "@/context/CartContext";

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

  // Empty Cart
  if (cartItems.length === 0) {
    return (
      <main className="min-h-screen bg-gray-100 px-6 py-16">
        <div className="mx-auto max-w-4xl rounded-2xl bg-white p-10 text-center shadow-md">
          <div className="mb-4 text-6xl">🛒</div>

          <h1 className="text-3xl font-bold text-gray-900">
            Your cart is empty
          </h1>

          <p className="mt-3 text-gray-600">
            Add some products to your cart and start shopping.
          </p>

          <Link
            href="/#products"
            className="mt-6 inline-block rounded-lg bg-black px-6 py-3 font-medium text-white transition hover:bg-gray-800"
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
          <h1 className="text-4xl font-bold text-gray-900">Shopping Cart</h1>

          <p className="mt-2 text-gray-600">
            {cartCount} {cartCount === 1 ? "item" : "items"} in your cart
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* =========================
              CART PRODUCTS
          ========================== */}

          <div className="space-y-4 lg:col-span-2">
            {cartItems.map((item) => (
              <div
                key={item._id}
                className="flex flex-col gap-5 rounded-2xl bg-white p-5 shadow-sm sm:flex-row"
              >
                {/* Image */}

                <div className="flex h-40 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gray-100 sm:w-40">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-full w-full object-contain p-3"
                  />
                </div>

                {/* Information */}

                <div className="flex flex-1 flex-col justify-between">
                  <div>
                    <p className="text-sm font-medium capitalize text-gray-500">
                      {item.category}
                    </p>

                    <h2 className="mt-1 text-xl font-bold text-gray-900">
                      {item.title}
                    </h2>

                    <p className="mt-2 line-clamp-2 text-sm text-gray-600">
                      {item.description}
                    </p>

                    <p className="mt-3 text-xl font-bold text-gray-900">
                      ₹{item.price.toLocaleString("en-IN")}
                    </p>
                  </div>

                  {/* Quantity + Remove */}

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center overflow-hidden rounded-lg border border-gray-300">
                      <button
                        type="button"
                        onClick={() => decreaseQuantity(item._id)}
                        className="px-4 py-2 text-lg font-bold text-gray-700 transition hover:bg-gray-100"
                      >
                        −
                      </button>

                      <span className="min-w-12 px-3 text-center font-semibold text-gray-900">
                        {item.quantity}
                      </span>

                      <button
                        type="button"
                        onClick={() => increaseQuantity(item._id)}
                        disabled={
                          item.stock !== undefined &&
                          item.quantity >= item.stock
                        }
                        className="px-4 py-2 text-lg font-bold text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item._id)}
                      className="font-medium text-red-600 transition hover:text-red-800"
                    >
                      Remove
                    </button>
                  </div>
                </div>

                {/* Item Subtotal */}

                <div className="sm:text-right">
                  <p className="text-sm text-gray-500">Subtotal</p>

                  <p className="mt-1 text-xl font-bold text-gray-900">
                    ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                  </p>
                </div>
              </div>
            ))}

            {/* Bottom Buttons */}

            <div className="flex flex-wrap justify-between gap-3 pt-3">
              <Link
                href="/#products"
                className="rounded-lg border border-gray-300 bg-white px-5 py-3 font-medium text-gray-800 transition hover:bg-gray-50"
              >
                ← Continue Shopping
              </Link>

              <button
                type="button"
                onClick={clearCart}
                className="rounded-lg border border-red-500 px-5 py-3 font-medium text-red-600 transition hover:bg-red-50"
              >
                Clear Cart
              </button>
            </div>
          </div>

          {/* =========================
              ORDER SUMMARY
          ========================== */}

          <div>
            <div className="sticky top-28 rounded-2xl bg-white p-6 shadow-md">
              <h2 className="text-2xl font-bold text-gray-900">
                Order Summary
              </h2>

              <div className="mt-6 space-y-4">
                <div className="flex justify-between text-gray-600">
                  <span>Items ({cartCount})</span>

                  <span>₹{cartTotal.toLocaleString("en-IN")}</span>
                </div>

                <div className="flex justify-between text-gray-600">
                  <span>Delivery</span>

                  <span className="font-medium text-green-600">FREE</span>
                </div>
              </div>

              <hr className="my-6 border-gray-200" />

              <div className="flex items-center justify-between">
                <span className="text-lg font-bold text-gray-900">Total</span>

                <span className="text-2xl font-bold text-gray-900">
                  ₹{cartTotal.toLocaleString("en-IN")}
                </span>
              </div>

              <p className="mt-2 text-xs text-gray-500">
                Inclusive of all applicable taxes
              </p>

              <Link
                href="/checkout"
                className="mt-6 block w-full rounded-lg bg-black px-6 py-3 text-center font-semibold text-white transition hover:bg-gray-800"
              >
                Proceed to Checkout
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
