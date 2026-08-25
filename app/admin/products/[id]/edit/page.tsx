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

  const [imageError, setImageError] = useState(false);

  // ============================================================
  // LOAD PRODUCT
  // ============================================================

  useEffect(() => {
    let cancelled = false;

    async function loadProduct() {
      if (!productId) {
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `/api/admin/products/${productId}`,
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
          },
        );

        const contentType =
          response.headers.get("content-type");

        if (
          !contentType?.includes("application/json")
        ) {
          throw new Error(
            "Invalid server response.",
          );
        }

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message ||
              "Failed to load product.",
          );
        }

        if (cancelled) {
          return;
        }

        setForm({
          title: data.product?.title || "",
          description:
            data.product?.description || "",
          price: String(
            data.product?.price ?? "",
          ),
          category:
            data.product?.category || "",
          image: data.product?.image || "",
          stock: String(
            data.product?.stock ?? 0,
          ),
          rating: String(
            data.product?.rating ?? 4,
          ),
        });

        setImageError(false);
      } catch (error) {
        console.error(
          "Load Product Error:",
          error,
        );

        if (!cancelled) {
          setError(
            error instanceof Error
              ? error.message
              : "Failed to load product.",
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
  }, [productId]);

  // ============================================================
  // HANDLE INPUT
  // ============================================================

  const handleChange = (
    event:
      | React.ChangeEvent<HTMLInputElement>
      | React.ChangeEvent<HTMLTextAreaElement>
      | React.ChangeEvent<HTMLSelectElement>,
  ) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (name === "image") {
      setImageError(false);
    }

    setError("");
    setMessage("");
  };

  // ============================================================
  // UPDATE PRODUCT
  // ============================================================

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    setError("");
    setMessage("");

    const title = form.title.trim();
    const description =
      form.description.trim();
    const category =
      form.category.trim();
    const image = form.image.trim();

    const price = Number(form.price);
    const stock = Number(form.stock);
    const rating = Number(form.rating);

    // ==========================================================
    // VALIDATION
    // ==========================================================

    if (!title) {
      setError(
        "Please enter a product title.",
      );
      return;
    }

    if (!description) {
      setError(
        "Please enter a product description.",
      );
      return;
    }

    if (!category) {
      setError(
        "Please select a category.",
      );
      return;
    }

    if (!image) {
      setError(
        "Please enter a product image URL.",
      );
      return;
    }

    if (!Number.isFinite(price) || price <= 0) {
      setError(
        "Price must be greater than 0.",
      );
      return;
    }

    if (
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      setError(
        "Stock must be a whole number and cannot be negative.",
      );
      return;
    }

    if (
      !Number.isFinite(rating) ||
      rating < 0 ||
      rating > 5
    ) {
      setError(
        "Rating must be between 0 and 5.",
      );
      return;
    }

    try {
      setSaving(true);

      const response = await fetch(
        `/api/admin/products/${productId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            title,
            description,
            price,
            category,
            image,
            stock,
            rating,
          }),
        },
      );

      const contentType =
        response.headers.get("content-type");

      if (
        !contentType?.includes("application/json")
      ) {
        throw new Error(
          "Invalid server response.",
        );
      }

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
            "Failed to update product.",
        );
      }

      setMessage(
        "Product updated successfully!",
      );

      if (data.product) {
        setForm({
          title: data.product.title || "",
          description:
            data.product.description || "",
          price: String(
            data.product.price ?? "",
          ),
          category:
            data.product.category || "",
          image: data.product.image || "",
          stock: String(
            data.product.stock ?? 0,
          ),
          rating: String(
            data.product.rating ?? 4,
          ),
        });
      }

      window.setTimeout(() => {
        router.push("/admin/products");
        router.refresh();
      }, 1200);
    } catch (error) {
      console.error(
        "Update Product Error:",
        error,
      );

      setError(
        error instanceof Error
          ? error.message
          : "Failed to update product.",
      );
    } finally {
      setSaving(false);
    }
  };

  // ============================================================
  // LOADING
  // ============================================================

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f3f4f6] px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-5xl">

          <div className="rounded-3xl bg-white p-12 text-center shadow-sm ring-1 ring-gray-200">

            <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-gray-200 border-t-orange-500" />

            <h2 className="mt-5 text-lg font-black text-gray-900">
              Loading Product...
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Preparing the editor
            </p>

          </div>

        </div>
      </main>
    );
  }

  // ============================================================
  // LOAD ERROR
  // ============================================================

  if (error && !form.title) {
    return (
      <main className="min-h-screen bg-[#f3f4f6] px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-xl">

          <div className="rounded-3xl border border-gray-200 bg-white p-10 text-center shadow-sm">

            <div className="text-5xl">
              ⚠️
            </div>

            <h1 className="mt-5 text-2xl font-black text-gray-950">
              Unable to Load Product
            </h1>

            <p className="mt-3 text-sm leading-6 text-gray-600">
              {error}
            </p>

            <Link
              href="/admin/products"
              className="mt-7 inline-flex rounded-xl bg-orange-500 px-6 py-3 text-sm font-black text-white transition hover:bg-orange-600"
            >
              ← Back to Products
            </Link>

          </div>

        </div>
      </main>
    );
  }

  // ============================================================
  // EDIT PAGE
  // ============================================================

  return (
    <main className="min-h-screen bg-[#f3f4f6] px-4 py-6 sm:px-6 lg:px-8 lg:py-10">

      <div className="mx-auto max-w-5xl">

        {/* ======================================================
            HEADER
        ======================================================= */}

        <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#131921] via-gray-900 to-orange-950 text-white shadow-xl">

          <div className="relative p-6 sm:p-8 lg:p-10">

            <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-orange-500/10" />

            <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">

              <div>

                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-orange-400/20 bg-orange-500/10 px-4 py-2 text-xs font-black uppercase tracking-widest text-orange-300">
                  ✏️ NexCart Admin
                </div>

                <h1 className="text-3xl font-black sm:text-4xl">
                  Edit Product
                </h1>

                <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-300 sm:text-base">
                  Update product information,
                  pricing, inventory and rating.
                </p>

              </div>

              <Link
                href="/admin/products"
                className="inline-flex items-center justify-center rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-black text-white transition hover:bg-white hover:text-gray-950"
              >
                ← Products
              </Link>

            </div>

          </div>

        </section>

        {/* ======================================================
            PRODUCT ID
        ======================================================= */}

        <div className="mt-4 rounded-xl border border-gray-200 bg-white px-4 py-3">

          <p className="break-all text-[11px] font-medium text-gray-400">
            Product ID:{" "}
            <span className="font-bold text-gray-600">
              {productId}
            </span>
          </p>

        </div>

        {/* ======================================================
            SUCCESS
        ======================================================= */}

        {message && (
          <div className="mt-6 rounded-2xl border border-green-200 bg-green-50 p-4 text-sm font-bold text-green-700">
            ✓ {message}
          </div>
        )}

        {/* ======================================================
            ERROR
        ======================================================= */}

        {error && (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-700">
            <div className="flex items-start gap-3">
              <span className="text-lg">
                ⚠️
              </span>

              <div>
                <p className="font-black">
                  Unable to update product
                </p>

                <p className="mt-1">
                  {error}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================
            FORM
        ======================================================= */}

        <form
          onSubmit={handleSubmit}
          className="mt-7"
        >

          <div className="grid gap-6 lg:grid-cols-[1fr_340px]">

            {/* ==================================================
                PRODUCT INFORMATION
            ================================================== */}

            <section className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">

              <div className="border-b border-gray-100 pb-5">

                <h2 className="text-xl font-black text-gray-950">
                  Product Information
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Update the information customers
                  see on your store.
                </p>

              </div>

              <div className="mt-7 space-y-6">

                {/* TITLE */}

                <div>

                  <label
                    htmlFor="title"
                    className="mb-2 block text-sm font-black text-gray-800"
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
                    placeholder="Product title"
                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-950 outline-none transition placeholder:text-gray-400 focus:border-orange-500 focus:ring-4 focus:ring-orange-100"
                  />

                </div>

                {/* DESCRIPTION */}

                <div>

                  <label
                    htmlFor="description"
                    className="mb-2 block text-sm font-black text-gray-800"
                  >
                    Description *
                  </label>

                  <textarea
                    id="description"
                    name="description"
                    required
                    rows={6}
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Describe the product..."
                    className="w-full resize-none rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm font-medium leading-6 text-gray-950 outline-none transition placeholder:text-gray-400 focus:border-orange-500 focus:ring-4 focus:ring-orange-100"
                  />

                </div>

                {/* PRICE + CATEGORY */}

                <div className="grid gap-5 sm:grid-cols-2">

                  <div>

                    <label
                      htmlFor="price"
                      className="mb-2 block text-sm font-black text-gray-800"
                    >
                      Price (₹) *
                    </label>

                    <div className="relative">

                      <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-gray-500">
                        ₹
                      </span>

                      <input
                        id="price"
                        name="price"
                        type="number"
                        required
                        min="0.01"
                        step="0.01"
                        value={form.price}
                        onChange={handleChange}
                        className="w-full rounded-xl border border-gray-300 bg-white py-3 pl-9 pr-4 text-sm font-medium text-gray-950 outline-none transition focus:border-orange-500 focus:ring-4 focus:ring-orange-100"
                      />

                    </div>

                  </div>

                  <div>

                    <label
                      htmlFor="category"
                      className="mb-2 block text-sm font-black text-gray-800"
                    >
                      Category *
                    </label>

                    <select
                      id="category"
                      name="category"
                      required
                      value={form.category}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-950 outline-none transition focus:border-orange-500 focus:ring-4 focus:ring-orange-100"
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
                    className="mb-2 block text-sm font-black text-gray-800"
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
                    placeholder="https://example.com/product.jpg"
                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-950 outline-none transition placeholder:text-gray-400 focus:border-orange-500 focus:ring-4 focus:ring-orange-100"
                  />

                </div>

                {/* IMAGE PREVIEW */}

                <div>

                  <div className="mb-2 flex items-center justify-between">

                    <p className="text-sm font-black text-gray-800">
                      Image Preview
                    </p>

                    {form.image &&
                      !imageError && (
                        <span className="rounded-full bg-green-50 px-3 py-1 text-[10px] font-black text-green-700">
                          Preview
                        </span>
                      )}

                  </div>

                  <div className="flex min-h-64 items-center justify-center overflow-hidden rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-5">

                    {form.image &&
                    !imageError ? (
                      <img
                        src={form.image}
                        alt={
                          form.title ||
                          "Product"
                        }
                        className="max-h-60 max-w-full object-contain"
                        onError={() =>
                          setImageError(
                            true,
                          )
                        }
                      />
                    ) : (
                      <div className="text-center">

                        <div className="text-5xl">
                          🖼️
                        </div>

                        <p className="mt-3 text-sm font-bold text-gray-500">
                          {imageError
                            ? "Unable to load image"
                            : "Image preview will appear here"}
                        </p>

                        {imageError && (
                          <p className="mt-1 text-xs text-red-500">
                            Check the image URL.
                          </p>
                        )}

                      </div>
                    )}

                  </div>

                </div>

              </div>

            </section>

            {/* ==================================================
                SIDE PANEL
            ================================================== */}

            <aside className="space-y-6">

              {/* INVENTORY */}

              <section className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">

                <div className="border-b border-gray-100 pb-5">

                  <h2 className="text-lg font-black text-gray-950">
                    Inventory
                  </h2>

                  <p className="mt-1 text-xs text-gray-500">
                    Update stock and product rating.
                  </p>

                </div>

                <div className="mt-6 space-y-5">

                  {/* STOCK */}

                  <div>

                    <label
                      htmlFor="stock"
                      className="mb-2 block text-sm font-black text-gray-800"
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
                      className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-950 outline-none transition focus:border-orange-500 focus:ring-4 focus:ring-orange-100"
                    />

                    <p className="mt-2 text-xs text-gray-500">
                      Available units.
                    </p>

                  </div>

                  {/* RATING */}

                  <div>

                    <label
                      htmlFor="rating"
                      className="mb-2 block text-sm font-black text-gray-800"
                    >
                      Rating
                    </label>

                    <div className="relative">

                      <input
                        id="rating"
                        name="rating"
                        type="number"
                        min="0"
                        max="5"
                        step="0.1"
                        value={form.rating}
                        onChange={handleChange}
                        className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 pr-16 text-sm font-medium text-gray-950 outline-none transition focus:border-orange-500 focus:ring-4 focus:ring-orange-100"
                      />

                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-black text-gray-500">
                        / 5
                      </span>

                    </div>

                  </div>

                </div>

              </section>

              {/* SUMMARY */}

              <section className="rounded-3xl bg-gradient-to-br from-orange-50 to-yellow-50 p-6 ring-1 ring-orange-100">

                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500 text-2xl text-white">
                  ✏️
                </div>

                <h3 className="mt-5 text-lg font-black text-gray-950">
                  Product Summary
                </h3>

                <div className="mt-5 space-y-3 text-sm">

                  <div className="flex justify-between gap-4">

                    <span className="text-gray-500">
                      Price
                    </span>

                    <span className="font-black text-gray-950">
                      {form.price
                        ? `₹${Number(
                            form.price,
                          ).toLocaleString(
                            "en-IN",
                          )}`
                        : "—"}
                    </span>

                  </div>

                  <div className="flex justify-between gap-4">

                    <span className="text-gray-500">
                      Stock
                    </span>

                    <span className="font-black text-gray-950">
                      {form.stock || "—"}
                    </span>

                  </div>

                  <div className="flex justify-between gap-4">

                    <span className="text-gray-500">
                      Rating
                    </span>

                    <span className="font-black text-gray-950">
                      ⭐{" "}
                      {form.rating || "0"}
                    </span>

                  </div>

                  <div className="flex justify-between gap-4">

                    <span className="text-gray-500">
                      Category
                    </span>

                    <span className="max-w-[150px] truncate font-black text-gray-950">
                      {form.category ||
                        "Not selected"}
                    </span>

                  </div>

                </div>

              </section>

            </aside>

          </div>

          {/* ====================================================
              ACTIONS
          ===================================================== */}

          <section className="mt-6 rounded-3xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

              <div>

                <h2 className="text-lg font-black text-gray-950">
                  Save your changes
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Review the information before
                  updating this product.
                </p>

              </div>

              <div className="flex flex-col gap-3 sm:flex-row">

                <Link
                  href="/admin/products"
                  className="rounded-xl border border-gray-300 bg-white px-7 py-3.5 text-center text-sm font-black text-gray-900 transition hover:bg-gray-50"
                >
                  Cancel
                </Link>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-orange-500 px-7 py-3.5 text-sm font-black text-white shadow-sm transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving
                    ? "Saving Changes..."
                    : "✓ Save Changes"}
                </button>

              </div>

            </div>

          </section>

        </form>

        {/* ======================================================
            FOOTER
        ======================================================= */}

        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pb-5 text-[11px] font-medium text-gray-400">

          <span>
            🔒 Secure Admin Panel
          </span>

          <span>
            ✓ NexCart Inventory
          </span>

          <span>
            ✏️ Product Editor
          </span>

        </div>

      </div>
    </main>
  );
}