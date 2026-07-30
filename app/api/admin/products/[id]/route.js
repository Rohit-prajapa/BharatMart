import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import connectDB from "@/lib/db";
import User from "@/models/user";
import Product from "@/models/product";

// ==========================================
// CHECK ADMIN
// ==========================================

async function checkAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;

  if (!token) {
    return {
      success: false,
      message: "Please login first",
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
      success: false,
      message: "Invalid or expired token",
      status: 401,
    };
  }

  const userId = decoded.userId || decoded.id;

  if (!userId) {
    return {
      success: false,
      message: "User ID not found in token",
      status: 401,
    };
  }

  await connectDB();

  const user = await User.findById(userId).select("name email role").lean();

  if (!user) {
    return {
      success: false,
      message: "User not found",
      status: 404,
    };
  }

  if (user.role !== "admin") {
    return {
      success: false,
      message: "Admin access required",
      status: 403,
    };
  }

  return {
    success: true,
    user,
  };
}

// ==========================================
// GET ONE PRODUCT
// ==========================================

export async function GET(request, { params }) {
  try {
    const auth = await checkAdmin();

    if (!auth.success) {
      return NextResponse.json(
        {
          success: false,
          message: auth.message,
        },
        {
          status: auth.status,
        },
      );
    }

    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        {
          success: false,
          message: "Product ID is required",
        },
        {
          status: 400,
        },
      );
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid product ID",
        },
        {
          status: 400,
        },
      );
    }

    const product = await Product.findById(id).lean();

    if (!product) {
      return NextResponse.json(
        {
          success: false,
          message: "Product not found",
        },
        {
          status: 404,
        },
      );
    }

    return NextResponse.json(
      {
        success: true,
        product,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.error("Admin Get Product Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch product",
        error: error instanceof Error ? error.message : String(error),
      },
      {
        status: 500,
      },
    );
  }
}

// ==========================================
// UPDATE PRODUCT
// ==========================================

export async function PUT(request, { params }) {
  try {
    const auth = await checkAdmin();

    if (!auth.success) {
      return NextResponse.json(
        {
          success: false,
          message: auth.message,
        },
        {
          status: auth.status,
        },
      );
    }

    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        {
          success: false,
          message: "Product ID is required",
        },
        {
          status: 400,
        },
      );
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid product ID",
        },
        {
          status: 400,
        },
      );
    }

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

    const productStock = Number(stock);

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

    const productRating = Number(rating);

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
    // UPDATE
    // ========================================

    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      {
        $set: {
          title: title.trim(),
          description: description.trim(),
          price: productPrice,
          category: category.trim(),
          image: image.trim(),
          stock: productStock,
          rating: productRating,
        },
      },
      {
        new: true,
        runValidators: true,
      },
    ).lean();

    if (!updatedProduct) {
      return NextResponse.json(
        {
          success: false,
          message: "Product not found",
        },
        {
          status: 404,
        },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Product updated successfully",
      product: updatedProduct,
    });
  } catch (error) {
    console.error("Admin Update Product Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to update product",
        error: error instanceof Error ? error.message : String(error),
      },
      {
        status: 500,
      },
    );
  }
}

// ==========================================
// DELETE PRODUCT
// ==========================================

export async function DELETE(request, { params }) {
  try {
    // ========================================
    // CHECK ADMIN
    // ========================================

    const auth = await checkAdmin();

    if (!auth.success) {
      return NextResponse.json(
        {
          success: false,
          message: auth.message,
        },
        {
          status: auth.status,
        },
      );
    }

    // ========================================
    // GET PRODUCT ID
    // ========================================

    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        {
          success: false,
          message: "Product ID is required",
        },
        {
          status: 400,
        },
      );
    }

    // ========================================
    // VALIDATE ID
    // ========================================

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid product ID",
        },
        {
          status: 400,
        },
      );
    }

    // ========================================
    // DELETE PRODUCT
    // ========================================

    const deletedProduct = await Product.findByIdAndDelete(id).lean();

    if (!deletedProduct) {
      return NextResponse.json(
        {
          success: false,
          message: "Product not found",
        },
        {
          status: 404,
        },
      );
    }

    // ========================================
    // SUCCESS
    // ========================================

    return NextResponse.json(
      {
        success: true,
        message: "Product deleted successfully",
        product: deletedProduct,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.error("Admin Delete Product Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to delete product",
        error: error instanceof Error ? error.message : String(error),
      },
      {
        status: 500,
      },
    );
  }
}
