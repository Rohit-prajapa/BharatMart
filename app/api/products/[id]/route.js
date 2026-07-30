import { NextResponse } from "next/server";
import mongoose from "mongoose";

import connectDB from "@/lib/db";
import Product from "@/models/product";

// ==========================================
// GET SINGLE PRODUCT
// ==========================================

export async function GET(request, { params }) {
  try {
    const { id } = await params;

    // ========================================
    // VALIDATE PRODUCT ID
    // ========================================

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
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
    // CONNECT DATABASE
    // ========================================

    await connectDB();

    // ========================================
    // FIND PRODUCT
    // ========================================

    const product = await Product.findById(id).lean();

    // ========================================
    // PRODUCT NOT FOUND
    // ========================================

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

    // ========================================
    // SUCCESS
    // ========================================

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
    console.error("Get Single Product Error:", error);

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
