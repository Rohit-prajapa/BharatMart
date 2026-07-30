import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

import connectDB from "@/lib/db";
import User from "@/models/user";
import Product from "@/models/product";

// ==========================================
// HELPER - CHECK ADMIN
// ==========================================

async function getAdminUser() {
  const cookieStore = await cookies();

  const token = cookieStore.get("auth_token")?.value;

  if (!token) {
    return {
      error: "Please login first",
      status: 401,
    };
  }

  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing");
  }

  let decoded;

  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return {
      error: "Invalid or expired token",
      status: 401,
    };
  }

  const userId = decoded.userId || decoded.id;

  if (!userId) {
    return {
      error: "User ID not found in token",
      status: 401,
    };
  }

  await connectDB();

  const user = await User.findById(userId).select("name email role").lean();

  if (!user) {
    return {
      error: "User not found",
      status: 404,
    };
  }

  if (user.role !== "admin") {
    return {
      error: "Admin access required",
      status: 403,
    };
  }

  return {
    user,
  };
}

// ==========================================
// GET ALL PRODUCTS - ADMIN
// ==========================================

export async function GET() {
  try {
    const auth = await getAdminUser();

    if (auth.error) {
      return NextResponse.json(
        {
          success: false,
          message: auth.error,
        },
        {
          status: auth.status,
        },
      );
    }

    const products = await Product.find({})
      .sort({
        createdAt: -1,
      })
      .lean();

    return NextResponse.json(
      {
        success: true,

        count: products.length,

        products,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.error("Admin Get Products Error:", error);

    return NextResponse.json(
      {
        success: false,

        message: "Failed to fetch products",

        error: error instanceof Error ? error.message : String(error),
      },
      {
        status: 500,
      },
    );
  }
}

// ==========================================
// CREATE PRODUCT - ADMIN
// ==========================================

export async function POST(request) {
  try {
    const auth = await getAdminUser();

    if (auth.error) {
      return NextResponse.json(
        {
          success: false,
          message: auth.error,
        },
        {
          status: auth.status,
        },
      );
    }

    // ========================================
    // GET REQUEST BODY
    // ========================================

    const body = await request.json();

    const { title, description, price, category, image, stock, rating } = body;

    // ========================================
    // REQUIRED FIELDS
    // ========================================

    if (
      !title?.trim() ||
      !description?.trim() ||
      !category?.trim() ||
      !image?.trim()
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Title, description, category and image are required",
        },
        {
          status: 400,
        },
      );
    }

    // ========================================
    // PRICE
    // ========================================

    const productPrice = Number(price);

    if (!Number.isFinite(productPrice) || productPrice < 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid price",
        },
        {
          status: 400,
        },
      );
    }

    // ========================================
    // STOCK
    // ========================================

    const productStock =
      stock === undefined || stock === null || stock === ""
        ? 10
        : Number(stock);

    if (!Number.isInteger(productStock) || productStock < 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Stock must be a whole number greater than or equal to 0",
        },
        {
          status: 400,
        },
      );
    }

    // ========================================
    // RATING
    // ========================================

    const productRating =
      rating === undefined || rating === null || rating === ""
        ? 4
        : Number(rating);

    if (
      !Number.isFinite(productRating) ||
      productRating < 0 ||
      productRating > 5
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Rating must be between 0 and 5",
        },
        {
          status: 400,
        },
      );
    }

    // ========================================
    // CREATE PRODUCT
    // ========================================

    const newProduct = await Product.create({
      title: title.trim(),

      description: description.trim(),

      price: productPrice,

      category: category.trim(),

      image: image.trim(),

      stock: productStock,

      rating: productRating,
    });

    // ========================================
    // SUCCESS
    // ========================================

    return NextResponse.json(
      {
        success: true,

        message: "Product created successfully",

        product: newProduct,
      },
      {
        status: 201,
      },
    );
  } catch (error) {
    console.error("Admin Create Product Error:", error);

    return NextResponse.json(
      {
        success: false,

        message: "Failed to create product",

        error: error instanceof Error ? error.message : String(error),
      },
      {
        status: 500,
      },
    );
  }
}
