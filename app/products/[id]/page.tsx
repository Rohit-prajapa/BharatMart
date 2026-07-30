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

  // ==========================================
  // PRODUCT
  // ==========================================

  const [product, setProduct] = useState<Product | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  // ==========================================
  // LOGGED-IN USER
  // ==========================================

  const [currentUser, setCurrentUser] = useState<LoggedInUser | null>(null);

  // ==========================================
  // CART
  // ==========================================

  const [quantity, setQuantity] = useState(1);

  const [cartMessage, setCartMessage] = useState("");

  // ==========================================
  // NEW REVIEW
  // ==========================================

  const [reviewRating, setReviewRating] = useState(5);

  const [reviewComment, setReviewComment] = useState("");

  const [reviewLoading, setReviewLoading] = useState(false);

  const [reviewMessage, setReviewMessage] = useState("");

  const [reviewError, setReviewError] = useState("");

  // ==========================================
  // REVIEWS
  // ==========================================

  const [reviews, setReviews] = useState<Review[]>([]);

  const [reviewsLoading, setReviewsLoading] = useState(true);

  const [reviewsError, setReviewsError] = useState("");

  // ==========================================
  // EDIT REVIEW
  // ==========================================

  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);

  const [editRating, setEditRating] = useState(5);

  const [editComment, setEditComment] = useState("");

  const [editLoading, setEditLoading] = useState(false);

  const [reviewActionError, setReviewActionError] = useState("");

  const [reviewActionMessage, setReviewActionMessage] = useState("");

  const [deletingReviewId, setDeletingReviewId] = useState<string | null>(null);

  // ==========================================
  // PRODUCT ID
  // ==========================================

  const id =
    typeof params.id === "string"
      ? params.id
      : Array.isArray(params.id)
        ? params.id[0]
        : "";

  // ==========================================
  // GET CURRENT USER
  // ==========================================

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

        if (cancelled) {
          return;
        }

        if (response.ok && data.success && data.authenticated && data.user) {
          setCurrentUser(data.user);
        }
      } catch (error) {
        console.error("Current User Error:", error);
      }
    }

    void loadCurrentUser();

    return () => {
      cancelled = true;
    };
  }, []);

  // ==========================================
  // GET PRODUCT
  // ==========================================

  useEffect(() => {
    let cancelled = false;

    async function loadProduct() {
      if (!id) {
        return;
      }

      try {
        const response = await fetch(`/api/products/${id}`, {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Product not found");
        }

        if (!cancelled) {
          setProduct(data.product);
          setError("");
        }
      } catch (error) {
        console.error("Product Details Error:", error);

        if (!cancelled) {
          setError(
            error instanceof Error ? error.message : "Failed to load product",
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

  // ==========================================
  // GET REVIEWS
  // ==========================================

  useEffect(() => {
    let cancelled = false;

    async function loadReviews() {
      if (!id) {
        return;
      }

      try {
        const response = await fetch(`/api/products/${id}/reviews`, {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to fetch reviews");
        }

        if (!cancelled) {
          setReviews(data.reviews || []);
          setReviewsError("");
        }
      } catch (error) {
        console.error("Reviews Error:", error);

        if (!cancelled) {
          setReviewsError(
            error instanceof Error ? error.message : "Failed to fetch reviews",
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

  // ==========================================
  // CART QUANTITY
  // ==========================================

  const decreaseQuantity = () => {
    setQuantity((previous) => Math.max(1, previous - 1));
  };

  const increaseQuantity = () => {
    if (!product) {
      return;
    }

    setQuantity((previous) => Math.min(product.stock, previous + 1));
  };

  // ==========================================
  // ADD TO CART
  // ==========================================

  const handleAddToCart = () => {
    if (!product || product.stock <= 0) {
      return;
    }

    addToCart({
      ...product,
      quantity,
    });

    setCartMessage(`${quantity} × ${product.title} added to cart`);

    window.setTimeout(() => {
      setCartMessage("");
    }, 2500);
  };

  // ==========================================
  // CREATE REVIEW
  // ==========================================

  const handleReviewSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!id) {
      return;
    }

    const comment = reviewComment.trim();

    if (comment.length < 2) {
      setReviewError("Please write a review.");

      return;
    }

    try {
      setReviewLoading(true);
      setReviewError("");
      setReviewMessage("");

      const response = await fetch(`/api/products/${id}/reviews`, {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        credentials: "include",

        body: JSON.stringify({
          rating: reviewRating,
          comment,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to submit review");
      }

      if (data.review) {
        setReviews((previous) => [data.review, ...previous]);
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

      setReviewMessage("Review submitted successfully!");
    } catch (error) {
      setReviewError(
        error instanceof Error ? error.message : "Failed to submit review",
      );
    } finally {
      setReviewLoading(false);
    }
  };

  // ==========================================
  // START EDITING
  // ==========================================

  const startEditingReview = (review: Review) => {
    setEditingReviewId(review._id);

    setEditRating(review.rating);

    setEditComment(review.comment);

    setReviewActionError("");
    setReviewActionMessage("");
  };

  // ==========================================
  // CANCEL EDIT
  // ==========================================

  const cancelEditingReview = () => {
    setEditingReviewId(null);

    setEditRating(5);

    setEditComment("");

    setReviewActionError("");
  };

  // ==========================================
  // UPDATE REVIEW
  // ==========================================

  const handleUpdateReview = async (reviewId: string) => {
    const comment = editComment.trim();

    if (comment.length < 2) {
      setReviewActionError("Review must contain at least 2 characters.");

      return;
    }

    try {
      setEditLoading(true);
      setReviewActionError("");
      setReviewActionMessage("");

      const response = await fetch(`/api/products/${id}/reviews/${reviewId}`, {
        method: "PATCH",

        headers: {
          "Content-Type": "application/json",
        },

        credentials: "include",

        body: JSON.stringify({
          rating: editRating,
          comment,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to update review");
      }

      // Update review in UI
      setReviews((previous) =>
        previous.map((review) =>
          review._id === reviewId ? data.review : review,
        ),
      );

      // Update product average rating
      setProduct((previous) =>
        previous
          ? {
              ...previous,
              rating: data.rating,
            }
          : previous,
      );

      setEditingReviewId(null);

      setReviewActionMessage("Review updated successfully!");
    } catch (error) {
      setReviewActionError(
        error instanceof Error ? error.message : "Failed to update review",
      );
    } finally {
      setEditLoading(false);
    }
  };

  // ==========================================
  // DELETE REVIEW
  // ==========================================

  const handleDeleteReview = async (reviewId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this review?",
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingReviewId(reviewId);

      setReviewActionError("");
      setReviewActionMessage("");

      const response = await fetch(`/api/products/${id}/reviews/${reviewId}`, {
        method: "DELETE",
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to delete review");
      }

      // Remove from UI
      setReviews((previous) =>
        previous.filter((review) => review._id !== reviewId),
      );

      // Update average rating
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

      setReviewActionMessage("Review deleted successfully!");
    } catch (error) {
      setReviewActionError(
        error instanceof Error ? error.message : "Failed to delete review",
      );
    } finally {
      setDeletingReviewId(null);
    }
  };

  // ==========================================
  // DATE
  // ==========================================

  const formatReviewDate = (date: string) => {
    return new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(date));
  };

  // ==========================================
  // DISPLAY STARS
  // ==========================================

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, index) =>
      index < rating ? "⭐" : "☆",
    ).join("");
  };

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-16">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-black" />

          <p className="mt-4 text-gray-600">Loading product...</p>
        </div>
      </main>
    );
  }

  // ==========================================
  // ERROR
  // ==========================================

  if (error || !product) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-16">
        <div className="mx-auto max-w-xl rounded-2xl bg-white p-10 text-center shadow-sm">
          <div className="text-5xl">📦</div>

          <h1 className="mt-5 text-2xl font-bold">Product Not Found</h1>

          <p className="mt-3 text-gray-600">
            {error || "This product is unavailable."}
          </p>

          <Link
            href="/products"
            className="mt-6 inline-block rounded-xl bg-black px-6 py-3 font-semibold text-white"
          >
            Back to Products
          </Link>
        </div>
      </main>
    );
  }

  const saved = isInWishlist(product._id);

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-7xl">
        {/* =====================================
            BACK
        ====================================== */}

        <Link
          href="/products"
          className="font-semibold text-gray-600 hover:text-black"
        >
          ← Back to Products
        </Link>

        {/* =====================================
            PRODUCT
        ====================================== */}

        <div className="mt-6 grid overflow-hidden rounded-3xl bg-white shadow-sm lg:grid-cols-2">
          {/* IMAGE */}

          <div className="relative flex min-h-[400px] items-center justify-center bg-gray-100 p-8 sm:p-12">
            <button
              type="button"
              onClick={() => toggleWishlist(product)}
              className="absolute right-5 top-5 flex h-12 w-12 items-center justify-center rounded-full bg-white text-2xl shadow-md"
            >
              {saved ? "❤️" : "🤍"}
            </button>

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={product.image}
              alt={product.title}
              className="max-h-[500px] w-full object-contain"
            />
          </div>

          {/* INFO */}

          <div className="p-7 sm:p-10 lg:p-12">
            <p className="text-sm font-semibold uppercase tracking-wider text-gray-500">
              {product.category}
            </p>

            <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
              {product.title}
            </h1>

            <div className="mt-4 flex items-center gap-2">
              <span>⭐</span>

              <span className="font-semibold">{product.rating} / 5</span>

              <span className="text-sm text-gray-500">
                ({reviews.length} reviews)
              </span>
            </div>

            <p className="mt-6 text-4xl font-bold">
              ₹{Number(product.price).toLocaleString("en-IN")}
            </p>

            <div className="mt-4">
              {product.stock > 0 ? (
                <span className="rounded-full bg-green-100 px-4 py-2 text-sm font-semibold text-green-700">
                  ✓ In Stock ({product.stock} available)
                </span>
              ) : (
                <span className="rounded-full bg-red-100 px-4 py-2 text-sm font-semibold text-red-700">
                  Out of Stock
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => toggleWishlist(product)}
              className="mt-6 w-full rounded-xl border border-gray-300 px-6 py-3 font-semibold"
            >
              {saved ? "❤️ Remove from Wishlist" : "🤍 Add to Wishlist"}
            </button>

            <div className="mt-8 border-t pt-7">
              <h2 className="text-lg font-bold">Product Description</h2>

              <p className="mt-3 leading-7 text-gray-600">
                {product.description}
              </p>
            </div>

            {/* QUANTITY */}

            {product.stock > 0 && (
              <div className="mt-8">
                <p className="mb-3 font-semibold">Quantity</p>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={decreaseQuantity}
                    disabled={quantity <= 1}
                    className="h-11 w-11 rounded-xl border text-xl disabled:opacity-40"
                  >
                    −
                  </button>

                  <div className="flex h-11 min-w-14 items-center justify-center rounded-xl border px-4 font-bold">
                    {quantity}
                  </div>

                  <button
                    type="button"
                    onClick={increaseQuantity}
                    disabled={quantity >= product.stock}
                    className="h-11 w-11 rounded-xl border text-xl disabled:opacity-40"
                  >
                    +
                  </button>
                </div>

                <div className="mt-6 flex justify-between rounded-xl bg-gray-100 p-4">
                  <span>Total</span>

                  <strong>
                    ₹{(product.price * quantity).toLocaleString("en-IN")}
                  </strong>
                </div>
              </div>
            )}

            {cartMessage && (
              <div className="mt-5 rounded-xl bg-green-50 p-4 font-semibold text-green-700">
                ✓ {cartMessage}
              </div>
            )}

            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={product.stock <= 0}
                className="rounded-xl bg-black px-6 py-4 font-semibold text-white disabled:bg-gray-300"
              >
                🛒 Add to Cart
              </button>

              <Link
                href="/cart"
                className="rounded-xl border px-6 py-4 text-center font-semibold"
              >
                View Cart
              </Link>
            </div>
          </div>
        </div>

        {/* =====================================
            WRITE REVIEW
        ====================================== */}

        <section className="mt-10 rounded-3xl bg-white p-6 shadow-sm sm:p-10">
          <h2 className="text-3xl font-bold">⭐ Write a Review</h2>

          {!currentUser && (
            <div className="mt-5 rounded-xl bg-yellow-50 p-4 text-yellow-800">
              Please{" "}
              <Link href="/login" className="font-bold underline">
                login
              </Link>{" "}
              to write a review.
            </div>
          )}

          {currentUser && (
            <form onSubmit={handleReviewSubmit} className="mt-7 max-w-3xl">
              <p className="font-semibold">Your Rating</p>

              <div className="mt-3 flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    className="text-3xl"
                  >
                    {star <= reviewRating ? "⭐" : "☆"}
                  </button>
                ))}
              </div>

              <textarea
                value={reviewComment}
                onChange={(event) => setReviewComment(event.target.value)}
                rows={5}
                maxLength={1000}
                placeholder="Write your review..."
                className="mt-6 w-full rounded-xl border p-4 outline-none focus:border-black"
              />

              {reviewError && (
                <div className="mt-4 rounded-xl bg-red-50 p-4 text-red-700">
                  {reviewError}
                </div>
              )}

              {reviewMessage && (
                <div className="mt-4 rounded-xl bg-green-50 p-4 text-green-700">
                  ✓ {reviewMessage}
                </div>
              )}

              <button
                type="submit"
                disabled={reviewLoading}
                className="mt-5 rounded-xl bg-black px-7 py-3 font-semibold text-white disabled:bg-gray-400"
              >
                {reviewLoading ? "Submitting..." : "Submit Review"}
              </button>
            </form>
          )}
        </section>

        {/* =====================================
            CUSTOMER REVIEWS
        ====================================== */}

        <section className="mt-10 rounded-3xl bg-white p-6 shadow-sm sm:p-10">
          <div className="flex justify-between">
            <h2 className="text-3xl font-bold">Customer Reviews</h2>

            <span className="rounded-full bg-gray-100 px-4 py-2 font-semibold">
              {reviews.length}
            </span>
          </div>

          {/* ACTION MESSAGES */}

          {reviewActionError && (
            <div className="mt-6 rounded-xl bg-red-50 p-4 font-semibold text-red-700">
              {reviewActionError}
            </div>
          )}

          {reviewActionMessage && (
            <div className="mt-6 rounded-xl bg-green-50 p-4 font-semibold text-green-700">
              ✓ {reviewActionMessage}
            </div>
          )}

          {/* LOADING */}

          {reviewsLoading && (
            <p className="mt-8 text-gray-500">Loading reviews...</p>
          )}

          {/* ERROR */}

          {!reviewsLoading && reviewsError && (
            <div className="mt-6 rounded-xl bg-red-50 p-4 text-red-700">
              {reviewsError}
            </div>
          )}

          {/* EMPTY */}

          {!reviewsLoading && !reviewsError && reviews.length === 0 && (
            <div className="mt-8 rounded-2xl bg-gray-50 p-10 text-center">
              <div className="text-5xl">⭐</div>

              <h3 className="mt-4 text-xl font-bold">No Reviews Yet</h3>

              <p className="mt-2 text-gray-600">
                Be the first to review this product.
              </p>
            </div>
          )}

          {/* REVIEWS */}

          {!reviewsLoading && reviews.length > 0 && (
            <div className="mt-8 space-y-5">
              {reviews.map((review) => {
                const isOwner = currentUser?.id === review.user.toString();

                const isEditing = editingReviewId === review._id;

                return (
                  <article
                    key={review._id}
                    className="rounded-2xl border border-gray-200 p-6"
                  >
                    {/* HEADER */}

                    <div className="flex flex-col gap-4 sm:flex-row sm:justify-between">
                      <div>
                        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-black font-bold text-white">
                          {review.userName?.charAt(0).toUpperCase() || "U"}
                        </div>

                        <h3 className="mt-3 font-bold">{review.userName}</h3>

                        {isOwner && (
                          <span className="mt-1 inline-block text-xs font-semibold text-green-600">
                            Your Review
                          </span>
                        )}
                      </div>

                      <div className="sm:text-right">
                        <div className="text-lg">
                          {renderStars(review.rating)}
                        </div>

                        <p className="mt-2 text-sm text-gray-500">
                          {formatReviewDate(review.createdAt)}
                        </p>
                      </div>
                    </div>

                    {/* =================================
                            EDIT MODE
                        ================================== */}

                    {isEditing ? (
                      <div className="mt-6 rounded-xl bg-gray-50 p-5">
                        <p className="font-semibold">Edit Rating</p>

                        <div className="mt-3 flex gap-2">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setEditRating(star)}
                              className="text-2xl"
                            >
                              {star <= editRating ? "⭐" : "☆"}
                            </button>
                          ))}
                        </div>

                        <textarea
                          value={editComment}
                          onChange={(event) =>
                            setEditComment(event.target.value)
                          }
                          rows={4}
                          maxLength={1000}
                          className="mt-5 w-full rounded-xl border bg-white p-4 outline-none focus:border-black"
                        />

                        <div className="mt-4 flex flex-wrap gap-3">
                          <button
                            type="button"
                            onClick={() => handleUpdateReview(review._id)}
                            disabled={editLoading}
                            className="rounded-lg bg-black px-5 py-2 font-semibold text-white disabled:bg-gray-400"
                          >
                            {editLoading ? "Saving..." : "Save Changes"}
                          </button>

                          <button
                            type="button"
                            onClick={cancelEditingReview}
                            disabled={editLoading}
                            className="rounded-lg border px-5 py-2 font-semibold"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="mt-5 whitespace-pre-wrap leading-7 text-gray-700">
                        {review.comment}
                      </p>
                    )}

                    {/* =================================
                            OWNER BUTTONS
                        ================================== */}

                    {isOwner && !isEditing && (
                      <div className="mt-6 flex flex-wrap gap-3 border-t pt-5">
                        <button
                          type="button"
                          onClick={() => startEditingReview(review)}
                          className="rounded-lg border border-gray-300 px-5 py-2 text-sm font-semibold hover:bg-gray-50"
                        >
                          ✏️ Edit Review
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteReview(review._id)}
                          disabled={deletingReviewId === review._id}
                          className="rounded-lg border border-red-300 px-5 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                          {deletingReviewId === review._id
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
      </div>
    </main>
  );
}
