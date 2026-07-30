import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

import connectDB from "@/lib/db";
import User from "@/models/user";
import Order from "@/models/order";

// ==========================================
// GET ALL ORDERS - ADMIN ONLY
// ==========================================

export async function GET() {
  try {
    // ========================================
    // READ COOKIES
    // ========================================

    const cookieStore = await cookies();

    const token = cookieStore.get("auth_token")?.value;

    // ========================================
    // DEBUG: TOKEN NOT FOUND
    // ========================================

    if (!token) {
      return NextResponse.json(
        {
          success: false,
          message: "ADMIN ROUTE TEST - auth_token missing",
        },
        {
          status: 401,
        },
      );
    }

    // ========================================
    // CHECK JWT SECRET
    // ========================================

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing");
    }

    // ========================================
    // VERIFY TOKEN
    // ========================================

    let decoded;

    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid or expired token",
        },
        {
          status: 401,
        },
      );
    }

    // ========================================
    // GET USER ID
    // ========================================

    const userId = decoded.userId || decoded.id;

    if (!userId) {
      return NextResponse.json(
        {
          success: false,
          message: "User ID not found in token",
        },
        {
          status: 401,
        },
      );
    }

    // ========================================
    // CONNECT DATABASE
    // ========================================

    await connectDB();

    // ========================================
    // FIND USER
    // ========================================

    const user = await User.findById(userId).select("name email role").lean();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "User not found",
        },
        {
          status: 404,
        },
      );
    }

    // ========================================
    // ADMIN CHECK
    // ========================================

    if (user.role !== "admin") {
      return NextResponse.json(
        {
          success: false,
          message: "Admin access required",
        },
        {
          status: 403,
        },
      );
    }

    // ========================================
    // GET ALL ORDERS
    // ========================================

    const orders = await Order.find({})
      .sort({
        createdAt: -1,
      })
      .lean();

    // ========================================
    // SUCCESS
    // ========================================

    return NextResponse.json(
      {
        success: true,

        admin: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
        },

        count: orders.length,

        orders,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.error("Admin Orders API Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch admin orders",

        error: error instanceof Error ? error.message : String(error),
      },
      {
        status: 500,
      },
    );
  }
}
