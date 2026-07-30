import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import connectDB from "@/lib/db";
import Order from "@/models/order";

export async function GET(request, { params }) {
  try {
    // =====================================
    // CONNECT DATABASE
    // =====================================

    await connectDB();

    // =====================================
    // CHECK LOGIN
    // =====================================

    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    if (!token) {
      return NextResponse.json(
        {
          success: false,
          message: "Please login first",
        },
        { status: 401 },
      );
    }

    // =====================================
    // CHECK JWT SECRET
    // =====================================

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing");
    }

    // =====================================
    // VERIFY TOKEN
    // =====================================

    let decoded;

    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid or expired session",
        },
        { status: 401 },
      );
    }

    const userId = decoded.userId || decoded.id;

    if (!userId) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid authentication token",
        },
        { status: 401 },
      );
    }

    // =====================================
    // GET ORDER ID
    // =====================================

    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        {
          success: false,
          message: "Order ID is required",
        },
        { status: 400 },
      );
    }

    // =====================================
    // VALIDATE MONGODB ID
    // =====================================

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid order ID",
        },
        { status: 400 },
      );
    }

    // =====================================
    // FIND ORDER
    // =====================================

    // Important:
    // user is included in the query so one customer
    // cannot fetch another customer's order.

    const foundOrder = await Order.findOne({
      _id: id,
      user: userId,
    }).lean();

    if (!foundOrder) {
      return NextResponse.json(
        {
          success: false,
          message: "Order not found",
        },
        { status: 404 },
      );
    }

    // =====================================
    // SUCCESS
    // =====================================

    return NextResponse.json(
      {
        success: true,
        order: foundOrder,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Get Order Details Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch order details",

        error: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
}
