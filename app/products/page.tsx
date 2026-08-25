"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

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

type SortOption =
  | "default"
  | "price-low"
  | "price-high"
  | "rating-high"
  | "name";

export default function ProductsPage() {
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");
  const [sort, setSort] = useState<SortOption>("default");

  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const [cartMessage, setCartMessage] = useState("");

  // ============================================================
  // FETCH PRODUCTS
  // ============================================================

  useEffect(() => {
    let cancelled = false;

    async function loadProducts() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch("/api/products", {
          method: "GET",
          cache: "no-store",
        });

        const contentType = response.headers.get("content-type");

        if (!contentType?.includes("application/json")) {
          throw new Error(`Products API returned ${response.status}`);
        }

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to load products");
        }

        if (!cancelled) {
          setProducts(data.products || []);
        }
      } catch (error) {
        console.error("Products Error:", error);

        if (!cancelled) {
          setError(
            error instanceof Error ? error.message : "Failed to load products",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  // ============================================================
  // CATEGORIES
  // ============================================================

  const categories = useMemo(() => {
    return Array.from(
      new Set(products.map((product) => product.category).filter(Boolean)),
    ).sort();
  }, [products]);

  // ============================================================
  // FILTER + SEARCH + SORT
  // ============================================================

  const filteredProducts = useMemo(() => {
    let result = [...products];

    const searchValue = search.trim().toLowerCase();

    if (searchValue) {
      result = result.filter((product) => {
        return (
          product.title.toLowerCase().includes(searchValue) ||
          product.description.toLowerCase().includes(searchValue) ||
          product.category.toLowerCase().includes(searchValue)
        );
      });
    }

    if (category !== "all") {
      result = result.filter((product) => product.category === category);
    }

    if (stockFilter === "in-stock") {
      result = result.filter((product) => product.stock > 0);
    }

    if (stockFilter === "out-of-stock") {
      result = result.filter((product) => product.stock === 0);
    }

    const minimum = minPrice === "" ? null : Number(minPrice);

    const maximum = maxPrice === "" ? null : Number(maxPrice);

    if (minimum !== null && !Number.isNaN(minimum)) {
      result = result.filter((product) => product.price >= minimum);
    }

    if (maximum !== null && !Number.isNaN(maximum)) {
      result = result.filter((product) => product.price <= maximum);
    }

    switch (sort) {
      case "price-low":
        result.sort((a, b) => a.price - b.price);
        break;

      case "price-high":
        result.sort((a, b) => b.price - a.price);
        break;

      case "rating-high":
        result.sort((a, b) => b.rating - a.rating);
        break;

      case "name":
        result.sort((a, b) => a.title.localeCompare(b.title));
        break;

      default:
        break;
    }

    return result;
  }, [products, search, category, stockFilter, sort, minPrice, maxPrice]);

  // ============================================================
  // CLEAR FILTERS
  // ============================================================

  const clearFilters = () => {
    setSearch("");
    setCategory("all");
    setStockFilter("all");
    setSort("default");
    setMinPrice("");
    setMaxPrice("");
  };

  const hasActiveFilters =
    search.trim() !== "" ||
    category !== "all" ||
    stockFilter !== "all" ||
    sort !== "default" ||
    minPrice !== "" ||
    maxPrice !== "";

  // ============================================================
  // ADD CART
  // ============================================================

  const handleAddToCart = (product: Product) => {
    if (product.stock <= 0) return;

    addToCart({
      ...product,
      quantity: 1,
    });

    setCartMessage(`${product.title} added to cart`);

    window.setTimeout(() => {
      setCartMessage("");
    }, 2200);
  };

  // ============================================================
  // PRICE
  // ============================================================

  const getOldPrice = (price: number) => Math.round(price * 1.18);

  const getDiscount = () => 18;

  // ============================================================
  // LOADING
  // ============================================================

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f3f3f3] px-4 py-20 text-gray-900">
        <div className="mx-auto max-w-7xl text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-gray-200 border-t-orange-500" />

          <p className="mt-5 text-sm font-semibold text-gray-600">
            Loading NexCart products...
          </p>
        </div>
      </main>
    );
  }

  // ============================================================
  // PAGE
  // ============================================================

  return (
    <main className="min-h-screen bg-[#f3f3f3] px-3 py-5 text-gray-900 sm:px-5 lg:px-8 lg:py-8">
      <div className="mx-auto max-w-7xl">
        {/* =====================================================
            HEADER
        ====================================================== */}

        <section className="overflow-hidden rounded-2xl bg-white shadow-sm">
          <div className="bg-gradient-to-r from-orange-500 via-orange-500 to-yellow-400 px-5 py-7 text-white sm:px-8 sm:py-9">
            <div className="max-w-3xl">
              <div className="mb-3 flex items-center gap-2 text-xs font-black uppercase tracking-wider text-orange-100">
                <span>🛒</span>
                NexCart
              </div>

              <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
                Explore Products
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-orange-50 sm:text-base">
                Discover quality products, great prices and exciting deals — all
                in one place.
              </p>
            </div>
          </div>

          {/* SEARCH */}

          <div className="p-4 sm:p-6">
            <label
              htmlFor="search"
              className="mb-2 block text-sm font-black text-gray-900"
            >
              Search Products
            </label>

            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg">
                🔍
              </span>

              <input
                id="search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search products, categories..."
                className="w-full rounded-xl border border-gray-300 bg-white py-3.5 pl-12 pr-12 text-sm font-medium text-gray-950 placeholder:text-gray-400 outline-none transition focus:border-orange-500 focus:ring-4 focus:ring-orange-100"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
                >
                  ×
                </button>
              )}
            </div>
          </div>
        </section>

        {/* =====================================================
            ERROR
        ====================================================== */}

        {error && (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
            {error}
          </div>
        )}

        {/* =====================================================
            FILTER AREA
        ====================================================== */}

        {!error && products.length > 0 && (
          <section className="mt-5 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-black text-gray-950">
                  Filter & Sort
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Refine your product search
                </p>
              </div>

              <div className="rounded-full bg-orange-50 px-4 py-2 text-xs font-black text-orange-600">
                {filteredProducts.length} results
              </div>
            </div>

            {/* CATEGORY / STOCK / SORT */}

            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <label
                  htmlFor="category"
                  className="mb-2 block text-xs font-black uppercase tracking-wide text-gray-500"
                >
                  Category
                </label>

                <select
                  id="category"
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm font-semibold text-gray-950 outline-none transition focus:border-orange-500 focus:ring-4 focus:ring-orange-100"
                >
                  <option value="all">All Categories</option>

                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="stock"
                  className="mb-2 block text-xs font-black uppercase tracking-wide text-gray-500"
                >
                  Availability
                </label>

                <select
                  id="stock"
                  value={stockFilter}
                  onChange={(event) => setStockFilter(event.target.value)}
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm font-semibold text-gray-950 outline-none transition focus:border-orange-500 focus:ring-4 focus:ring-orange-100"
                >
                  <option value="all">All Products</option>

                  <option value="in-stock">In Stock</option>

                  <option value="out-of-stock">Out of Stock</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="sort"
                  className="mb-2 block text-xs font-black uppercase tracking-wide text-gray-500"
                >
                  Sort By
                </label>

                <select
                  id="sort"
                  value={sort}
                  onChange={(event) =>
                    setSort(event.target.value as SortOption)
                  }
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm font-semibold text-gray-950 outline-none transition focus:border-orange-500 focus:ring-4 focus:ring-orange-100"
                >
                  <option value="default">Recommended</option>

                  <option value="price-low">Price: Low to High</option>

                  <option value="price-high">Price: High to Low</option>

                  <option value="rating-high">Highest Rated</option>

                  <option value="name">Name: A-Z</option>
                </select>
              </div>
            </div>

            {/* PRICE */}

            <div className="mt-5">
              <label className="mb-2 block text-xs font-black uppercase tracking-wide text-gray-500">
                Price Range
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-gray-500">
                    ₹
                  </span>

                  <input
                    type="number"
                    min="0"
                    value={minPrice}
                    onChange={(event) => setMinPrice(event.target.value)}
                    placeholder="Minimum price"
                    className="w-full rounded-xl border border-gray-300 bg-white py-3 pl-9 pr-4 text-sm font-semibold text-gray-950 placeholder:text-gray-400 outline-none transition focus:border-orange-500 focus:ring-4 focus:ring-orange-100"
                  />
                </div>

                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-gray-500">
                    ₹
                  </span>

                  <input
                    type="number"
                    min="0"
                    value={maxPrice}
                    onChange={(event) => setMaxPrice(event.target.value)}
                    placeholder="Maximum price"
                    className="w-full rounded-xl border border-gray-300 bg-white py-3 pl-9 pr-4 text-sm font-semibold text-gray-950 placeholder:text-gray-400 outline-none transition focus:border-orange-500 focus:ring-4 focus:ring-orange-100"
                  />
                </div>
              </div>
            </div>

            {/* FILTER FOOTER */}

            <div className="mt-6 flex flex-col gap-4 border-t border-gray-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-gray-600">
                Showing{" "}
                <strong className="text-gray-950">
                  {filteredProducts.length}
                </strong>{" "}
                of <strong className="text-gray-950">{products.length}</strong>{" "}
                products
              </p>

              <button
                type="button"
                onClick={clearFilters}
                disabled={!hasActiveFilters}
                className="rounded-xl border border-gray-300 bg-white px-5 py-2.5 text-sm font-black text-gray-800 transition hover:border-gray-400 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Clear Filters
              </button>
            </div>
          </section>
        )}

        {/* =====================================================
            CART SUCCESS
        ====================================================== */}

        {cartMessage && (
          <div className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-xl bg-gray-950 px-5 py-3.5 text-sm font-bold text-white shadow-2xl">
            <span className="text-green-400">✓</span>

            {cartMessage}

            <Link
              href="/cart"
              className="ml-2 rounded-lg bg-orange-500 px-3 py-1.5 text-xs font-black hover:bg-orange-600"
            >
              View Cart
            </Link>
          </div>
        )}

        {/* =====================================================
            EMPTY DATABASE
        ====================================================== */}

        {!error && products.length === 0 && (
          <section className="mt-5 rounded-2xl border border-gray-200 bg-white p-12 text-center shadow-sm">
            <div className="text-6xl">📦</div>

            <h2 className="mt-5 text-2xl font-black text-gray-950">
              No Products Available
            </h2>

            <p className="mt-2 text-sm text-gray-600">
              Products will appear here when they are added.
            </p>
          </section>
        )}

        {/* =====================================================
            NO FILTER RESULTS
        ====================================================== */}

        {!error && products.length > 0 && filteredProducts.length === 0 && (
          <section className="mt-5 rounded-2xl border border-gray-200 bg-white p-12 text-center shadow-sm">
            <div className="text-6xl">🔎</div>

            <h2 className="mt-5 text-2xl font-black text-gray-950">
              No Products Found
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-600">
              We could not find products matching your current filters. Try
              changing your search or price range.
            </p>

            <button
              type="button"
              onClick={clearFilters}
              className="mt-6 rounded-xl bg-orange-500 px-6 py-3 text-sm font-black text-white transition hover:bg-orange-600"
            >
              Clear Filters
            </button>
          </section>
        )}

        {/* =====================================================
            PRODUCT GRID
        ====================================================== */}

        {filteredProducts.length > 0 && (
          <section className="mt-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-black text-gray-950">
                  Recommended for You
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Quality products from NexCart
                </p>
              </div>

              <span className="hidden rounded-full bg-white px-4 py-2 text-xs font-bold text-gray-600 shadow-sm sm:block">
                {filteredProducts.length} products
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredProducts.map((product) => {
                const saved = isInWishlist(product._id);

                const oldPrice = getOldPrice(Number(product.price));

                return (
                  <article
                    key={product._id}
                    className="group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-gray-300 hover:shadow-xl"
                  >
                    {/* BADGE */}

                    {product.stock > 0 && (
                      <div className="absolute left-3 top-3 z-20 rounded-md bg-orange-500 px-2.5 py-1 text-[10px] font-black uppercase tracking-wide text-white shadow-sm">
                        Best Seller
                      </div>
                    )}

                    {/* WISHLIST */}

                    <button
                      type="button"
                      onClick={() => toggleWishlist(product)}
                      aria-label={
                        saved
                          ? `Remove ${product.title} from wishlist`
                          : `Add ${product.title} to wishlist`
                      }
                      className="absolute right-3 top-3 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white text-lg shadow-md transition hover:scale-110 hover:border-orange-300"
                    >
                      {saved ? "❤️" : "🤍"}
                    </button>

                    {/* IMAGE */}

                    <Link
                      href={`/products/${product._id}`}
                      className="relative flex h-64 items-center justify-center overflow-hidden bg-white p-5 sm:h-72"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}

                      <img
                        src={product.image}
                        alt={product.title}
                        className="h-full w-full object-contain transition duration-500 group-hover:scale-105"
                      />
                    </Link>

                    {/* DETAILS */}

                    <div className="flex flex-1 flex-col border-t border-gray-100 p-4 sm:p-5">
                      {/* CATEGORY */}

                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-[10px] font-black uppercase tracking-wider text-gray-500">
                          {product.category}
                        </span>

                        {product.stock > 0 && (
                          <span className="shrink-0 text-[10px] font-bold text-green-600">
                            ✓ In Stock
                          </span>
                        )}
                      </div>

                      {/* TITLE */}

                      <Link href={`/products/${product._id}`}>
                        <h2 className="mt-2 line-clamp-2 min-h-[48px] text-[16px] font-bold leading-6 text-gray-950 transition group-hover:text-orange-600">
                          {product.title}
                        </h2>
                      </Link>

                      {/* RATING */}

                      <div className="mt-3 flex items-center gap-2">
                        <span className="rounded-md bg-green-600 px-2 py-1 text-xs font-black text-white">
                          {Number(product.rating).toFixed(1)} ★
                        </span>

                        <span className="text-xs font-medium text-gray-500">
                          Good Rating
                        </span>
                      </div>

                      {/* DESCRIPTION */}

                      <p className="mt-3 line-clamp-2 min-h-[40px] text-xs leading-5 text-gray-600">
                        {product.description}
                      </p>

                      {/* PRICE */}

                      <div className="mt-4">
                        <div className="flex items-end gap-2">
                          <span className="text-2xl font-black text-gray-950">
                            ₹{Number(product.price).toLocaleString("en-IN")}
                          </span>

                          <span className="text-xs text-gray-400 line-through">
                            ₹{oldPrice.toLocaleString("en-IN")}
                          </span>

                          <span className="text-xs font-black text-green-600">
                            {getDiscount()}% off
                          </span>
                        </div>

                        <p className="mt-1 text-[10px] font-medium text-gray-500">
                          Inclusive of all taxes
                        </p>
                      </div>

                      {/* STOCK */}

                      <div className="mt-3">
                        {product.stock > 0 ? (
                          <div className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-green-500" />

                            <span className="text-xs font-bold text-green-600">
                              {product.stock} units available
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs font-black text-red-600">
                            Currently unavailable
                          </span>
                        )}
                      </div>

                      {/* ACTIONS */}

                      <div className="mt-auto grid grid-cols-2 gap-2 pt-5">
                        <Link
                          href={`/products/${product._id}`}
                          className="flex items-center justify-center rounded-xl border border-gray-300 bg-white px-3 py-3 text-xs font-black text-gray-900 transition hover:border-orange-400 hover:bg-orange-50"
                        >
                          View Details
                        </Link>

                        <button
                          type="button"
                          disabled={product.stock <= 0}
                          onClick={() => handleAddToCart(product)}
                          className="rounded-xl bg-[#ff9f00] px-3 py-3 text-xs font-black text-white transition hover:bg-[#f39100] hover:shadow-md disabled:cursor-not-allowed disabled:bg-gray-300"
                        >
                          {product.stock > 0 ? "🛒 Add Cart" : "Unavailable"}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* =====================================================
            TRUST SECTION
        ====================================================== */}

        <section className="mt-8 overflow-hidden rounded-2xl bg-gray-950 text-white">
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

              <h3 className="mt-3 text-sm font-black">Secure Payments</h3>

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
        </section>

        <div className="h-8" />
      </div>
    </main>
  );
}
