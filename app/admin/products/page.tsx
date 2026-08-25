"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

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

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [deletingId, setDeletingId] =
    useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [category, setCategory] =
    useState("All");

  const [stockFilter, setStockFilter] =
    useState("All");

  // ============================================================
  // FETCH PRODUCTS
  // ============================================================

  useEffect(() => {
    let cancelled = false;

    async function loadProducts() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "/api/admin/products",
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
          },
        );

        const contentType =
          response.headers.get(
            "content-type",
          );

        if (
          !contentType?.includes(
            "application/json",
          )
        ) {
          throw new Error(
            "Invalid server response",
          );
        }

        const data =
          await response.json();

        if (
          !response.ok ||
          !data.success
        ) {
          throw new Error(
            data.message ||
              "Failed to fetch products",
          );
        }

        if (!cancelled) {
          setProducts(
            Array.isArray(data.products)
              ? data.products
              : [],
          );
        }
      } catch (error) {
        console.error(
          "Fetch Products Error:",
          error,
        );

        if (!cancelled) {
          setError(
            error instanceof Error
              ? error.message
              : "Failed to fetch products",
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
  // DELETE PRODUCT
  // ============================================================

  const handleDelete = async (
    productId: string,
    productTitle: string,
  ) => {
    const confirmed =
      window.confirm(
        `Are you sure you want to delete "${productTitle}"?`,
      );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(productId);
      setError("");
      setMessage("");

      const response = await fetch(
        `/api/admin/products/${productId}`,
        {
          method: "DELETE",
          credentials: "include",
        },
      );

      const contentType =
        response.headers.get(
          "content-type",
        );

      if (
        !contentType?.includes(
          "application/json",
        )
      ) {
        throw new Error(
          "Invalid server response",
        );
      }

      const data =
        await response.json();

      if (
        !response.ok ||
        !data.success
      ) {
        throw new Error(
          data.message ||
            "Failed to delete product",
        );
      }

      setProducts(
        (previousProducts) =>
          previousProducts.filter(
            (product) =>
              product._id !==
              productId,
          ),
      );

      setMessage(
        "Product deleted successfully!",
      );

      window.setTimeout(() => {
        setMessage("");
      }, 3000);
    } catch (error) {
      console.error(
        "Delete Product Error:",
        error,
      );

      setError(
        error instanceof Error
          ? error.message
          : "Failed to delete product",
      );
    } finally {
      setDeletingId(null);
    }
  };

  // ============================================================
  // CATEGORIES
  // ============================================================

  const categories = useMemo(() => {
    return Array.from(
      new Set(
        products
          .map(
            (product) =>
              product.category,
          )
          .filter(Boolean),
      ),
    ).sort((a, b) =>
      a.localeCompare(b),
    );
  }, [products]);

  // ============================================================
  // FILTER PRODUCTS
  // ============================================================

  const filteredProducts =
    useMemo(() => {
      const searchValue =
        search.trim().toLowerCase();

      return products.filter(
        (product) => {
          const matchesSearch =
            !searchValue ||
            product.title
              .toLowerCase()
              .includes(searchValue) ||
            product.description
              .toLowerCase()
              .includes(searchValue) ||
            product.category
              .toLowerCase()
              .includes(searchValue);

          const matchesCategory =
            category === "All" ||
            product.category ===
              category;

          const matchesStock =
            stockFilter === "All" ||
            (stockFilter ===
              "In Stock" &&
              product.stock > 0) ||
            (stockFilter ===
              "Low Stock" &&
              product.stock > 0 &&
              product.stock <= 5) ||
            (stockFilter ===
              "Out of Stock" &&
              product.stock === 0);

          return (
            matchesSearch &&
            matchesCategory &&
            matchesStock
          );
        },
      );
    }, [
      products,
      search,
      category,
      stockFilter,
    ]);

  // ============================================================
  // STATISTICS
  // ============================================================

  const totalProducts =
    products.length;

  const inStockProducts =
    products.filter(
      (product) => product.stock > 0,
    ).length;

  const lowStockProducts =
    products.filter(
      (product) =>
        product.stock > 0 &&
        product.stock <= 5,
    ).length;

  const outOfStockProducts =
    products.filter(
      (product) =>
        product.stock === 0,
    ).length;

  // ============================================================
  // LOADING
  // ============================================================

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f3f4f6] px-4 py-16 sm:px-6">

        <div className="mx-auto max-w-7xl">

          <div className="rounded-3xl bg-white p-12 text-center shadow-sm ring-1 ring-gray-200">

            <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-gray-200 border-t-orange-500" />

            <h2 className="mt-5 text-lg font-black text-gray-900">
              Loading NexCart Products...
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Preparing product management
            </p>

          </div>

        </div>

      </main>
    );
  }

  // ============================================================
  // MAIN PAGE
  // ============================================================

  return (
    <main className="min-h-screen bg-[#f3f4f6] px-4 py-6 sm:px-6 lg:px-8 lg:py-10">

      <div className="mx-auto max-w-7xl">

        {/* ====================================================
            HEADER
        ===================================================== */}

        <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#131921] via-gray-900 to-orange-950 text-white shadow-xl">

          <div className="relative p-6 sm:p-8 lg:p-10">

            <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-orange-500/10" />

            <div className="relative flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">

              <div>

                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-orange-400/20 bg-orange-500/10 px-4 py-2 text-xs font-black uppercase tracking-widest text-orange-300">
                  📦 NexCart Admin
                </div>

                <h1 className="text-3xl font-black sm:text-4xl">
                  Manage Products
                </h1>

                <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-300 sm:text-base">
                  Add, edit, monitor stock and
                  manage every product in your
                  NexCart store.
                </p>

              </div>

              <Link
                href="/admin/products/add"
                className="inline-flex items-center justify-center rounded-xl bg-orange-500 px-6 py-3.5 text-sm font-black text-white shadow-lg transition hover:bg-orange-600"
              >
                + Add Product
              </Link>

            </div>

          </div>

        </section>

        {/* ====================================================
            STAT CARDS
        ===================================================== */}

        <section className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

          {/* TOTAL */}

          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

            <div className="flex items-start justify-between">

              <div>

                <p className="text-xs font-black uppercase tracking-wider text-gray-500">
                  Total Products
                </p>

                <p className="mt-3 text-4xl font-black text-gray-950">
                  {totalProducts}
                </p>

              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100 text-2xl">
                📦
              </div>

            </div>

          </div>

          {/* IN STOCK */}

          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

            <div className="flex items-start justify-between">

              <div>

                <p className="text-xs font-black uppercase tracking-wider text-gray-500">
                  In Stock
                </p>

                <p className="mt-3 text-4xl font-black text-green-600">
                  {inStockProducts}
                </p>

              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-2xl">
                ✓
              </div>

            </div>

          </div>

          {/* LOW STOCK */}

          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

            <div className="flex items-start justify-between">

              <div>

                <p className="text-xs font-black uppercase tracking-wider text-gray-500">
                  Low Stock
                </p>

                <p className="mt-3 text-4xl font-black text-yellow-600">
                  {lowStockProducts}
                </p>

              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-yellow-100 text-2xl">
                ⚠️
              </div>

            </div>

          </div>

          {/* OUT OF STOCK */}

          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

            <div className="flex items-start justify-between">

              <div>

                <p className="text-xs font-black uppercase tracking-wider text-gray-500">
                  Out of Stock
                </p>

                <p className="mt-3 text-4xl font-black text-red-600">
                  {outOfStockProducts}
                </p>

              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-100 text-2xl">
                🚫
              </div>

            </div>

          </div>

        </section>

        {/* ====================================================
            MESSAGES
        ===================================================== */}

        {message && (
          <div className="mt-6 rounded-2xl border border-green-200 bg-green-50 p-4 text-sm font-bold text-green-700">
            ✓ {message}
          </div>
        )}

        {error && (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-700">
            ⚠️ {error}
          </div>
        )}

        {/* ====================================================
            FILTER BAR
        ===================================================== */}

        {products.length > 0 && (
          <section className="mt-7 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">

            <div className="flex flex-col gap-4 lg:flex-row lg:items-end">

              {/* SEARCH */}

              <div className="min-w-0 flex-1">

                <label
                  htmlFor="product-search"
                  className="mb-2 block text-xs font-black uppercase tracking-wider text-gray-500"
                >
                  Search Products
                </label>

                <div className="flex overflow-hidden rounded-xl border border-gray-300 bg-white focus-within:border-orange-500 focus-within:ring-4 focus-within:ring-orange-100">

                  <span className="flex items-center pl-4 text-gray-400">
                    🔍
                  </span>

                  <input
                    id="product-search"
                    type="search"
                    value={search}
                    onChange={(event) =>
                      setSearch(
                        event.target.value,
                      )
                    }
                    placeholder="Search by product, category or description..."
                    className="min-w-0 flex-1 bg-white px-3 py-3 text-sm font-medium text-gray-950 outline-none placeholder:text-gray-400"
                  />

                  {search && (
                    <button
                      type="button"
                      onClick={() =>
                        setSearch("")
                      }
                      className="px-4 text-gray-400 hover:text-gray-900"
                    >
                      ✕
                    </button>
                  )}

                </div>

              </div>

              {/* CATEGORY */}

              <div className="lg:w-52">

                <label
                  htmlFor="category-filter"
                  className="mb-2 block text-xs font-black uppercase tracking-wider text-gray-500"
                >
                  Category
                </label>

                <select
                  id="category-filter"
                  value={category}
                  onChange={(event) =>
                    setCategory(
                      event.target.value,
                    )
                  }
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm font-semibold text-gray-950 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-100"
                >
                  <option value="All">
                    All Categories
                  </option>

                  {categories.map(
                    (item) => (
                      <option
                        key={item}
                        value={item}
                      >
                        {item}
                      </option>
                    ),
                  )}
                </select>

              </div>

              {/* STOCK */}

              <div className="lg:w-48">

                <label
                  htmlFor="stock-filter"
                  className="mb-2 block text-xs font-black uppercase tracking-wider text-gray-500"
                >
                  Stock
                </label>

                <select
                  id="stock-filter"
                  value={stockFilter}
                  onChange={(event) =>
                    setStockFilter(
                      event.target.value,
                    )
                  }
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm font-semibold text-gray-950 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-100"
                >
                  <option value="All">
                    All Stock
                  </option>

                  <option value="In Stock">
                    In Stock
                  </option>

                  <option value="Low Stock">
                    Low Stock
                  </option>

                  <option value="Out of Stock">
                    Out of Stock
                  </option>
                </select>

              </div>

            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">

              <p className="text-xs font-medium text-gray-500">
                Showing{" "}
                <span className="font-black text-gray-900">
                  {filteredProducts.length}
                </span>{" "}
                of{" "}
                <span className="font-black text-gray-900">
                  {products.length}
                </span>{" "}
                products
              </p>

              {(search ||
                category !== "All" ||
                stockFilter !== "All") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setCategory("All");
                    setStockFilter("All");
                  }}
                  className="text-xs font-black text-orange-600 hover:text-orange-700"
                >
                  Clear Filters
                </button>
              )}

            </div>

          </section>
        )}

        {/* ====================================================
            NO PRODUCTS
        ===================================================== */}

        {!error &&
          products.length === 0 && (
            <div className="mt-7 rounded-3xl border border-gray-200 bg-white p-12 text-center shadow-sm">

              <div className="text-6xl">
                📦
              </div>

              <h2 className="mt-5 text-2xl font-black text-gray-950">
                No Products Found
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Add your first product to
                NexCart.
              </p>

              <Link
                href="/admin/products/add"
                className="mt-6 inline-flex rounded-xl bg-orange-500 px-6 py-3 font-black text-white transition hover:bg-orange-600"
              >
                + Add Product
              </Link>

            </div>
          )}

        {/* ====================================================
            FILTER EMPTY
        ===================================================== */}

        {products.length > 0 &&
          filteredProducts.length ===
            0 && (
            <div className="mt-7 rounded-3xl border border-gray-200 bg-white p-12 text-center shadow-sm">

              <div className="text-5xl">
                🔎
              </div>

              <h2 className="mt-5 text-2xl font-black text-gray-950">
                No Matching Products
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Try changing your search or
                filters.
              </p>

              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCategory("All");
                  setStockFilter("All");
                }}
                className="mt-6 rounded-xl bg-orange-500 px-6 py-3 text-sm font-black text-white transition hover:bg-orange-600"
              >
                Clear Filters
              </button>

            </div>
          )}

        {/* ====================================================
            DESKTOP TABLE
        ===================================================== */}

        {filteredProducts.length > 0 && (
          <section className="mt-7 hidden overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm lg:block">

            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-5">

              <div>
                <h2 className="text-lg font-black text-gray-950">
                  Product Inventory
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Manage your current store inventory
                </p>
              </div>

              <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-black text-orange-600">
                {filteredProducts.length} Products
              </span>

            </div>

            <div className="overflow-x-auto">

              <table className="w-full min-w-[1050px] text-left">

                <thead className="border-b border-gray-200 bg-gray-50">

                  <tr>

                    <th className="px-6 py-4 text-xs font-black uppercase tracking-wider text-gray-500">
                      Product
                    </th>

                    <th className="px-6 py-4 text-xs font-black uppercase tracking-wider text-gray-500">
                      Category
                    </th>

                    <th className="px-6 py-4 text-xs font-black uppercase tracking-wider text-gray-500">
                      Price
                    </th>

                    <th className="px-6 py-4 text-xs font-black uppercase tracking-wider text-gray-500">
                      Stock
                    </th>

                    <th className="px-6 py-4 text-xs font-black uppercase tracking-wider text-gray-500">
                      Rating
                    </th>

                    <th className="px-6 py-4 text-right text-xs font-black uppercase tracking-wider text-gray-500">
                      Actions
                    </th>

                  </tr>

                </thead>

                <tbody className="divide-y divide-gray-100">

                  {filteredProducts.map(
                    (product) => {

                      const lowStock =
                        product.stock >
                          0 &&
                        product.stock <= 5;

                      return (
                        <tr
                          key={product._id}
                          className="transition hover:bg-orange-50/40"
                        >

                          {/* PRODUCT */}

                          <td className="px-6 py-5">

                            <div className="flex items-center gap-4">

                              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-gray-50">

                                <img
                                  src={
                                    product.image
                                  }
                                  alt={
                                    product.title
                                  }
                                  className="h-full w-full object-contain p-1"
                                />

                              </div>

                              <div className="min-w-0">

                                <p className="max-w-sm truncate font-black text-gray-950">
                                  {
                                    product.title
                                  }
                                </p>

                                <p className="mt-1 max-w-sm truncate text-xs text-gray-500">
                                  {
                                    product.description
                                  }
                                </p>

                                <p className="mt-1 text-[10px] font-medium text-gray-400">
                                  ID:{" "}
                                  {
                                    product._id
                                  }
                                </p>

                              </div>

                            </div>

                          </td>

                          {/* CATEGORY */}

                          <td className="px-6 py-5">

                            <span className="rounded-full bg-gray-100 px-3 py-1.5 text-xs font-black capitalize text-gray-700">
                              {
                                product.category
                              }
                            </span>

                          </td>

                          {/* PRICE */}

                          <td className="px-6 py-5">

                            <span className="text-sm font-black text-gray-950">
                              ₹
                              {Number(
                                product.price,
                              ).toLocaleString(
                                "en-IN",
                              )}
                            </span>

                          </td>

                          {/* STOCK */}

                          <td className="px-6 py-5">

                            {product.stock ===
                            0 ? (
                              <span className="rounded-full bg-red-100 px-3 py-1.5 text-xs font-black text-red-700">
                                Out of stock
                              </span>
                            ) : lowStock ? (
                              <span className="rounded-full bg-yellow-100 px-3 py-1.5 text-xs font-black text-yellow-700">
                                ⚠{" "}
                                {
                                  product.stock
                                }{" "}
                                left
                              </span>
                            ) : (
                              <span className="rounded-full bg-green-100 px-3 py-1.5 text-xs font-black text-green-700">
                                {
                                  product.stock
                                }{" "}
                                in stock
                              </span>
                            )}

                          </td>

                          {/* RATING */}

                          <td className="px-6 py-5">

                            <span className="rounded-lg bg-gray-100 px-2.5 py-1.5 text-xs font-black text-gray-800">
                              ⭐{" "}
                              {Number(
                                product.rating ??
                                  0,
                              ).toFixed(
                                1,
                              )}
                            </span>

                          </td>

                          {/* ACTIONS */}

                          <td className="px-6 py-5">

                            <div className="flex justify-end gap-2">

                              <Link
                                href={`/admin/products/${product._id}/edit`}
                                className="rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-xs font-black text-gray-800 transition hover:border-orange-400 hover:bg-orange-50"
                              >
                                Edit
                              </Link>

                              <button
                                type="button"
                                disabled={
                                  deletingId ===
                                  product._id
                                }
                                onClick={() =>
                                  handleDelete(
                                    product._id,
                                    product.title,
                                  )
                                }
                                className="rounded-xl bg-red-600 px-4 py-2.5 text-xs font-black text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {deletingId ===
                                product._id
                                  ? "Deleting..."
                                  : "Delete"}
                              </button>

                            </div>

                          </td>

                        </tr>
                      );
                    },
                  )}

                </tbody>

              </table>

            </div>

          </section>
        )}

        {/* ====================================================
            MOBILE PRODUCT CARDS
        ===================================================== */}

        {filteredProducts.length > 0 && (
          <section className="mt-7 space-y-4 lg:hidden">

            {filteredProducts.map(
              (product) => {

                const lowStock =
                  product.stock > 0 &&
                  product.stock <= 5;

                return (
                  <article
                    key={product._id}
                    className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
                  >

                    <div className="flex gap-4 p-4">

                      <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-gray-50">

                        <img
                          src={product.image}
                          alt={product.title}
                          className="h-full w-full object-contain p-2"
                        />

                      </div>

                      <div className="min-w-0 flex-1">

                        <div className="flex items-start justify-between gap-2">

                          <h3 className="line-clamp-2 text-sm font-black text-gray-950">
                            {product.title}
                          </h3>

                        </div>

                        <p className="mt-1 truncate text-xs text-gray-500">
                          {product.category}
                        </p>

                        <p className="mt-2 text-lg font-black text-gray-950">
                          ₹
                          {Number(
                            product.price,
                          ).toLocaleString(
                            "en-IN",
                          )}
                        </p>

                        <div className="mt-2 flex flex-wrap gap-2">

                          <span className="rounded-md bg-gray-100 px-2 py-1 text-[10px] font-black">
                            ⭐{" "}
                            {Number(
                              product.rating ??
                                0,
                            ).toFixed(
                              1,
                            )}
                          </span>

                          {product.stock ===
                          0 ? (
                            <span className="rounded-md bg-red-100 px-2 py-1 text-[10px] font-black text-red-700">
                              Out of stock
                            </span>
                          ) : lowStock ? (
                            <span className="rounded-md bg-yellow-100 px-2 py-1 text-[10px] font-black text-yellow-700">
                              ⚠{" "}
                              {
                                product.stock
                              }{" "}
                              left
                            </span>
                          ) : (
                            <span className="rounded-md bg-green-100 px-2 py-1 text-[10px] font-black text-green-700">
                              {
                                product.stock
                              }{" "}
                              in stock
                            </span>
                          )}

                        </div>

                      </div>

                    </div>

                    <div className="grid grid-cols-2 gap-2 border-t border-gray-100 p-4">

                      <Link
                        href={`/admin/products/${product._id}/edit`}
                        className="rounded-xl border border-gray-300 py-3 text-center text-xs font-black text-gray-800 transition hover:border-orange-400 hover:bg-orange-50"
                      >
                        ✏️ Edit Product
                      </Link>

                      <button
                        type="button"
                        disabled={
                          deletingId ===
                          product._id
                        }
                        onClick={() =>
                          handleDelete(
                            product._id,
                            product.title,
                          )
                        }
                        className="rounded-xl bg-red-600 py-3 text-xs font-black text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {deletingId ===
                        product._id
                          ? "Deleting..."
                          : "🗑 Delete"}
                      </button>

                    </div>

                  </article>
                );
              },
            )}

          </section>
        )}

        {/* ====================================================
            FOOTER
        ===================================================== */}

        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pb-5 text-[11px] font-medium text-gray-400">

          <span>
            🔒 Secure Admin Panel
          </span>

          <span>
            ✓ NexCart Inventory
          </span>

          <span>
            📦 Product Management
          </span>

        </div>

      </div>

    </main>
  );
}