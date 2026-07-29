"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";

interface Product {
  _id: string;
  title: string;
  description?: string;
  price: number;
  category?: string;
  image?: string;
  stock?: number;
  rating?: number;
}

export default function ProductsPage() {
  const { addToCart } = useCart();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("default");

  // =========================
  // Fetch Products
  // =========================
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch("/api/products", {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to fetch products"
          );
        }

        // Supports both:
        // { products: [...] }
        // OR direct [...]
        const productList = Array.isArray(data)
          ? data
          : data.products || [];

        setProducts(productList);
      } catch (error) {
        console.error("Products Error:", error);

        setError(
          error instanceof Error
            ? error.message
            : "Failed to load products"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // =========================
  // Categories
  // =========================
  const categories = useMemo(() => {
    const uniqueCategories = products
      .map((product) => product.category)
      .filter(
        (value): value is string =>
          Boolean(value)
      );

    return Array.from(new Set(uniqueCategories));
  }, [products]);

  // =========================
  // Filter + Search + Sort
  // =========================
  const filteredProducts = useMemo(() => {
    let result = [...products];

    // Search
    const searchText = search.trim().toLowerCase();

    if (searchText) {
      result = result.filter((product) => {
        return (
          product.title
            .toLowerCase()
            .includes(searchText) ||
          product.description
            ?.toLowerCase()
            .includes(searchText) ||
          product.category
            ?.toLowerCase()
            .includes(searchText)
        );
      });
    }

    // Category
    if (category !== "all") {
      result = result.filter(
        (product) => product.category === category
      );
    }

    // Sorting
    if (sort === "price-low") {
      result.sort((a, b) => a.price - b.price);
    }

    if (sort === "price-high") {
      result.sort((a, b) => b.price - a.price);
    }

    if (sort === "name-az") {
      result.sort((a, b) =>
        a.title.localeCompare(b.title)
      );
    }

    if (sort === "name-za") {
      result.sort((a, b) =>
        b.title.localeCompare(a.title)
      );
    }

    if (sort === "rating") {
      result.sort(
        (a, b) => (b.rating || 0) - (a.rating || 0)
      );
    }

    return result;
  }, [products, search, category, sort]);

  // =========================
  // Add Product To Cart
  // =========================
 const handleAddToCart = (product: Product) => {
  addToCart({
    _id: product._id,
    title: product.title,
    description: product.description || "",
    price: product.price,
    category: product.category || "",
    image: product.image || "",
    rating: product.rating,
    stock: product.stock,
  });
};

  // =========================
  // Loading
  // =========================
  if (loading) {
    return (
      <main className="min-h-screen bg-gray-100">
        <div className="mx-auto max-w-7xl px-6 py-16 text-center">
          <h2 className="text-2xl font-bold text-gray-900">
            Loading products...
          </h2>
        </div>
      </main>
    );
  }

  // =========================
  // Error
  // =========================
  if (error) {
    return (
      <main className="min-h-screen bg-gray-100">
        <div className="mx-auto max-w-xl px-6 py-16">
          <div className="rounded-2xl bg-white p-8 text-center shadow">
            <h2 className="text-2xl font-bold text-red-600">
              Failed to load products
            </h2>

            <p className="mt-3 text-gray-600">
              {error}
            </p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100">

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">

        {/* =========================
            Heading
        ========================== */}

        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900">
            Our Products
          </h1>

          <p className="mt-2 text-gray-600">
            Discover quality products across multiple
            categories.
          </p>
        </div>

        {/* =========================
            Search
        ========================== */}

        <div className="mb-6">

          <div className="relative">

            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl">
              🔍
            </span>

            <input
              type="text"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search for mobiles, clothes, shoes..."
              className="w-full rounded-xl border border-gray-300 bg-white py-4 pl-12 pr-4 text-gray-900 outline-none transition focus:border-black"
            />

          </div>

        </div>

        {/* =========================
            Filters
        ========================== */}

        <div className="mb-8 flex flex-col gap-4 rounded-xl bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">

          <div className="flex flex-col gap-4 sm:flex-row">

            {/* Category */}

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Category
              </label>

              <select
                value={category}
                onChange={(event) =>
                  setCategory(event.target.value)
                }
                className="min-w-48 rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900 outline-none focus:border-black"
              >
                <option value="all">
                  All Categories
                </option>

                {categories.map((item) => (
                  <option
                    key={item}
                    value={item}
                  >
                    {item}
                  </option>
                ))}

              </select>
            </div>

            {/* Sort */}

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Sort By
              </label>

              <select
                value={sort}
                onChange={(event) =>
                  setSort(event.target.value)
                }
                className="min-w-52 rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900 outline-none focus:border-black"
              >
                <option value="default">
                  Default
                </option>

                <option value="price-low">
                  Price: Low to High
                </option>

                <option value="price-high">
                  Price: High to Low
                </option>

                <option value="name-az">
                  Name: A to Z
                </option>

                <option value="name-za">
                  Name: Z to A
                </option>

                <option value="rating">
                  Highest Rating
                </option>

              </select>
            </div>

          </div>

          {/* Result count */}

          <p className="text-sm font-medium text-gray-500">
            {filteredProducts.length} product
            {filteredProducts.length !== 1 ? "s" : ""} found
          </p>

        </div>

        {/* =========================
            No Products
        ========================== */}

        {filteredProducts.length === 0 ? (

          <div className="rounded-2xl bg-white p-12 text-center shadow-sm">

            <div className="text-6xl">
              🔍
            </div>

            <h2 className="mt-4 text-2xl font-bold text-gray-900">
              No products found
            </h2>

            <p className="mt-2 text-gray-500">
              Try another search or category.
            </p>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                setCategory("all");
                setSort("default");
              }}
              className="mt-6 rounded-lg bg-black px-6 py-3 font-semibold text-white transition hover:bg-gray-800"
            >
              Clear Filters
            </button>

          </div>

        ) : (

          /* =========================
              Product Grid
          ========================== */

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

            {filteredProducts.map((product) => (

              <div
                key={product._id}
                className="overflow-hidden rounded-2xl bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
              >

                {/* Product Image */}

                <Link href={`/products/${product._id}`}>

                  <div className="flex h-60 items-center justify-center bg-gray-50 p-5">

                    {product.image ? (

                      <img
                        src={product.image}
                        alt={product.title}
                        className="h-full w-full object-contain"
                      />

                    ) : (

                      <div className="text-6xl">
                        📦
                      </div>

                    )}

                  </div>

                </Link>

                {/* Product Information */}

                <div className="p-5">

                  {product.category && (
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                      {product.category}
                    </p>
                  )}

                  <Link
                    href={`/products/${product._id}`}
                  >
                    <h2 className="line-clamp-2 min-h-14 text-lg font-bold text-gray-900 transition hover:text-gray-600">
                      {product.title}
                    </h2>
                  </Link>

                  {/* Rating */}

                  {product.rating !== undefined && (
                    <p className="mt-2 text-sm text-gray-600">
                      ⭐ {product.rating}
                    </p>
                  )}

                  {/* Price */}

                  <p className="mt-3 text-2xl font-bold text-gray-900">
                    ₹
                    {product.price.toLocaleString(
                      "en-IN"
                    )}
                  </p>

                  {/* Stock */}

                  {product.stock !== undefined && (
                    <p
                      className={`mt-2 text-sm font-medium ${
                        product.stock > 0
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {product.stock > 0
                        ? `${product.stock} in stock`
                        : "Out of stock"}
                    </p>
                  )}

                  {/* Buttons */}

                  <div className="mt-5 grid grid-cols-2 gap-3">

                    <Link
                      href={`/products/${product._id}`}
                      className="rounded-lg border border-black px-4 py-3 text-center font-semibold text-black transition hover:bg-gray-100"
                    >
                      View
                    </Link>

                    <button
                      type="button"
                      disabled={
                        product.stock !== undefined &&
                        product.stock <= 0
                      }
                      onClick={() =>
                        handleAddToCart(product)
                      }
                      className="rounded-lg bg-black px-4 py-3 font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-400"
                    >
                      Add to Cart
                    </button>

                  </div>

                </div>

              </div>

            ))}

          </div>

        )}

      </div>

    </main>
  );
}