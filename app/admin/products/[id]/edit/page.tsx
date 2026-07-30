"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

interface ProductForm {
  title: string;
  description: string;
  price: string;
  category: string;
  image: string;
  stock: string;
  rating: string;
}

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();

  const productId = params.id as string;

  const [form, setForm] = useState<ProductForm>({
    title: "",
    description: "",
    price: "",
    category: "",
    image: "",
    stock: "",
    rating: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // ==========================================
  // FETCH PRODUCT
  // ==========================================

  useEffect(() => {
    let cancelled = false;

    async function loadProduct() {
      try {
        const response = await fetch(
          `/api/admin/products/${productId}`,
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Failed to load product"
          );
        }

        if (!cancelled) {
          setForm({
            title: data.product.title || "",
            description: data.product.description || "",
            price: String(data.product.price ?? ""),
            category: data.product.category || "",
            image: data.product.image || "",
            stock: String(data.product.stock ?? 0),
            rating: String(data.product.rating ?? 4),
          });

          setError("");
        }
      } catch (error) {
        console.error("Load Product Error:", error);

        if (!cancelled) {
          setError(
            error instanceof Error
              ? error.message
              : "Failed to load product"
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    if (productId) {
      loadProduct();
    }

    return () => {
      cancelled = true;
    };
  }, [productId]);

  // ==========================================
  // HANDLE INPUT
  // ==========================================

  const handleChange = (
    event:
      | React.ChangeEvent<HTMLInputElement>
      | React.ChangeEvent<HTMLTextAreaElement>
      | React.ChangeEvent<HTMLSelectElement>
  ) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ==========================================
  // UPDATE PRODUCT
  // ==========================================

  const handleSubmit = async (
    event:FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const response = await fetch(
        `/api/admin/products/${productId}`,
        {
          method: "PUT",

          headers: {
            "Content-Type": "application/json",
          },

          credentials: "include",

          body: JSON.stringify({
            title: form.title,
            description: form.description,
            price: Number(form.price),
            category: form.category,
            image: form.image,
            stock: Number(form.stock),
            rating: Number(form.rating),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to update product"
        );
      }

      setMessage("Product updated successfully!");

      setForm({
        title: data.product.title || "",
        description: data.product.description || "",
        price: String(data.product.price ?? ""),
        category: data.product.category || "",
        image: data.product.image || "",
        stock: String(data.product.stock ?? 0),
        rating: String(data.product.rating ?? 4),
      });

      window.setTimeout(() => {
        router.push("/admin/products");
        router.refresh();
      }, 1200);
    } catch (error) {
      console.error("Update Product Error:", error);

      setError(
        error instanceof Error
          ? error.message
          : "Failed to update product"
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-16">
        <div className="mx-auto max-w-3xl rounded-2xl bg-white p-10 text-center shadow-sm">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-black" />

          <p className="mt-5 text-gray-600">
            Loading product...
          </p>
        </div>
      </main>
    );
  }

  // ==========================================
  // LOAD ERROR
  // ==========================================

  if (error && !form.title) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-16">
        <div className="mx-auto max-w-xl rounded-2xl bg-white p-10 text-center shadow-sm">
          <div className="text-5xl">⚠️</div>

          <h1 className="mt-5 text-2xl font-bold text-gray-900">
            Unable to Load Product
          </h1>

          <p className="mt-3 text-gray-600">
            {error}
          </p>

          <Link
            href="/admin/products"
            className="mt-7 inline-block rounded-xl bg-black px-6 py-3 font-semibold text-white"
          >
            Back to Products
          </Link>
        </div>
      </main>
    );
  }

  // ==========================================
  // EDIT FORM
  // ==========================================

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-3xl">

        {/* HEADER */}

        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-gray-500">
            BharatMart Admin
          </p>

          <h1 className="mt-2 text-3xl font-bold text-gray-900 sm:text-4xl">
            Edit Product
          </h1>

          <p className="mt-2 text-gray-600">
            Update product information, pricing and stock.
          </p>

          <p className="mt-2 break-all text-xs text-gray-400">
            Product ID: {productId}
          </p>
        </div>

        {/* SUCCESS */}

        {message && (
          <div className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4 font-medium text-green-700">
            ✓ {message}
          </div>
        )}

        {/* ERROR */}

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 font-medium text-red-700">
            {error}
          </div>
        )}

        {/* FORM */}

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="space-y-6">

            {/* TITLE */}

            <div>
              <label
                htmlFor="title"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Product Title *
              </label>

              <input
                id="title"
                name="title"
                type="text"
                required
                value={form.title}
                onChange={handleChange}
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-black"
              />
            </div>

            {/* DESCRIPTION */}

            <div>
              <label
                htmlFor="description"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Description *
              </label>

              <textarea
                id="description"
                name="description"
                required
                rows={5}
                value={form.description}
                onChange={handleChange}
                className="w-full resize-none rounded-xl border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-black"
              />
            </div>

            {/* PRICE + CATEGORY */}

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="price"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Price (₹) *
                </label>

                <input
                  id="price"
                  name="price"
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-black"
                />
              </div>

              <div>
                <label
                  htmlFor="category"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Category *
                </label>

                <select
                  id="category"
                  name="category"
                  required
                  value={form.category}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 outline-none focus:border-black"
                >
                  <option value="">
                    Select Category
                  </option>

                  <option value="Electronics">
                    Electronics
                  </option>

                  <option value="Fashion">
                    Fashion
                  </option>

                  <option value="Home">
                    Home
                  </option>

                  <option value="Books">
                    Books
                  </option>

                  <option value="Sports">
                    Sports
                  </option>

                  <option value="Beauty">
                    Beauty
                  </option>

                  <option value="Grocery">
                    Grocery
                  </option>

                  <option value="Other">
                    Other
                  </option>
                </select>
              </div>
            </div>

            {/* IMAGE URL */}

            <div>
              <label
                htmlFor="image"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Product Image URL *
              </label>

              <input
                id="image"
                name="image"
                type="url"
                required
                value={form.image}
                onChange={handleChange}
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-black"
              />
            </div>

            {/* IMAGE PREVIEW */}

            {form.image && (
              <div>
                <p className="mb-2 text-sm font-semibold text-gray-700">
                  Image Preview
                </p>

                <div className="flex min-h-52 items-center justify-center rounded-xl border border-gray-200 bg-gray-50 p-5">
                  <img
                    src={form.image}
                    alt={form.title || "Product"}
                    className="max-h-56 max-w-full object-contain"
                  />
                </div>
              </div>
            )}

            {/* STOCK + RATING */}

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="stock"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Stock *
                </label>

                <input
                  id="stock"
                  name="stock"
                  type="number"
                  required
                  min="0"
                  step="1"
                  value={form.stock}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-black"
                />
              </div>

              <div>
                <label
                  htmlFor="rating"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Rating
                </label>

                <input
                  id="rating"
                  name="rating"
                  type="number"
                  min="0"
                  max="5"
                  step="0.1"
                  value={form.rating}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-black"
                />
              </div>
            </div>

            {/* BUTTONS */}

            <div className="flex flex-col gap-3 border-t pt-6 sm:flex-row">
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-black px-7 py-3 font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving
                  ? "Saving Changes..."
                  : "Save Changes"}
              </button>

              <Link
                href="/admin/products"
                className="rounded-xl border border-gray-300 px-7 py-3 text-center font-semibold text-gray-900 transition hover:bg-gray-50"
              >
                Cancel
              </Link>
            </div>
          </div>
        </form>
      </div>
    </main>
  );
}