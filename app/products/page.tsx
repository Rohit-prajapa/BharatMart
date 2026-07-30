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

  // ==========================================
  // PRODUCTS
  // ==========================================

  const [products, setProducts] = useState<Product[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  // ==========================================
  // FILTERS
  // ==========================================

  const [search, setSearch] = useState("");

  const [category, setCategory] = useState("all");

  const [stockFilter, setStockFilter] = useState("all");

  const [sort, setSort] = useState<SortOption>("default");

  const [minPrice, setMinPrice] = useState("");

  const [maxPrice, setMaxPrice] = useState("");

  // ==========================================
  // FETCH PRODUCTS
  // ==========================================

  useEffect(() => {
    let cancelled = false;

    async function loadProducts() {
      try {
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

          setError("");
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

  // ==========================================
  // CATEGORIES
  // ==========================================

  const categories = useMemo(() => {
    return Array.from(
      new Set(products.map((product) => product.category).filter(Boolean)),
    ).sort();
  }, [products]);

  // ==========================================
  // SEARCH + FILTER + SORT
  // ==========================================

  const filteredProducts = useMemo(() => {
    let result = [...products];

    const searchValue = search.trim().toLowerCase();

    // ======================================
    // SEARCH
    // ======================================

    if (searchValue) {
      result = result.filter((product) => {
        return (
          product.title.toLowerCase().includes(searchValue) ||
          product.description.toLowerCase().includes(searchValue) ||
          product.category.toLowerCase().includes(searchValue)
        );
      });
    }

    // ======================================
    // CATEGORY
    // ======================================

    if (category !== "all") {
      result = result.filter((product) => product.category === category);
    }

    // ======================================
    // STOCK
    // ======================================

    if (stockFilter === "in-stock") {
      result = result.filter((product) => product.stock > 0);
    }

    if (stockFilter === "out-of-stock") {
      result = result.filter((product) => product.stock === 0);
    }

    // ======================================
    // PRICE RANGE
    // ======================================

    const minimum = minPrice === "" ? null : Number(minPrice);

    const maximum = maxPrice === "" ? null : Number(maxPrice);

    if (minimum !== null && !Number.isNaN(minimum)) {
      result = result.filter((product) => product.price >= minimum);
    }

    if (maximum !== null && !Number.isNaN(maximum)) {
      result = result.filter((product) => product.price <= maximum);
    }

    // ======================================
    // SORT
    // ======================================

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

  // ==========================================
  // CLEAR FILTERS
  // ==========================================

  const clearFilters = () => {
    setSearch("");
    setCategory("all");
    setStockFilter("all");
    setSort("default");
    setMinPrice("");
    setMaxPrice("");
  };

  // ==========================================
  // CHECK ACTIVE FILTERS
  // ==========================================

  const hasActiveFilters =
    search.trim() !== "" ||
    category !== "all" ||
    stockFilter !== "all" ||
    sort !== "default" ||
    minPrice !== "" ||
    maxPrice !== "";

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-16">
        <div className="mx-auto max-w-7xl text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-black" />

          <p className="mt-4 text-gray-600">Loading products...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-7xl">
        {/* =====================================
            HEADER
        ====================================== */}

        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-gray-500">
            BharatMart
          </p>

          <h1 className="mt-2 text-3xl font-bold text-gray-900 sm:text-4xl">
            Explore Products
          </h1>

          <p className="mt-2 text-gray-600">
            Search and discover products across BharatMart.
          </p>
        </div>

        {/* =====================================
            ERROR
        ====================================== */}

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {/* =====================================
            FILTER PANEL
        ====================================== */}

        {!error && products.length > 0 && (
          <div className="mb-8 rounded-2xl bg-white p-5 shadow-sm sm:p-6">
            {/* SEARCH */}

            <div>
              <label
                htmlFor="search"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Search Products
              </label>

              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2">
                  🔍
                </span>

                <input
                  id="search"
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search by product, description, category..."
                  className="w-full rounded-xl border border-gray-300 py-3 pl-11 pr-4 text-gray-900 outline-none transition focus:border-black"
                />
              </div>
            </div>

            {/* =================================
                  CATEGORY + STOCK + SORT
              ================================== */}

            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {/* CATEGORY */}

              <div>
                <label
                  htmlFor="category"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Category
                </label>

                <select
                  id="category"
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 outline-none focus:border-black"
                >
                  <option value="all">All Categories</option>

                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              {/* AVAILABILITY */}

              <div>
                <label
                  htmlFor="stock"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Availability
                </label>

                <select
                  id="stock"
                  value={stockFilter}
                  onChange={(event) => setStockFilter(event.target.value)}
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 outline-none focus:border-black"
                >
                  <option value="all">All Products</option>

                  <option value="in-stock">In Stock</option>

                  <option value="out-of-stock">Out of Stock</option>
                </select>
              </div>

              {/* SORT */}

              <div>
                <label
                  htmlFor="sort"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Sort By
                </label>

                <select
                  id="sort"
                  value={sort}
                  onChange={(event) =>
                    setSort(event.target.value as SortOption)
                  }
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 outline-none focus:border-black"
                >
                  <option value="default">Default</option>

                  <option value="price-low">Price: Low to High</option>

                  <option value="price-high">Price: High to Low</option>

                  <option value="rating-high">Highest Rating</option>

                  <option value="name">Name: A-Z</option>
                </select>
              </div>
            </div>

            {/* =================================
                  PRICE RANGE
              ================================== */}

            <div className="mt-5">
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Price Range
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                {/* MIN PRICE */}

                <div>
                  <label
                    htmlFor="minPrice"
                    className="mb-2 block text-xs font-medium text-gray-500"
                  >
                    Minimum Price
                  </label>

                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
                      ₹
                    </span>

                    <input
                      id="minPrice"
                      type="number"
                      min="0"
                      step="1"
                      value={minPrice}
                      onChange={(event) => setMinPrice(event.target.value)}
                      placeholder="0"
                      className="w-full rounded-xl border border-gray-300 py-3 pl-9 pr-4 text-gray-900 outline-none transition focus:border-black"
                    />
                  </div>
                </div>

                {/* MAX PRICE */}

                <div>
                  <label
                    htmlFor="maxPrice"
                    className="mb-2 block text-xs font-medium text-gray-500"
                  >
                    Maximum Price
                  </label>

                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
                      ₹
                    </span>

                    <input
                      id="maxPrice"
                      type="number"
                      min="0"
                      step="1"
                      value={maxPrice}
                      onChange={(event) => setMaxPrice(event.target.value)}
                      placeholder="100000"
                      className="w-full rounded-xl border border-gray-300 py-3 pl-9 pr-4 text-gray-900 outline-none transition focus:border-black"
                    />
                  </div>
                </div>
              </div>

              {/* PRICE INFO */}

              {(minPrice || maxPrice) && (
                <p className="mt-3 text-sm text-gray-500">
                  Showing products
                  {minPrice && (
                    <> from ₹{Number(minPrice).toLocaleString("en-IN")}</>
                  )}
                  {maxPrice && (
                    <> up to ₹{Number(maxPrice).toLocaleString("en-IN")}</>
                  )}
                </p>
              )}
            </div>

            {/* =================================
                  RESULTS
              ================================== */}

            <div className="mt-5 flex flex-col gap-3 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-gray-600">
                Showing{" "}
                <span className="font-semibold text-gray-900">
                  {filteredProducts.length}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-gray-900">
                  {products.length}
                </span>{" "}
                products
              </p>

              <button
                type="button"
                onClick={clearFilters}
                disabled={!hasActiveFilters}
                className="self-start rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 sm:self-auto"
              >
                Clear Filters
              </button>
            </div>
          </div>
        )}

        {/* =====================================
            NO PRODUCTS
        ====================================== */}

        {!error && products.length === 0 && (
          <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
            <div className="text-5xl">📦</div>

            <h2 className="mt-5 text-2xl font-bold text-gray-900">
              No Products Available
            </h2>

            <p className="mt-2 text-gray-600">
              Products will appear here when they are added.
            </p>
          </div>
        )}

        {/* =====================================
            NO FILTER RESULTS
        ====================================== */}

        {!error && products.length > 0 && filteredProducts.length === 0 && (
          <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
            <div className="text-5xl">🔎</div>

            <h2 className="mt-5 text-2xl font-bold text-gray-900">
              No Products Found
            </h2>

            <p className="mt-2 text-gray-600">
              Try changing your search, category, price range, or other filters.
            </p>

            <button
              type="button"
              onClick={clearFilters}
              className="mt-6 rounded-xl bg-black px-6 py-3 font-semibold text-white transition hover:bg-gray-800"
            >
              Clear Filters
            </button>
          </div>
        )}

        {/* =====================================
            PRODUCT GRID
        ====================================== */}

        {filteredProducts.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product) => {
              const saved = isInWishlist(product._id);

              return (
                <article
                  key={product._id}
                  className="relative flex overflow-hidden rounded-2xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="flex w-full flex-col">
                    {/* WISHLIST */}

                    <button
                      type="button"
                      onClick={() => toggleWishlist(product)}
                      aria-label={
                        saved
                          ? `Remove ${product.title} from wishlist`
                          : `Add ${product.title} to wishlist`
                      }
                      title={saved ? "Remove from wishlist" : "Add to wishlist"}
                      className="absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white text-xl shadow-md transition hover:scale-110"
                    >
                      {saved ? "❤️" : "🤍"}
                    </button>

                    {/* IMAGE */}

                    <Link
                      href={`/products/${product._id}`}
                      className="flex h-56 items-center justify-center bg-gray-100 p-5"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}

                      <img
                        src={product.image}
                        alt={product.title}
                        className="h-full w-full object-contain"
                      />
                    </Link>

                    {/* DETAILS */}

                    <div className="flex flex-1 flex-col p-5">
                      <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                        {product.category}
                      </p>

                      <Link href={`/products/${product._id}`}>
                        <h2 className="mt-2 line-clamp-2 text-lg font-bold text-gray-900 hover:underline">
                          {product.title}
                        </h2>
                      </Link>

                      <p className="mt-2 line-clamp-2 text-sm text-gray-600">
                        {product.description}
                      </p>

                      {/* RATING */}

                      <div className="mt-4 text-sm font-medium text-gray-700">
                        ⭐ {product.rating} / 5
                      </div>

                      {/* PRICE */}

                      <p className="mt-3 text-2xl font-bold text-gray-900">
                        ₹{Number(product.price).toLocaleString("en-IN")}
                      </p>

                      {/* STOCK */}

                      <div className="mt-2">
                        {product.stock > 0 ? (
                          <span className="text-sm font-semibold text-green-600">
                            {product.stock} in stock
                          </span>
                        ) : (
                          <span className="text-sm font-semibold text-red-600">
                            Out of stock
                          </span>
                        )}
                      </div>

                      {/* BUTTONS */}

                      <div className="mt-auto grid grid-cols-2 gap-3 pt-5">
                        <Link
                          href={`/products/${product._id}`}
                          className="rounded-xl border border-gray-300 px-4 py-3 text-center text-sm font-semibold text-gray-900 transition hover:bg-gray-50"
                        >
                          View
                        </Link>

                        <button
                          type="button"
                          disabled={product.stock <= 0}
                          onClick={() =>
                            addToCart({
                              ...product,
                              quantity: 1,
                            })
                          }
                          className="rounded-xl bg-black px-4 py-3 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-300"
                        >
                          {product.stock > 0 ? "Add to Cart" : "Unavailable"}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
