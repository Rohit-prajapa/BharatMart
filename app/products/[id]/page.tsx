"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";

import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";

interface Product {
  _id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  image: string;
  stock: number;
  rating: number;
}

interface Review {
  _id: string;
  product: string;
  user: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

interface LoggedInUser {
  id: string;
  name: string;
  role: "user" | "admin";
}

export default function ProductDetailsPage() {
  const params = useParams();

  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [currentUser, setCurrentUser] =
    useState<LoggedInUser | null>(null);

  const [quantity, setQuantity] = useState(1);
  const [cartMessage, setCartMessage] = useState("");

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewError, setReviewError] = useState("");

  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewsError, setReviewsError] = useState("");

  const [editingReviewId, setEditingReviewId] =
    useState<string | null>(null);

  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState("");
  const [editLoading, setEditLoading] = useState(false);
  const [reviewActionError, setReviewActionError] = useState("");
  const [reviewActionMessage, setReviewActionMessage] = useState("");
  const [deletingReviewId, setDeletingReviewId] =
    useState<string | null>(null);

  const id =
    typeof params.id === "string"
      ? params.id
      : Array.isArray(params.id)
        ? params.id[0]
        : "";

  // ============================================================
  // CURRENT USER
  // ============================================================

  useEffect(() => {
    let cancelled = false;

    async function loadCurrentUser() {
      try {
        const response = await fetch("/api/auth/me", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        const data = await response.json();

        if (cancelled) return;

        if (
          response.ok &&
          data.success &&
          data.authenticated &&
          data.user
        ) {
          setCurrentUser(data.user);
        } else {
          setCurrentUser(null);
        }
      } catch (error) {
        console.error("Current User Error:", error);

        if (!cancelled) {
          setCurrentUser(null);
        }
      }
    }

    void loadCurrentUser();

    return () => {
      cancelled = true;
    };
  }, []);

  // ============================================================
  // LOAD PRODUCT
  // ============================================================

  useEffect(() => {
    let cancelled = false;

    async function loadProduct() {
      if (!id) return;

      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `/api/products/${id}`,
          {
            cache: "no-store",
          },
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Product not found",
          );
        }

        if (!cancelled) {
          setProduct(data.product);
        }
      } catch (error) {
        console.error(
          "Product Details Error:",
          error,
        );

        if (!cancelled) {
          setError(
            error instanceof Error
              ? error.message
              : "Failed to load product",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadProduct();

    return () => {
      cancelled = true;
    };
  }, [id]);

  // ============================================================
  // LOAD REVIEWS
  // ============================================================

  useEffect(() => {
    let cancelled = false;

    async function loadReviews() {
      if (!id) return;

      try {
        setReviewsLoading(true);
        setReviewsError("");

        const response = await fetch(
          `/api/products/${id}/reviews`,
          {
            cache: "no-store",
          },
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message ||
              "Failed to fetch reviews",
          );
        }

        if (!cancelled) {
          setReviews(data.reviews || []);
        }
      } catch (error) {
        console.error("Reviews Error:", error);

        if (!cancelled) {
          setReviewsError(
            error instanceof Error
              ? error.message
              : "Failed to fetch reviews",
          );
        }
      } finally {
        if (!cancelled) {
          setReviewsLoading(false);
        }
      }
    }

    void loadReviews();

    return () => {
      cancelled = true;
    };
  }, [id]);

  // ============================================================
  // QUANTITY
  // ============================================================

  const decreaseQuantity = () => {
    setQuantity((previous) =>
      Math.max(1, previous - 1),
    );
  };

  const increaseQuantity = () => {
    if (!product) return;

    setQuantity((previous) =>
      Math.min(product.stock, previous + 1),
    );
  };

  // ============================================================
  // ADD TO CART
  // ============================================================

  const handleAddToCart = () => {
    if (!product || product.stock <= 0) return;

    addToCart({
      ...product,
      quantity,
    });

    setCartMessage(
      `${quantity} × ${product.title} added to cart`,
    );

    window.setTimeout(() => {
      setCartMessage("");
    }, 2500);
  };

  // ============================================================
  // CREATE REVIEW
  // ============================================================

  const handleReviewSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!id) return;

    const comment = reviewComment.trim();

    if (comment.length < 2) {
      setReviewError("Please write a review.");
      return;
    }

    try {
      setReviewLoading(true);
      setReviewError("");
      setReviewMessage("");

      const response = await fetch(
        `/api/products/${id}/reviews`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            rating: reviewRating,
            comment,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
            "Failed to submit review",
        );
      }

      if (data.review) {
        setReviews((previous) => [
          data.review,
          ...previous,
        ]);
      }

      setProduct((previous) =>
        previous
          ? {
              ...previous,
              rating: data.rating,
            }
          : previous,
      );

      setReviewRating(5);
      setReviewComment("");
      setReviewMessage(
        "Review submitted successfully!",
      );
    } catch (error) {
      setReviewError(
        error instanceof Error
          ? error.message
          : "Failed to submit review",
      );
    } finally {
      setReviewLoading(false);
    }
  };

  // ============================================================
  // EDIT REVIEW
  // ============================================================

  const startEditingReview = (
    review: Review,
  ) => {
    setEditingReviewId(review._id);
    setEditRating(review.rating);
    setEditComment(review.comment);
    setReviewActionError("");
    setReviewActionMessage("");
  };

  const cancelEditingReview = () => {
    setEditingReviewId(null);
    setEditRating(5);
    setEditComment("");
    setReviewActionError("");
  };

  // ============================================================
  // UPDATE REVIEW
  // ============================================================

  const handleUpdateReview = async (
    reviewId: string,
  ) => {
    const comment = editComment.trim();

    if (comment.length < 2) {
      setReviewActionError(
        "Review must contain at least 2 characters.",
      );
      return;
    }

    try {
      setEditLoading(true);
      setReviewActionError("");
      setReviewActionMessage("");

      const response = await fetch(
        `/api/products/${id}/reviews/${reviewId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            rating: editRating,
            comment,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
            "Failed to update review",
        );
      }

      setReviews((previous) =>
        previous.map((review) =>
          review._id === reviewId
            ? data.review
            : review,
        ),
      );

      setProduct((previous) =>
        previous
          ? {
              ...previous,
              rating: data.rating,
            }
          : previous,
      );

      setEditingReviewId(null);

      setReviewActionMessage(
        "Review updated successfully!",
      );
    } catch (error) {
      setReviewActionError(
        error instanceof Error
          ? error.message
          : "Failed to update review",
      );
    } finally {
      setEditLoading(false);
    }
  };

  // ============================================================
  // DELETE REVIEW
  // ============================================================

  const handleDeleteReview = async (
    reviewId: string,
  ) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this review?",
    );

    if (!confirmed) return;

    try {
      setDeletingReviewId(reviewId);
      setReviewActionError("");
      setReviewActionMessage("");

      const response = await fetch(
        `/api/products/${id}/reviews/${reviewId}`,
        {
          method: "DELETE",
          credentials: "include",
        },
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
            "Failed to delete review",
        );
      }

      setReviews((previous) =>
        previous.filter(
          (review) => review._id !== reviewId,
        ),
      );

      setProduct((previous) =>
        previous
          ? {
              ...previous,
              rating: data.rating,
            }
          : previous,
      );

      if (editingReviewId === reviewId) {
        setEditingReviewId(null);
      }

      setReviewActionMessage(
        "Review deleted successfully!",
      );
    } catch (error) {
      setReviewActionError(
        error instanceof Error
          ? error.message
          : "Failed to delete review",
      );
    } finally {
      setDeletingReviewId(null);
    }
  };

  // ============================================================
  // HELPERS
  // ============================================================

  const formatReviewDate = (date: string) =>
    new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(date));

  const renderStars = (rating: number) =>
    Array.from(
      { length: 5 },
      (_, index) =>
        index < Math.round(rating)
          ? "★"
          : "☆",
    ).join("");

  // ============================================================
  // LOADING
  // ============================================================

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f3f3f3] px-4 py-20 text-gray-900">
        <div className="mx-auto max-w-xl text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-gray-200 border-t-orange-500" />

          <p className="mt-5 text-base font-semibold text-gray-600">
            Loading product...
          </p>
        </div>
      </main>
    );
  }

  // ============================================================
  // ERROR
  // ============================================================

  if (error || !product) {
    return (
      <main className="min-h-screen bg-[#f3f3f3] px-4 py-16 text-gray-900">
        <div className="mx-auto max-w-xl rounded-2xl border border-gray-200 bg-white p-10 text-center shadow-sm">
          <div className="text-6xl">📦</div>

          <h1 className="mt-5 text-2xl font-black text-gray-950">
            Product Not Found
          </h1>

          <p className="mt-3 text-gray-600">
            {error ||
              "This product is unavailable."}
          </p>

          <Link
            href="/products"
            className="mt-7 inline-flex rounded-xl bg-orange-500 px-6 py-3 font-bold text-white transition hover:bg-orange-600"
          >
            Back to Products
          </Link>
        </div>
      </main>
    );
  }

  const saved = isInWishlist(product._id);

  return (
    <main className="min-h-screen bg-[#f3f3f3] px-3 py-5 text-gray-900 sm:px-5 lg:px-8 lg:py-8">
      <div className="mx-auto max-w-7xl">

        {/* =====================================================
            BREADCRUMB
        ====================================================== */}

        <div className="mb-5 flex flex-wrap items-center gap-2 text-xs font-medium text-gray-500">
          <Link
            href="/"
            className="transition hover:text-orange-600"
          >
            Home
          </Link>

          <span>›</span>

          <Link
            href="/products"
            className="transition hover:text-orange-600"
          >
            Products
          </Link>

          <span>›</span>

          <span className="max-w-[250px] truncate text-gray-700">
            {product.title}
          </span>
        </div>

        {/* =====================================================
            MAIN PRODUCT SECTION
        ====================================================== */}

        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

          <div className="grid lg:grid-cols-[52%_48%]">

            {/* =================================================
                IMAGE SECTION
            ================================================== */}

            <div className="relative border-b border-gray-200 bg-white lg:border-b-0 lg:border-r">

              {/* WISHLIST */}

              <button
                type="button"
                onClick={() =>
                  toggleWishlist(product)
                }
                aria-label={
                  saved
                    ? "Remove from wishlist"
                    : "Add to wishlist"
                }
                className="absolute right-5 top-5 z-20 flex h-12 w-12 items-center justify-center rounded-full border border-gray-200 bg-white text-2xl shadow-md transition hover:scale-105 hover:border-orange-300 hover:shadow-lg"
              >
                {saved ? "❤️" : "🤍"}
              </button>

              {/* OFFER BADGE */}

              <div className="absolute left-5 top-5 z-10 rounded-md bg-orange-500 px-3 py-1.5 text-xs font-black text-white shadow-sm">
                BESTSELLER
              </div>

              {/* IMAGE */}

              <div className="flex min-h-[400px] items-center justify-center bg-white p-8 sm:min-h-[540px] sm:p-12 lg:min-h-[620px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={product.image}
                  alt={product.title}
                  className="max-h-[500px] w-full object-contain transition duration-500 hover:scale-[1.03]"
                />
              </div>

              {/* IMAGE FOOTER */}

              <div className="grid grid-cols-3 border-t border-gray-100 bg-gray-50">
                <div className="border-r border-gray-200 p-4 text-center">
                  <div className="text-xl">🚚</div>
                  <p className="mt-1 text-[11px] font-bold text-gray-600">
                    Fast Delivery
                  </p>
                </div>

                <div className="border-r border-gray-200 p-4 text-center">
                  <div className="text-xl">🔒</div>
                  <p className="mt-1 text-[11px] font-bold text-gray-600">
                    Secure Payment
                  </p>
                </div>

                <div className="p-4 text-center">
                  <div className="text-xl">↩️</div>
                  <p className="mt-1 text-[11px] font-bold text-gray-600">
                    Easy Returns
                  </p>
                </div>
              </div>
            </div>

            {/* =================================================
                PRODUCT INFORMATION
            ================================================== */}

            <div className="p-5 sm:p-8 lg:p-10">

              {/* CATEGORY */}

              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-orange-50 px-3 py-1.5 text-[11px] font-black uppercase tracking-wide text-orange-600 ring-1 ring-orange-100">
                  {product.category}
                </span>

                {product.stock > 0 && (
                  <span className="rounded-full bg-green-50 px-3 py-1.5 text-[11px] font-black text-green-700 ring-1 ring-green-100">
                    ✓ Available
                  </span>
                )}
              </div>

              {/* TITLE */}

              <h1 className="mt-4 text-2xl font-bold leading-tight text-gray-950 sm:text-3xl lg:text-[34px]">
                {product.title}
              </h1>

              {/* RATING */}

              <div className="mt-4 flex flex-wrap items-center gap-3">

                <div className="flex items-center gap-1 rounded-md bg-green-600 px-2.5 py-1.5 text-sm font-black text-white">
                  {Number(product.rating).toFixed(1)}
                  <span className="text-xs">
                    ★
                  </span>
                </div>

                <span className="text-sm font-semibold text-blue-600">
                  {reviews.length}{" "}
                  {reviews.length === 1
                    ? "Rating & Review"
                    : "Ratings & Reviews"}
                </span>

                <span className="text-gray-300">
                  |
                </span>

                <span className="text-sm text-gray-500">
                  Trusted product
                </span>
              </div>

              {/* SEPARATOR */}

              <div className="my-5 border-t border-gray-200" />

              {/* PRICE */}

              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-gray-500">
                  Special Price
                </p>

                <div className="mt-1 flex flex-wrap items-end gap-3">
                  <span className="text-4xl font-black tracking-tight text-gray-950">
                    ₹
                    {Number(
                      product.price,
                    ).toLocaleString("en-IN")}
                  </span>

                  <span className="text-sm text-gray-400 line-through">
                    ₹
                    {Math.round(
                      product.price * 1.18,
                    ).toLocaleString("en-IN")}
                  </span>

                  <span className="rounded-md bg-green-50 px-2 py-1 text-sm font-black text-green-600">
                    18% off
                  </span>
                </div>

                <p className="mt-1 text-xs font-medium text-gray-500">
                  Inclusive of all taxes
                </p>
              </div>

              {/* STOCK */}

              <div className="mt-5">
                {product.stock > 0 ? (
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-sm font-black text-green-600">
                      In Stock
                    </span>

                    <span className="text-sm text-gray-500">
                      Only {product.stock} left
                    </span>
                  </div>
                ) : (
                  <span className="font-black text-red-600">
                    Currently unavailable
                  </span>
                )}
              </div>

              {/* DESCRIPTION */}

              <div className="mt-6 rounded-xl border border-gray-200 bg-gray-50 p-4">
                <h2 className="text-sm font-black text-gray-950">
                  About this product
                </h2>

                <p className="mt-2 text-sm leading-6 text-gray-700">
                  {product.description}
                </p>
              </div>

              {/* DELIVERY */}

              <div className="mt-5 rounded-xl border border-green-200 bg-green-50 p-4">
                <div className="flex items-start gap-3">
                  <div className="text-xl">
                    🚚
                  </div>

                  <div>
                    <p className="text-sm font-black text-green-800">
                      FREE Delivery
                    </p>

                    <p className="mt-1 text-xs leading-5 text-green-700">
                      Fast and secure delivery to your doorstep.
                    </p>
                  </div>
                </div>
              </div>

              {/* QUANTITY */}

              {product.stock > 0 && (
                <div className="mt-6">

                  <p className="mb-3 text-sm font-black text-gray-900">
                    Quantity
                  </p>

                  <div className="flex items-center gap-3">

                    <button
                      type="button"
                      onClick={
                        decreaseQuantity
                      }
                      disabled={
                        quantity <= 1
                      }
                      className="flex h-11 w-11 items-center justify-center rounded-lg border border-gray-300 bg-white text-xl font-black text-gray-900 transition hover:border-gray-500 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      −
                    </button>

                    <div className="flex h-11 min-w-16 items-center justify-center rounded-lg border border-gray-300 bg-white px-4 text-base font-black text-gray-950">
                      {quantity}
                    </div>

                    <button
                      type="button"
                      onClick={
                        increaseQuantity
                      }
                      disabled={
                        quantity >=
                        product.stock
                      }
                      className="flex h-11 w-11 items-center justify-center rounded-lg border border-gray-300 bg-white text-xl font-black text-gray-900 transition hover:border-gray-500 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      +
                    </button>

                    <span className="ml-2 text-xs text-gray-500">
                      Max {product.stock}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center justify-between rounded-xl border border-gray-200 bg-white px-4 py-3">
                    <span className="text-sm font-semibold text-gray-600">
                      Total
                    </span>

                    <strong className="text-xl font-black text-gray-950">
                      ₹
                      {(
                        product.price *
                        quantity
                      ).toLocaleString(
                        "en-IN",
                      )}
                    </strong>
                  </div>
                </div>
              )}

              {/* WISHLIST */}

              <button
                type="button"
                onClick={() =>
                  toggleWishlist(product)
                }
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-5 py-3.5 text-sm font-black text-gray-900 transition hover:border-orange-400 hover:bg-orange-50"
              >
                <span className="text-lg">
                  {saved ? "❤️" : "🤍"}
                </span>

                {saved
                  ? "Remove from Wishlist"
                  : "Add to Wishlist"}
              </button>

              {/* CART MESSAGE */}

              {cartMessage && (
                <div className="mt-4 rounded-xl border border-green-200 bg-green-50 p-3.5 text-sm font-bold text-green-700">
                  ✓ {cartMessage}
                </div>
              )}

              {/* ACTION BUTTONS */}

              <div className="mt-5 grid gap-3 sm:grid-cols-2">

                <button
                  type="button"
                  onClick={
                    handleAddToCart
                  }
                  disabled={
                    product.stock <= 0
                  }
                  className="flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-[#ff9f00] px-5 py-3.5 text-sm font-black text-white shadow-sm transition hover:bg-[#f39100] hover:shadow-md disabled:cursor-not-allowed disabled:bg-gray-300"
                >
                  🛒 Add to Cart
                </button>

                <Link
                  href="/cart"
                  className="flex min-h-[52px] items-center justify-center rounded-xl bg-[#fb641b] px-5 py-3.5 text-sm font-black text-white shadow-sm transition hover:bg-[#e85b17] hover:shadow-md"
                >
                  Buy / View Cart
                </Link>
              </div>

              {/* TRUST FEATURES */}

              <div className="mt-6 border-t border-gray-200 pt-5">

                <div className="grid grid-cols-3 gap-3">

                  <div className="text-center">
                    <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-sm">
                      🚚
                    </div>

                    <p className="mt-2 text-[10px] font-bold text-gray-600">
                      Fast Delivery
                    </p>
                  </div>

                  <div className="border-x border-gray-100 text-center">
                    <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-green-50 text-sm">
                      🔒
                    </div>

                    <p className="mt-2 text-[10px] font-bold text-gray-600">
                      Secure Payment
                    </p>
                  </div>

                  <div className="text-center">
                    <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-orange-50 text-sm">
                      ↩️
                    </div>

                    <p className="mt-2 text-[10px] font-bold text-gray-600">
                      Easy Returns
                    </p>
                  </div>

                </div>
              </div>

            </div>
          </div>
        </section>

        {/* =====================================================
            PRODUCT DESCRIPTION
        ====================================================== */}

        <section className="mt-6 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

          <div className="border-b border-gray-200 px-5 py-5 sm:px-7">
            <h2 className="text-xl font-black text-gray-950">
              Product Description
            </h2>
          </div>

          <div className="p-5 sm:p-7">
            <p className="max-w-5xl text-sm leading-7 text-gray-700 sm:text-[15px]">
              {product.description}
            </p>
          </div>
        </section>

        {/* =====================================================
            WRITE REVIEW
        ====================================================== */}

        <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">

          <div className="flex items-center gap-4">

            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-yellow-50 text-xl">
              ⭐
            </div>

            <div>
              <h2 className="text-xl font-black text-gray-950 sm:text-2xl">
                Write a Review
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Share your experience with this product.
              </p>
            </div>
          </div>

          {!currentUser && (
            <div className="mt-6 rounded-xl border border-yellow-200 bg-yellow-50 p-4 text-sm text-yellow-900">
              Please{" "}
              <Link
                href="/login"
                className="font-black underline hover:no-underline"
              >
                login
              </Link>{" "}
              to write a review.
            </div>
          )}

          {currentUser && (
            <form
              onSubmit={
                handleReviewSubmit
              }
              className="mt-7 max-w-3xl"
            >

              <label className="text-sm font-black text-gray-900">
                Your Rating
              </label>

              <div className="mt-3 flex gap-1">
                {[1, 2, 3, 4, 5].map(
                  (star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() =>
                        setReviewRating(
                          star,
                        )
                      }
                      aria-label={`Rate ${star} stars`}
                      className="rounded-lg p-1 text-3xl transition hover:scale-110"
                    >
                      <span
                        className={
                          star <=
                          reviewRating
                            ? "text-yellow-400"
                            : "text-gray-300"
                        }
                      >
                        ★
                      </span>
                    </button>
                  ),
                )}
              </div>

              <textarea
                value={reviewComment}
                onChange={(event) =>
                  setReviewComment(
                    event.target.value,
                  )
                }
                rows={6}
                maxLength={1000}
                placeholder="Write your review..."
                className="mt-5 w-full resize-y rounded-xl border border-gray-300 bg-white p-4 text-sm leading-6 text-gray-950 placeholder:text-gray-400 outline-none transition focus:border-orange-500 focus:ring-4 focus:ring-orange-100"
              />

              <div className="mt-2 text-right text-xs text-gray-500">
                {reviewComment.length}/1000
              </div>

              {reviewError && (
                <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
                  {reviewError}
                </div>
              )}

              {reviewMessage && (
                <div className="mt-4 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-semibold text-green-700">
                  ✓ {reviewMessage}
                </div>
              )}

              <button
                type="submit"
                disabled={reviewLoading}
                className="mt-5 rounded-xl bg-orange-500 px-7 py-3.5 text-sm font-black text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-gray-400"
              >
                {reviewLoading
                  ? "Submitting..."
                  : "Submit Review"}
              </button>
            </form>
          )}
        </section>

        {/* =====================================================
            CUSTOMER REVIEWS
        ====================================================== */}

        <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

            <div>
              <h2 className="text-xl font-black text-gray-950 sm:text-2xl">
                Customer Reviews
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Reviews from NexCart customers.
              </p>
            </div>

            <span className="w-fit rounded-full bg-orange-50 px-4 py-2 text-sm font-black text-orange-600">
              {reviews.length}{" "}
              {reviews.length === 1
                ? "Review"
                : "Reviews"}
            </span>
          </div>

          {/* ACTION ERROR */}

          {reviewActionError && (
            <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
              {reviewActionError}
            </div>
          )}

          {/* ACTION SUCCESS */}

          {reviewActionMessage && (
            <div className="mt-6 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-semibold text-green-700">
              ✓ {reviewActionMessage}
            </div>
          )}

          {/* LOADING */}

          {reviewsLoading && (
            <div className="mt-8 flex items-center gap-3 text-sm font-medium text-gray-500">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-gray-200 border-t-orange-500" />
              Loading reviews...
            </div>
          )}

          {/* ERROR */}

          {!reviewsLoading &&
            reviewsError && (
              <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {reviewsError}
              </div>
            )}

          {/* EMPTY */}

          {!reviewsLoading &&
            !reviewsError &&
            reviews.length === 0 && (
              <div className="mt-8 rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-10 text-center">

                <div className="text-5xl">
                  ⭐
                </div>

                <h3 className="mt-4 text-xl font-black text-gray-950">
                  No Reviews Yet
                </h3>

                <p className="mt-2 text-sm text-gray-600">
                  Be the first to review this product.
                </p>
              </div>
            )}

          {/* REVIEWS */}

          {!reviewsLoading &&
            reviews.length > 0 && (
              <div className="mt-8 space-y-4">

                {reviews.map((review) => {
                  const isOwner =
                    currentUser?.id ===
                    review.user.toString();

                  const isEditing =
                    editingReviewId ===
                    review._id;

                  return (
                    <article
                      key={review._id}
                      className="rounded-2xl border border-gray-200 bg-white p-5 transition hover:border-gray-300 hover:shadow-sm sm:p-6"
                    >

                      {/* REVIEW HEADER */}

                      <div className="flex flex-col gap-4 sm:flex-row sm:justify-between">

                        <div className="flex items-start gap-3">

                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gray-900 text-sm font-black text-white">
                            {review.userName
                              ?.charAt(0)
                              .toUpperCase() ||
                              "U"}
                          </div>

                          <div>
                            <h3 className="font-black text-gray-950">
                              {review.userName}
                            </h3>

                            {isOwner && (
                              <span className="mt-1 inline-block rounded-full bg-green-50 px-2.5 py-1 text-[10px] font-black text-green-700">
                                Your Review
                              </span>
                            )}
                          </div>

                        </div>

                        <div className="sm:text-right">

                          <div className="text-lg tracking-wide text-yellow-400">
                            {renderStars(
                              review.rating,
                            )}
                          </div>

                          <p className="mt-1 text-xs text-gray-500">
                            {formatReviewDate(
                              review.createdAt,
                            )}
                          </p>

                        </div>
                      </div>

                      {/* EDIT MODE */}

                      {isEditing ? (
                        <div className="mt-6 rounded-xl border border-orange-200 bg-orange-50/50 p-5">

                          <p className="text-sm font-black text-gray-900">
                            Edit Rating
                          </p>

                          <div className="mt-3 flex gap-1">
                            {[1, 2, 3, 4, 5].map(
                              (star) => (
                                <button
                                  key={star}
                                  type="button"
                                  onClick={() =>
                                    setEditRating(
                                      star,
                                    )
                                  }
                                  className="rounded-lg p-1 text-2xl transition hover:scale-110"
                                >
                                  <span
                                    className={
                                      star <=
                                      editRating
                                        ? "text-yellow-400"
                                        : "text-gray-300"
                                    }
                                  >
                                    ★
                                  </span>
                                </button>
                              ),
                            )}
                          </div>

                          <textarea
                            value={
                              editComment
                            }
                            onChange={(event) =>
                              setEditComment(
                                event.target
                                  .value,
                              )
                            }
                            rows={5}
                            maxLength={1000}
                            placeholder="Edit your review..."
                            className="mt-5 w-full resize-y rounded-xl border border-gray-300 bg-white p-4 text-sm text-gray-950 placeholder:text-gray-400 outline-none transition focus:border-orange-500 focus:ring-4 focus:ring-orange-100"
                          />

                          <div className="mt-4 flex flex-wrap gap-3">

                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateReview(
                                  review._id,
                                )
                              }
                              disabled={
                                editLoading
                              }
                              className="rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-black text-white transition hover:bg-orange-600 disabled:bg-gray-400"
                            >
                              {editLoading
                                ? "Saving..."
                                : "Save Changes"}
                            </button>

                            <button
                              type="button"
                              onClick={
                                cancelEditingReview
                              }
                              disabled={
                                editLoading
                              }
                              className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-bold text-gray-800 transition hover:bg-gray-100"
                            >
                              Cancel
                            </button>

                          </div>
                        </div>
                      ) : (
                        <p className="mt-5 whitespace-pre-wrap text-sm leading-7 text-gray-700">
                          {review.comment}
                        </p>
                      )}

                      {/* OWNER ACTIONS */}

                      {isOwner &&
                        !isEditing && (
                          <div className="mt-5 flex flex-wrap gap-3 border-t border-gray-200 pt-5">

                            <button
                              type="button"
                              onClick={() =>
                                startEditingReview(
                                  review,
                                )
                              }
                              className="rounded-lg border border-gray-300 bg-white px-5 py-2 text-sm font-bold text-gray-800 transition hover:bg-gray-50"
                            >
                              ✏️ Edit Review
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                handleDeleteReview(
                                  review._id,
                                )
                              }
                              disabled={
                                deletingReviewId ===
                                review._id
                              }
                              className="rounded-lg border border-red-300 bg-white px-5 py-2 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                            >
                              {deletingReviewId ===
                              review._id
                                ? "Deleting..."
                                : "🗑️ Delete Review"}
                            </button>

                          </div>
                        )}

                    </article>
                  );
                })}

              </div>
            )}
        </section>

        {/* =====================================================
            BOTTOM BRAND / TRUST SECTION
        ====================================================== */}

        <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">

          <div className="grid gap-5 sm:grid-cols-3">

            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-orange-50 text-lg">
                🛒
              </div>

              <div>
                <p className="text-sm font-black text-gray-950">
                  Shop with NexCart
                </p>

                <p className="text-xs text-gray-500">
                  Quality products at great prices
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-green-50 text-lg">
                ✓
              </div>

              <div>
                <p className="text-sm font-black text-gray-950">
                  Trusted Shopping
                </p>

                <p className="text-xs text-gray-500">
                  Secure and reliable experience
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50 text-lg">
                💬
              </div>

              <div>
                <p className="text-sm font-black text-gray-950">
                  Customer Support
                </p>

                <p className="text-xs text-gray-500">
                  We are here to help
                </p>
              </div>
            </div>

          </div>
        </section>

        <div className="h-10" />
      </div>
    </main>
  );
}