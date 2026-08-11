"use client";

import { useEffect, useState } from "react";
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
  // ==============================
  // PRODUCTS
  // ==============================

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // ==============================
  // AI SEARCH
  // ==============================

  const [query, setQuery] = useState("");
  const [recommendation, setRecommendation] = useState("");
  const [searchLoading, setSearchLoading] = useState(false);

  // ==============================
  // CART
  // ==============================

  const { addToCart } = useCart();

  // ==============================
  // PRODUCT URL HELPER
  // ==============================

  const getProductId = (product: Product) => {
    return String(product._id).trim();
  };

  const getProductUrl = (product: Product) => {
    const productId = getProductId(product);

    return `/products/${encodeURIComponent(productId)}`;
  };

  // ==============================
  // FETCH PRODUCTS
  // ==============================

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);

        const response = await fetch("/api/products", {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || data.error || "Failed to fetch products",
          );
        }

        if (Array.isArray(data.products)) {
          setProducts(data.products);
        } else {
          setProducts([]);
        }
      } catch (error) {
        console.error("Error fetching products:", error);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    void fetchProducts();
  }, []);

  // ==============================
  // GEMINI AI SEARCH
  // ==============================

  const handleSearch = async () => {
    if (!query.trim()) {
      alert("Please enter something to search");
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

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || data.message || "AI search failed",
        );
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

  // ==============================
  // LOADING
  // ==============================

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-gray-300 border-t-black"></div>

          <h2 className="text-xl font-semibold text-gray-800">
            Loading products...
          </h2>
        </div>
      </main>
    );
  }

  // ==============================
  // MAIN PAGE
  // ==============================

  return (
    <main className="min-h-screen bg-gray-100">

      {/* ==============================
          HERO
      ============================== */}

      <section className="bg-black px-6 py-16 text-white">
        <div className="mx-auto max-w-7xl text-center">

          <h1 className="text-4xl font-bold md:text-6xl">
            Welcome to BharatMart
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-gray-300 md:text-lg">
            Discover quality products across multiple categories and shop
            conveniently from anywhere in India.
          </p>

          <a
            href="#products"
            className="mt-8 inline-block rounded-lg bg-white px-7 py-3 font-semibold text-black transition hover:bg-gray-200"
          >
            Shop Now
          </a>

        </div>
      </section>

      {/* ==============================
          AI PRODUCT ASSISTANT
      ============================== */}

      <section className="px-6 py-10">
        <div className="mx-auto max-w-4xl">

          <div className="mb-5 text-center">

            <h2 className="text-3xl font-bold text-gray-900">
              AI Product Assistant
            </h2>

            <p className="mt-2 text-gray-600">
              Tell us what you need and our AI will recommend products from
              BharatMart.
            </p>

          </div>

          <div className="rounded-2xl bg-white p-5 shadow-md">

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
                placeholder="Example: best running shoes"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none transition focus:border-black"
              />

              <button
                type="button"
                onClick={() => void handleSearch()}
                disabled={searchLoading}
                className="rounded-lg bg-black px-7 py-3 font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {searchLoading ? "Searching..." : "Ask AI"}
              </button>

            </div>

            {/* AI Recommendation */}

            {recommendation && (
              <div className="mt-5 rounded-xl bg-gray-100 p-5">

                <h3 className="mb-2 text-lg font-bold text-gray-900">
                  ✨ AI Recommendation
                </h3>

                <p className="whitespace-pre-line leading-7 text-gray-700">
                  {recommendation}
                </p>

              </div>
            )}

          </div>

        </div>
      </section>

      {/* ==============================
          PRODUCTS
      ============================== */}

      <section
        id="products"
        className="scroll-mt-24 px-6 py-12"
      >
        <div className="mx-auto max-w-7xl">

          {/* Heading */}

          <div className="mb-10 text-center">

            <h2 className="text-4xl font-bold text-gray-900">
              Our Products
            </h2>

            <p className="mt-3 text-gray-600">
              Explore our latest collection
            </p>

            <p className="mt-1 text-sm text-gray-500">
              {products.length} products available
            </p>

          </div>

          {/* Products Grid */}

          {products.length > 0 ? (

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

              {products.map((item) => {

                const outOfStock =
                  item.stock !== undefined && item.stock <= 0;

                const productId = getProductId(item);
                const productUrl = getProductUrl(item);

                return (
                  <div
                    key={productId}
                    className="group overflow-hidden rounded-2xl bg-white shadow-md transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                  >

                    {/* IMAGE */}

                    <Link href={productUrl}>
                      <div className="relative h-64 w-full cursor-pointer overflow-hidden bg-gray-100">

                        <img
                          src={item.image}
                          alt={item.title}
                          className="h-full w-full object-contain p-4 transition duration-300 group-hover:scale-105"
                        />

                        <span className="absolute left-3 top-3 rounded-full bg-black px-3 py-1 text-xs font-medium capitalize text-white">
                          {item.category}
                        </span>

                      </div>
                    </Link>

                    {/* INFORMATION */}

                    <div className="p-5">

                      {/* TITLE */}

                      <Link href={productUrl}>
                        <h3 className="line-clamp-1 cursor-pointer text-xl font-bold text-gray-900 transition hover:text-gray-600">
                          {item.title}
                        </h3>
                      </Link>

                      {/* DESCRIPTION */}

                      <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-gray-600">
                        {item.description}
                      </p>

                      {/* RATING */}

                      {item.rating !== undefined && (
                        <div className="mt-4 flex items-center gap-2">

                          <span className="text-lg text-yellow-500">
                            ★
                          </span>

                          <span className="text-sm font-medium text-gray-700">
                            {Number(item.rating).toFixed(1)}
                          </span>

                        </div>
                      )}

                      {/* STOCK */}

                      {item.stock !== undefined && (
                        <p
                          className={`mt-3 text-sm font-medium ${
                            item.stock > 0
                              ? "text-green-600"
                              : "text-red-600"
                          }`}
                        >
                          {item.stock > 0
                            ? `${item.stock} items available`
                            : "Out of stock"}
                        </p>
                      )}

                      {/* PRICE */}

                      <p className="mt-4 text-2xl font-bold text-gray-900">
                        ₹{Number(item.price).toLocaleString("en-IN")}
                      </p>

                      {/* BUTTONS */}

                      <div className="mt-5 grid grid-cols-2 gap-2">

                        {/* VIEW PRODUCT */}

                        <Link
                          href={productUrl}
                          className="rounded-lg border border-black px-3 py-2 text-center text-sm font-medium text-black transition hover:bg-gray-100"
                        >
                          View Product
                        </Link>

                        {/* ADD TO CART */}

                        <button
                          type="button"
                          onClick={() =>
                            addToCart({
                              _id: productId,
                              title: item.title,
                              price: item.price,
                              image: item.image,
                              quantity: 1,
                              category: item.category,
                              description: item.description,
                              stock: item.stock,
                            })
                          }
                          disabled={outOfStock}
                          className="rounded-lg bg-black px-3 py-2 text-sm font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-400"
                        >
                          {outOfStock
                            ? "Out of Stock"
                            : "Add to Cart"}
                        </button>

                      </div>

                    </div>

                  </div>
                );
              })}

            </div>

          ) : (

            /* NO PRODUCTS */

            <div className="py-20 text-center">

              <h2 className="text-2xl font-semibold text-gray-800">
                No products found
              </h2>

              <p className="mt-2 text-gray-500">
                Please try again later.
              </p>

            </div>

          )}

        </div>
      </section>

    </main>
  );
}