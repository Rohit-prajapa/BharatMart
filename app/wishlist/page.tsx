"use client";

import Link from "next/link";

import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";

export default function WishlistPage() {
  const { addToCart } = useCart();

  const { wishlistItems, removeFromWishlist, clearWishlist } = useWishlist();

  // ==========================================
  // ADD PRODUCT TO CART
  // ==========================================

  const handleAddToCart = (product: (typeof wishlistItems)[number]) => {
    if (product.stock <= 0) {
      return;
    }

    addToCart({
      ...product,
      quantity: 1,
    });
  };

  // ==========================================
  // EMPTY WISHLIST
  // ==========================================

  if (wishlistItems.length === 0) {
    return (
      <main className="min-h-[70vh] bg-gray-50 px-4 py-16">
        <div className="mx-auto max-w-xl rounded-2xl bg-white p-10 text-center shadow-sm">
          <div className="text-6xl">❤️</div>

          <h1 className="mt-5 text-3xl font-bold text-gray-900">
            Your Wishlist is Empty
          </h1>

          <p className="mt-3 text-gray-600">
            Save products you like and come back to them anytime.
          </p>

          <Link
            href="/products"
            className="mt-7 inline-block rounded-xl bg-black px-7 py-3 font-semibold text-white transition hover:bg-gray-800"
          >
            Explore Products
          </Link>
        </div>
      </main>
    );
  }

  // ==========================================
  // WISHLIST PAGE
  // ==========================================

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-7xl">
        {/* HEADER */}

        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-gray-500">
              BharatMart
            </p>

            <h1 className="mt-2 text-3xl font-bold text-gray-900 sm:text-4xl">
              ❤️ My Wishlist
            </h1>

            <p className="mt-2 text-gray-600">
              You have{" "}
              <span className="font-semibold text-gray-900">
                {wishlistItems.length}
              </span>{" "}
              saved {wishlistItems.length === 1 ? "product" : "products"}.
            </p>
          </div>

          <button
            type="button"
            onClick={clearWishlist}
            className="self-start rounded-xl border border-red-300 px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 sm:self-auto"
          >
            Clear Wishlist
          </button>
        </div>

        {/* PRODUCT GRID */}

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {wishlistItems.map((product) => (
            <article
              key={product._id}
              className="relative flex overflow-hidden rounded-2xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex w-full flex-col">
                {/* REMOVE BUTTON */}

                <button
                  type="button"
                  onClick={() => removeFromWishlist(product._id)}
                  aria-label={`Remove ${product.title} from wishlist`}
                  title="Remove from wishlist"
                  className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white text-lg shadow-md transition hover:scale-110 hover:bg-red-50"
                >
                  ❤️
                </button>

                {/* IMAGE */}

                <Link
                  href={`/products/${product._id}`}
                  className="flex h-60 items-center justify-center bg-gray-100 p-6"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={product.image}
                    alt={product.title}
                    className="h-full w-full object-contain"
                  />
                </Link>

                {/* PRODUCT DETAILS */}

                <div className="flex flex-1 flex-col p-5">
                  {/* CATEGORY */}

                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                    {product.category}
                  </p>

                  {/* TITLE */}

                  <Link href={`/products/${product._id}`}>
                    <h2 className="mt-2 line-clamp-2 text-lg font-bold text-gray-900 transition hover:underline">
                      {product.title}
                    </h2>
                  </Link>

                  {/* DESCRIPTION */}

                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-gray-600">
                    {product.description}
                  </p>

                  {/* RATING */}

                  <div className="mt-4 flex items-center gap-2">
                    <span>⭐</span>

                    <span className="text-sm font-semibold text-gray-700">
                      {product.rating} / 5
                    </span>
                  </div>

                  {/* PRICE */}

                  <p className="mt-3 text-2xl font-bold text-gray-900">
                    ₹{Number(product.price).toLocaleString("en-IN")}
                  </p>

                  {/* STOCK */}

                  <div className="mt-2">
                    {product.stock > 0 ? (
                      <span className="text-sm font-semibold text-green-600">
                        ✓ In Stock ({product.stock})
                      </span>
                    ) : (
                      <span className="text-sm font-semibold text-red-600">
                        Out of Stock
                      </span>
                    )}
                  </div>

                  {/* BUTTONS */}

                  <div className="mt-auto grid grid-cols-2 gap-3 pt-6">
                    <Link
                      href={`/products/${product._id}`}
                      className="rounded-xl border border-gray-300 px-4 py-3 text-center text-sm font-semibold text-gray-900 transition hover:bg-gray-50"
                    >
                      View
                    </Link>

                    <button
                      type="button"
                      disabled={product.stock <= 0}
                      onClick={() => handleAddToCart(product)}
                      className="rounded-xl bg-black px-4 py-3 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-300"
                    >
                      {product.stock > 0 ? "Add to Cart" : "Unavailable"}
                    </button>
                  </div>

                  {/* REMOVE TEXT BUTTON */}

                  <button
                    type="button"
                    onClick={() => removeFromWishlist(product._id)}
                    className="mt-3 w-full rounded-xl px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                  >
                    Remove from Wishlist
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* BOTTOM */}

        <div className="mt-10 text-center">
          <Link
            href="/products"
            className="inline-block rounded-xl border border-gray-300 bg-white px-6 py-3 font-semibold text-gray-900 transition hover:bg-gray-100"
          >
            ← Continue Shopping
          </Link>
        </div>
      </div>
    </main>
  );
}
