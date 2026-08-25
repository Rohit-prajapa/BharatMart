"use client";

import Link from "next/link";

import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";

export default function WishlistPage() {
  const { addToCart } = useCart();

  const {
    wishlistItems,
    removeFromWishlist,
    clearWishlist,
  } = useWishlist();

  // ============================================================
  // ADD PRODUCT TO CART
  // ============================================================

  const handleAddToCart = (
    product: (typeof wishlistItems)[number],
  ) => {
    if (product.stock <= 0) {
      return;
    }

    addToCart({
      ...product,
      quantity: 1,
    });
  };

  // ============================================================
  // EMPTY WISHLIST
  // ============================================================

  if (wishlistItems.length === 0) {
    return (
      <main className="min-h-screen bg-[#f5f7fa] px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto flex min-h-[70vh] max-w-xl items-center justify-center">
          <div className="w-full overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
            <div className="h-2 bg-orange-500" />

            <div className="p-8 text-center sm:p-12">
              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-pink-50 text-5xl">
                ❤️
              </div>

              <p className="mt-6 text-xs font-black uppercase tracking-[0.2em] text-orange-500">
                NexCart
              </p>

              <h1 className="mt-2 text-3xl font-black tracking-tight text-gray-950">
                Your Wishlist is Empty
              </h1>

              <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-gray-500">
                Save products you love and come back to them anytime.
                Your favorite products will appear here.
              </p>

              <Link
                href="/products"
                className="mt-8 inline-flex items-center justify-center rounded-xl bg-orange-500 px-8 py-3.5 text-sm font-black text-white shadow-sm transition hover:bg-orange-600 active:scale-[0.98]"
              >
                Explore Products →
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  // ============================================================
  // WISHLIST PAGE
  // ============================================================

  return (
    <main className="min-h-screen bg-[#f5f7fa] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="mx-auto max-w-7xl">

        {/* ======================================================
            HEADER
        ======================================================= */}

        <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="rounded-full bg-pink-50 px-3 py-1 text-xs font-black uppercase tracking-widest text-pink-600">
                ❤️ Saved Items
              </span>

              <span className="text-xs font-semibold text-gray-400">
                NexCart
              </span>
            </div>

            <h1 className="text-3xl font-black tracking-tight text-gray-950 sm:text-4xl">
              My Wishlist
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              You have{" "}
              <span className="font-black text-gray-950">
                {wishlistItems.length}
              </span>{" "}
              saved{" "}
              {wishlistItems.length === 1
                ? "product"
                : "products"}
              .
            </p>
          </div>

          <button
            type="button"
            onClick={clearWishlist}
            className="self-start rounded-xl border border-red-200 bg-white px-5 py-3 text-sm font-black text-red-600 shadow-sm transition hover:bg-red-50 sm:self-auto"
          >
            Clear Wishlist
          </button>
        </div>

        {/* ======================================================
            INFO CARDS
        ======================================================= */}

        <div className="mb-7 grid gap-3 sm:grid-cols-3">

          <div className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-pink-50">
              ❤️
            </div>

            <div>
              <p className="text-xs font-black text-gray-950">
                Saved for Later
              </p>

              <p className="mt-0.5 text-[10px] text-gray-500">
                Keep your favorites here
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50">
              🛒
            </div>

            <div>
              <p className="text-xs font-black text-gray-950">
                Easy Shopping
              </p>

              <p className="mt-0.5 text-[10px] text-gray-500">
                Add favorites directly to cart
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50">
              🚚
            </div>

            <div>
              <p className="text-xs font-black text-gray-950">
                Fast Delivery
              </p>

              <p className="mt-0.5 text-[10px] text-gray-500">
                Shop whenever you are ready
              </p>
            </div>
          </div>

        </div>

        {/* ======================================================
            PRODUCT GRID
        ======================================================= */}

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

          {wishlistItems.map((product) => {
            const isOutOfStock =
              product.stock <= 0;

            const isLowStock =
              product.stock > 0 &&
              product.stock <= 5;

            return (
              <article
                key={product._id}
                className="group relative flex overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >

                {/* REMOVE HEART */}

                <button
                  type="button"
                  onClick={() =>
                    removeFromWishlist(
                      product._id,
                    )
                  }
                  aria-label={`Remove ${product.title} from wishlist`}
                  title="Remove from wishlist"
                  className="absolute right-3 top-3 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white text-lg shadow-md transition hover:scale-110 hover:border-red-200 hover:bg-red-50"
                >
                  ❤️
                </button>

                <div className="flex w-full flex-col">

                  {/* =================================================
                      IMAGE
                  ================================================== */}

                  <Link
                    href={`/products/${product._id}`}
                    className="relative flex h-64 items-center justify-center overflow-hidden border-b border-gray-100 bg-gray-50 p-7"
                  >

                    {isOutOfStock && (
                      <span className="absolute left-4 top-4 z-10 rounded-full bg-gray-900 px-3 py-1.5 text-[10px] font-black text-white">
                        OUT OF STOCK
                      </span>
                    )}

                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={product.image}
                      alt={product.title}
                      className={`h-full w-full object-contain transition duration-500 group-hover:scale-105 ${
                        isOutOfStock
                          ? "opacity-50 grayscale"
                          : ""
                      }`}
                    />
                  </Link>

                  {/* =================================================
                      PRODUCT DETAILS
                  ================================================== */}

                  <div className="flex flex-1 flex-col p-5">

                    {/* CATEGORY */}

                    <p className="truncate text-[10px] font-black uppercase tracking-widest text-orange-500">
                      {product.category}
                    </p>

                    {/* TITLE */}

                    <Link
                      href={`/products/${product._id}`}
                    >
                      <h2 className="mt-2 line-clamp-2 min-h-[52px] text-lg font-black leading-6 text-gray-950 transition group-hover:text-orange-600">
                        {product.title}
                      </h2>
                    </Link>

                    {/* DESCRIPTION */}

                    <p className="mt-2 line-clamp-2 min-h-[40px] text-xs leading-5 text-gray-500">
                      {product.description}
                    </p>

                    {/* RATING */}

                    <div className="mt-4 flex items-center gap-2">
                      <span className="rounded-lg bg-green-600 px-2 py-1 text-[10px] font-black text-white">
                        {Number(product.rating).toFixed(1)} ★
                      </span>

                      <span className="text-xs font-semibold text-gray-400">
                        Customer Rating
                      </span>
                    </div>

                    {/* PRICE */}

                    <p className="mt-4 text-2xl font-black text-gray-950">
                      ₹
                      {Number(
                        product.price,
                      ).toLocaleString("en-IN")}
                    </p>

                    {/* STOCK */}

                    <div className="mt-3">
                      {isOutOfStock ? (
                        <span className="text-xs font-black text-red-600">
                          ✕ Currently unavailable
                        </span>
                      ) : isLowStock ? (
                        <span className="text-xs font-black text-amber-600">
                          ⚠ Only {product.stock} left
                        </span>
                      ) : (
                        <span className="text-xs font-black text-green-600">
                          ✓ In Stock ({product.stock})
                        </span>
                      )}
                    </div>

                    {/* =================================================
                        BUTTONS
                    ================================================== */}

                    <div className="mt-auto grid grid-cols-2 gap-2 pt-6">

                      <Link
                        href={`/products/${product._id}`}
                        className="flex items-center justify-center rounded-xl border border-gray-300 bg-white px-3 py-3 text-xs font-black text-gray-900 transition hover:bg-gray-50"
                      >
                        View Details
                      </Link>

                      <button
                        type="button"
                        disabled={isOutOfStock}
                        onClick={() =>
                          handleAddToCart(
                            product,
                          )
                        }
                        className="flex items-center justify-center rounded-xl bg-orange-500 px-3 py-3 text-xs font-black text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400"
                      >
                        {isOutOfStock
                          ? "Unavailable"
                          : "Add to Cart"}
                      </button>

                    </div>

                    {/* REMOVE */}

                    <button
                      type="button"
                      onClick={() =>
                        removeFromWishlist(
                          product._id,
                        )
                      }
                      className="mt-3 w-full rounded-xl px-4 py-2.5 text-xs font-black text-red-500 transition hover:bg-red-50 hover:text-red-700"
                    >
                      Remove from Wishlist
                    </button>

                  </div>
                </div>
              </article>
            );
          })}

        </div>

        {/* ======================================================
            BOTTOM CTA
        ======================================================= */}

        <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-3xl border border-gray-200 bg-white p-6 shadow-sm sm:flex-row">

          <div>
            <p className="text-sm font-black text-gray-950">
              Ready to continue shopping?
            </p>

            <p className="mt-1 text-xs text-gray-500">
              Discover more products and deals on NexCart.
            </p>
          </div>

          <Link
            href="/products"
            className="inline-flex items-center justify-center rounded-xl bg-orange-500 px-6 py-3 text-sm font-black text-white transition hover:bg-orange-600"
          >
            ← Continue Shopping
          </Link>

        </div>

      </div>
    </main>
  );
}