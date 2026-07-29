import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

import connectDB from "@/lib/db";
import order from "@/models/order";

const allowedStatuses = [
  "placed",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
];

export async function PATCH(request, { params }) {
  try {
    await connectDB();

    // Check login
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

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing");
    }

    // Verify token
    let decoded;

    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid or expired token",
        },
        { status: 401 },
      );
    }

    // Admin only
    if (decoded.role !== "admin") {
      return NextResponse.json(
        {
          success: false,
          message: "Admin access required",
        },
        { status: 403 },
      );
    }

    // Get order ID
    const { id } = await params;

    // Get new status
    const body = await request.json();
    const { orderStatus } = body;

    if (!allowedStatuses.includes(orderStatus)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid order status",
        },
        { status: 400 },
      );
    }

    // Update order
    const updatedOrder = await order.findByIdAndUpdate(
      id,
      {
        orderStatus,
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updatedOrder) {
      return NextResponse.json(
        {
          success: false,
          message: "Order not found",
        },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Order status updated successfully",
        order: updatedOrder,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Update Order Status Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to update order status",
        error: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
}
