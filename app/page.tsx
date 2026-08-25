"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";

interface Product {
  _id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  image: string;
  rating?: number;
  stock?: number;
}

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const [query, setQuery] = useState("");
  const [recommendation, setRecommendation] = useState("");
  const [searchLoading, setSearchLoading] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState("All");

  const [cartMessage, setCartMessage] = useState("");

  const { addToCart } = useCart();

  // ============================================================
  // PRODUCT HELPERS
  // ============================================================

  const getProductId = (product: Product) => {
    return String(product._id).trim();
  };

  const getProductUrl = (product: Product) => {
    const productId = getProductId(product);

    return `/products/${encodeURIComponent(productId)}`;
  };

  // ============================================================
  // FETCH PRODUCTS
  // ============================================================

  useEffect(() => {
    let cancelled = false;

    const fetchProducts = async () => {
      try {
        setLoading(true);

        const response = await fetch("/api/products", {
          cache: "no-store",
        });

        const contentType = response.headers.get("content-type");

        if (!contentType || !contentType.includes("application/json")) {
          throw new Error("Products API returned an invalid response.");
        }

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || data.error || "Failed to fetch products",
          );
        }

        if (!cancelled) {
          if (Array.isArray(data.products)) {
            setProducts(data.products);
          } else {
            setProducts([]);
          }
        }
      } catch (error) {
        console.error("Error fetching products:", error);

        if (!cancelled) {
          setProducts([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void fetchProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  // ============================================================
  // CATEGORIES
  // ============================================================

  const categories = useMemo(() => {
    const uniqueCategories = Array.from(
      new Set(products.map((product) => product.category).filter(Boolean)),
    );

    return uniqueCategories;
  }, [products]);

  // ============================================================
  // FILTER PRODUCTS
  // ============================================================

  const filteredProducts = useMemo(() => {
    if (selectedCategory === "All") {
      return products;
    }

    return products.filter((product) => product.category === selectedCategory);
  }, [products, selectedCategory]);

  // ============================================================
  // AI SEARCH
  // ============================================================

  const handleSearch = async () => {
    if (!query.trim()) {
      setRecommendation("Please enter something to search.");
      return;
    }

    try {
      setSearchLoading(true);
      setRecommendation("");

      const response = await fetch("/api/ai-search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: query.trim(),
        }),
      });

      const contentType = response.headers.get("content-type");

      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("AI search API returned an invalid response.");
      }

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || data.message || "AI search failed");
      }

      setRecommendation(data.recommendation || "No recommendation found.");
    } catch (error) {
      console.error("Search Error:", error);

      if (error instanceof Error) {
        setRecommendation(error.message);
      } else {
        setRecommendation("Something went wrong. Please try again.");
      }
    } finally {
      setSearchLoading(false);
    }
  };

  // ============================================================
  // ADD TO CART
  // ============================================================

  const handleAddToCart = (product: Product) => {
    const outOfStock = product.stock !== undefined && product.stock <= 0;

    if (outOfStock) {
      return;
    }

    addToCart({
      _id: getProductId(product),
      title: product.title,
      price: product.price,
      image: product.image,
      quantity: 1,
      category: product.category,
      description: product.description,
      stock: product.stock,
    });

    setCartMessage(`${product.title} added to cart`);

    window.setTimeout(() => {
      setCartMessage("");
    }, 2500);
  };

  // ============================================================
  // LOADING
  // ============================================================

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f3f3f3]">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-gray-200 border-t-orange-500" />

          <h2 className="mt-5 text-lg font-black text-gray-900">
            Loading NexCart...
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Preparing your shopping experience
          </p>
        </div>
      </main>
    );
  }

  // ============================================================
  // MAIN PAGE
  // ============================================================

  return (
    <main className="min-h-screen bg-[#f3f3f3] text-gray-900">
      {/* ======================================================
          CART MESSAGE
      ======================================================= */}

      {cartMessage && (
        <div className="fixed bottom-5 left-1/2 z-50 flex w-[calc(100%-30px)] max-w-md -translate-x-1/2 items-center gap-3 rounded-xl bg-gray-950 px-5 py-3.5 text-sm font-bold text-white shadow-2xl">
          <span className="text-green-400">✓</span>

          <span className="min-w-0 flex-1 truncate">{cartMessage}</span>

          <Link
            href="/cart"
            className="shrink-0 rounded-lg bg-orange-500 px-3 py-1.5 text-xs font-black transition hover:bg-orange-600"
          >
            Cart
          </Link>
        </div>
      )}

      {/* ======================================================
          HERO
      ======================================================= */}

      <section className="overflow-hidden bg-gradient-to-br from-gray-950 via-gray-900 to-orange-950">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr]">
            {/* LEFT */}

            <div className="text-white">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-orange-400/30 bg-orange-500/10 px-4 py-2 text-xs font-black uppercase tracking-widest text-orange-300">
                🛒 Welcome to NexCart
              </div>

              <h1 className="max-w-3xl text-4xl font-black leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                Everything You Need.
                <span className="block text-orange-400">All in One Place.</span>
              </h1>

              <p className="mt-5 max-w-2xl text-sm leading-7 text-gray-300 sm:text-base">
                Discover quality products, exciting deals and a smarter shopping
                experience designed for you.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <a
                  href="#products"
                  className="rounded-xl bg-orange-500 px-6 py-3.5 text-sm font-black text-white shadow-lg transition hover:bg-orange-600"
                >
                  Shop Now →
                </a>

                <Link
                  href="/products"
                  className="rounded-xl border border-white/20 bg-white/10 px-6 py-3.5 text-sm font-black text-white transition hover:bg-white/15"
                >
                  Explore Products
                </Link>
              </div>

              <div className="mt-9 grid max-w-xl grid-cols-3 gap-4 border-t border-white/10 pt-7">
                <div>
                  <p className="text-xl font-black">100%</p>

                  <p className="mt-1 text-[10px] font-bold text-gray-400 sm:text-xs">
                    Secure Shopping
                  </p>
                </div>

                <div>
                  <p className="text-xl font-black">Fast</p>

                  <p className="mt-1 text-[10px] font-bold text-gray-400 sm:text-xs">
                    Delivery
                  </p>
                </div>

                <div>
                  <p className="text-xl font-black">Easy</p>

                  <p className="mt-1 text-[10px] font-bold text-gray-400 sm:text-xs">
                    Returns
                  </p>
                </div>
              </div>
            </div>

            {/* RIGHT HERO CARD */}

            <div className="hidden lg:block">
              <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur">
                <div className="rounded-2xl bg-gradient-to-br from-orange-500 to-yellow-400 p-7 text-gray-950">
                  <p className="text-xs font-black uppercase tracking-widest">
                    NexCart Deals
                  </p>

                  <h2 className="mt-3 text-4xl font-black">Great Deals</h2>

                  <p className="mt-2 text-sm font-semibold text-gray-900/70">
                    Quality products at amazing prices.
                  </p>

                  <div className="mt-7 grid grid-cols-2 gap-3">
                    <div className="rounded-xl bg-white/80 p-4">
                      <p className="text-2xl font-black">18%</p>

                      <p className="mt-1 text-xs font-bold text-gray-700">
                        Extra Deals
                      </p>
                    </div>

                    <div className="rounded-xl bg-white/80 p-4">
                      <p className="text-2xl font-black">🚚</p>

                      <p className="mt-1 text-xs font-bold text-gray-700">
                        Fast Delivery
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================
          AI PRODUCT ASSISTANT
      ======================================================= */}

      <section className="px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="overflow-hidden rounded-2xl border border-purple-200 bg-white shadow-sm">
            <div className="grid lg:grid-cols-[0.8fr_1.2fr]">
              {/* LEFT */}

              <div className="bg-gradient-to-br from-purple-700 to-indigo-700 p-6 text-white sm:p-8">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 text-2xl">
                  ✨
                </div>

                <h2 className="mt-5 text-2xl font-black">
                  AI Product Assistant
                </h2>

                <p className="mt-2 text-sm leading-6 text-purple-100">
                  Tell us what you need and our AI will recommend products from
                  NexCart.
                </p>

                <p className="mt-5 text-xs font-bold text-purple-200">
                  Try: best running shoes
                </p>
              </div>

              {/* RIGHT */}

              <div className="p-5 sm:p-7">
                <div className="flex flex-col gap-3 sm:flex-row">
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        void handleSearch();
                      }
                    }}
                    placeholder="What are you looking for?"
                    className="w-full min-w-0 rounded-xl border border-gray-300 bg-white px-4 py-3.5 text-sm font-medium text-gray-950 placeholder:text-gray-400 outline-none transition focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
                  />

                  <button
                    type="button"
                    onClick={() => void handleSearch()}
                    disabled={searchLoading}
                    className="rounded-xl bg-purple-600 px-7 py-3.5 text-sm font-black text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {searchLoading ? "Searching..." : "Ask AI ✨"}
                  </button>
                </div>

                {recommendation && (
                  <div className="mt-5 rounded-xl border border-purple-200 bg-purple-50 p-5">
                    <h3 className="text-sm font-black text-purple-900">
                      ✨ AI Recommendation
                    </h3>

                    <p className="mt-2 whitespace-pre-line text-sm leading-7 text-gray-700">
                      {recommendation}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================
          CATEGORY SECTION
      ======================================================= */}

      {categories.length > 0 && (
        <section className="px-4 pb-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-black text-gray-950">
                    Shop by Category
                  </h2>

                  <p className="mt-1 text-xs text-gray-500">
                    Find products quickly
                  </p>
                </div>

                <Link
                  href="/products"
                  className="text-xs font-black text-orange-600 hover:text-orange-700"
                >
                  View All →
                </Link>
              </div>

              <div className="flex gap-2 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => setSelectedCategory("All")}
                  className={`shrink-0 rounded-full px-4 py-2.5 text-xs font-black transition ${
                    selectedCategory === "All"
                      ? "bg-orange-500 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  All Products
                </button>

                {categories.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`shrink-0 rounded-full px-4 py-2.5 text-xs font-black transition ${
                      selectedCategory === category
                        ? "bg-orange-500 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ======================================================
          PRODUCTS
      ======================================================= */}

      <section id="products" className="scroll-mt-20 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <div className="h-7 w-1 rounded-full bg-orange-500" />

                <h2 className="text-2xl font-black text-gray-950 sm:text-3xl">
                  {selectedCategory === "All"
                    ? "Featured Products"
                    : selectedCategory}
                </h2>
              </div>

              <p className="mt-2 text-sm text-gray-500">
                {filteredProducts.length} products available
              </p>
            </div>

            <Link
              href="/products"
              className="w-fit rounded-xl border border-gray-300 bg-white px-5 py-2.5 text-xs font-black text-gray-800 transition hover:border-orange-400 hover:bg-orange-50"
            >
              View All Products →
            </Link>
          </div>

          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredProducts.slice(0, 12).map((item) => {
                const productId = getProductId(item);

                const productUrl = getProductUrl(item);

                const outOfStock = item.stock !== undefined && item.stock <= 0;

                const oldPrice = Math.round(Number(item.price) * 1.18);

                return (
                  <article
                    key={productId}
                    className="group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-gray-300 hover:shadow-xl"
                  >
                    {/* BADGE */}

                    {!outOfStock && (
                      <div className="absolute left-3 top-3 z-10 rounded-md bg-orange-500 px-2.5 py-1 text-[10px] font-black uppercase tracking-wide text-white">
                        Best Seller
                      </div>
                    )}

                    {/* IMAGE */}

                    <Link
                      href={productUrl}
                      className="flex h-60 items-center justify-center overflow-hidden bg-white p-5 sm:h-64"
                    >
                      <img
                        src={item.image}
                        alt={item.title}
                        className="h-full w-full object-contain transition duration-500 group-hover:scale-105"
                      />
                    </Link>

                    {/* DETAILS */}

                    <div className="flex flex-1 flex-col border-t border-gray-100 p-4 sm:p-5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-[10px] font-black uppercase tracking-wider text-gray-500">
                          {item.category}
                        </span>

                        {!outOfStock && (
                          <span className="shrink-0 text-[10px] font-bold text-green-600">
                            ✓ In Stock
                          </span>
                        )}
                      </div>

                      <Link href={productUrl}>
                        <h3 className="mt-2 line-clamp-2 min-h-[48px] text-[16px] font-bold leading-6 text-gray-950 transition group-hover:text-orange-600">
                          {item.title}
                        </h3>
                      </Link>

                      {/* RATING */}

                      <div className="mt-3 flex items-center gap-2">
                        <span className="rounded-md bg-green-600 px-2 py-1 text-xs font-black text-white">
                          {Number(item.rating ?? 0).toFixed(1)} ★
                        </span>

                        <span className="text-[11px] text-gray-500">
                          Customer Rating
                        </span>
                      </div>

                      {/* DESCRIPTION */}

                      <p className="mt-3 line-clamp-2 min-h-[40px] text-xs leading-5 text-gray-600">
                        {item.description}
                      </p>

                      {/* PRICE */}

                      <div className="mt-4">
                        <div className="flex flex-wrap items-end gap-2">
                          <span className="text-2xl font-black text-gray-950">
                            ₹{Number(item.price).toLocaleString("en-IN")}
                          </span>

                          <span className="text-xs text-gray-400 line-through">
                            ₹{oldPrice.toLocaleString("en-IN")}
                          </span>

                          <span className="text-xs font-black text-green-600">
                            18% off
                          </span>
                        </div>

                        <p className="mt-1 text-[10px] text-gray-500">
                          Inclusive of all taxes
                        </p>
                      </div>

                      {/* STOCK */}

                      <div className="mt-3">
                        {outOfStock ? (
                          <span className="text-xs font-black text-red-600">
                            Currently unavailable
                          </span>
                        ) : (
                          <span className="text-xs font-bold text-green-600">
                            ✓ {item.stock} units available
                          </span>
                        )}
                      </div>

                      {/* BUTTONS */}

                      <div className="mt-auto grid grid-cols-2 gap-2 pt-5">
                        <Link
                          href={productUrl}
                          className="flex items-center justify-center rounded-xl border border-gray-300 bg-white px-3 py-3 text-xs font-black text-gray-900 transition hover:border-orange-400 hover:bg-orange-50"
                        >
                          View Product
                        </Link>

                        <button
                          type="button"
                          onClick={() => handleAddToCart(item)}
                          disabled={outOfStock}
                          className="rounded-xl bg-[#ff9f00] px-3 py-3 text-xs font-black text-white transition hover:bg-[#f39100] hover:shadow-md disabled:cursor-not-allowed disabled:bg-gray-300"
                        >
                          {outOfStock ? "Out of Stock" : "🛒 Add Cart"}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center shadow-sm">
              <div className="text-6xl">📦</div>

              <h2 className="mt-5 text-2xl font-black text-gray-950">
                No Products Found
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                There are currently no products in this category.
              </p>

              <button
                type="button"
                onClick={() => setSelectedCategory("All")}
                className="mt-6 rounded-xl bg-orange-500 px-6 py-3 text-sm font-black text-white transition hover:bg-orange-600"
              >
                View All Products
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ======================================================
          TRUST SECTION
      ======================================================= */}

      <section className="px-4 pb-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="overflow-hidden rounded-2xl bg-gray-950 text-white">
            <div className="grid sm:grid-cols-3">
              <div className="border-b border-gray-800 p-6 text-center sm:border-b-0 sm:border-r">
                <div className="text-2xl">🚚</div>

                <h3 className="mt-3 text-sm font-black">Fast Delivery</h3>

                <p className="mt-1 text-xs text-gray-400">
                  Quick and reliable delivery
                </p>
              </div>

              <div className="border-b border-gray-800 p-6 text-center sm:border-b-0 sm:border-r">
                <div className="text-2xl">🔒</div>

                <h3 className="mt-3 text-sm font-black">Secure Shopping</h3>

                <p className="mt-1 text-xs text-gray-400">
                  Safe and trusted checkout
                </p>
              </div>

              <div className="p-6 text-center">
                <div className="text-2xl">↩️</div>

                <h3 className="mt-3 text-sm font-black">Easy Returns</h3>

                <p className="mt-1 text-xs text-gray-400">
                  Simple customer-friendly returns
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
