"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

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
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // ==========================================
  // FETCH PRODUCTS
  // ==========================================

  useEffect(() => {
    let cancelled = false;

    async function loadProducts() {
      try {
        const response = await fetch("/api/admin/products", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to fetch products");
        }

        if (!cancelled) {
          setProducts(data.products || []);
          setError("");
        }
      } catch (error) {
        console.error("Fetch Products Error:", error);

        if (!cancelled) {
          setError(
            error instanceof Error ? error.message : "Failed to fetch products",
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
  // DELETE PRODUCT
  // ==========================================

  const handleDelete = async (productId: string, productTitle: string) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${productTitle}"?`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(productId);
      setError("");
      setMessage("");

      const response = await fetch(`/api/admin/products/${productId}`, {
        method: "DELETE",
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to delete product");
      }

      setProducts((previousProducts) =>
        previousProducts.filter((product) => product._id !== productId),
      );

      setMessage("Product deleted successfully!");

      window.setTimeout(() => {
        setMessage("");
      }, 3000);
    } catch (error) {
      console.error("Delete Product Error:", error);

      setError(
        error instanceof Error ? error.message : "Failed to delete product",
      );
    } finally {
      setDeletingId(null);
    }
  };

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-16">
        <div className="mx-auto max-w-7xl">
          <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-black" />

            <p className="mt-5 text-gray-600">Loading products...</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-7xl">
        {/* HEADER */}

        <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-gray-500">
              BharatMart Admin
            </p>

            <h1 className="mt-2 text-3xl font-bold text-gray-900 sm:text-4xl">
              Manage Products
            </h1>

            <p className="mt-2 text-gray-600">
              Add, edit and delete products from BharatMart.
            </p>
          </div>

          <Link
            href="/admin/products/add"
            className="inline-flex items-center justify-center rounded-xl bg-black px-6 py-3 font-semibold text-white transition hover:bg-gray-800"
          >
            + Add Product
          </Link>
        </div>

        {/* STATS */}

        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-gray-500">Total Products</p>

            <p className="mt-2 text-3xl font-bold text-gray-900">
              {products.length}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-gray-500">In Stock</p>

            <p className="mt-2 text-3xl font-bold text-green-600">
              {products.filter((product) => product.stock > 0).length}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-gray-500">Out of Stock</p>

            <p className="mt-2 text-3xl font-bold text-red-600">
              {products.filter((product) => product.stock === 0).length}
            </p>
          </div>
        </div>

        {/* SUCCESS MESSAGE */}

        {message && (
          <div className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4 font-medium text-green-700">
            ✓ {message}
          </div>
        )}

        {/* ERROR MESSAGE */}

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 font-medium text-red-700">
            {error}
          </div>
        )}

        {/* NO PRODUCTS */}

        {!error && products.length === 0 && (
          <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
            <div className="text-5xl">📦</div>

            <h2 className="mt-5 text-2xl font-bold text-gray-900">
              No Products Found
            </h2>

            <p className="mt-2 text-gray-600">
              Add your first product to BharatMart.
            </p>

            <Link
              href="/admin/products/add"
              className="mt-6 inline-block rounded-xl bg-black px-6 py-3 font-semibold text-white"
            >
              + Add Product
            </Link>
          </div>
        )}

        {/* PRODUCTS TABLE */}

        {products.length > 0 && (
          <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px] text-left">
                <thead className="border-b bg-gray-100">
                  <tr>
                    <th className="px-6 py-4 text-sm font-semibold text-gray-700">
                      Product
                    </th>

                    <th className="px-6 py-4 text-sm font-semibold text-gray-700">
                      Category
                    </th>

                    <th className="px-6 py-4 text-sm font-semibold text-gray-700">
                      Price
                    </th>

                    <th className="px-6 py-4 text-sm font-semibold text-gray-700">
                      Stock
                    </th>

                    <th className="px-6 py-4 text-sm font-semibold text-gray-700">
                      Rating
                    </th>

                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {products.map((product) => (
                    <tr
                      key={product._id}
                      className="transition hover:bg-gray-50"
                    >
                      {/* PRODUCT */}

                      <td className="px-6 py-5">
                        <div className="flex items-center gap-4">
                          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-gray-50">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={product.image}
                              alt={product.title}
                              className="h-full w-full object-contain p-1"
                            />
                          </div>

                          <div>
                            <p className="max-w-xs font-semibold text-gray-900">
                              {product.title}
                            </p>

                            <p className="mt-1 max-w-xs truncate text-sm text-gray-500">
                              {product.description}
                            </p>

                            <p className="mt-1 text-xs text-gray-400">
                              ID: {product._id}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* CATEGORY */}

                      <td className="px-6 py-5">
                        <span className="rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-700">
                          {product.category}
                        </span>
                      </td>

                      {/* PRICE */}

                      <td className="px-6 py-5 font-semibold text-gray-900">
                        ₹{Number(product.price).toLocaleString("en-IN")}
                      </td>

                      {/* STOCK */}

                      <td className="px-6 py-5">
                        {product.stock > 0 ? (
                          <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-700">
                            {product.stock} in stock
                          </span>
                        ) : (
                          <span className="rounded-full bg-red-100 px-3 py-1 text-sm font-semibold text-red-700">
                            Out of stock
                          </span>
                        )}
                      </td>

                      {/* RATING */}

                      <td className="px-6 py-5">
                        <span className="font-medium text-gray-900">
                          ⭐ {product.rating}
                        </span>
                      </td>

                      {/* ACTIONS */}

                      <td className="px-6 py-5">
                        <div className="flex justify-end gap-3">
                          <Link
                            href={`/admin/products/${product._id}/edit`}
                            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-100"
                          >
                            Edit
                          </Link>

                          <button
                            type="button"
                            disabled={deletingId === product._id}
                            onClick={() =>
                              handleDelete(product._id, product.title)
                            }
                            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {deletingId === product._id
                              ? "Deleting..."
                              : "Delete"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
