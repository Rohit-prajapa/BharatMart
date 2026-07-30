import connectDB from "@/lib/db";
import order from "@/models/order";
import product from "@/models/product";

import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

// ==========================================
// POST - CREATE NEW ORDER
// ==========================================

export async function POST(request) {
  try {
    await connectDB();

    // ======================================
    // CHECK LOGIN
    // ======================================

    const cookieStore = await cookies();

    const token = cookieStore.get("auth_token")?.value;

    if (!token) {
      return Response.json(
        {
          success: false,
          message: "Please login before placing an order",
        },
        { status: 401 },
      );
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing");
    }

    let decoded;

    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return Response.json(
        {
          success: false,
          message: "Your session has expired. Please login again.",
        },
        { status: 401 },
      );
    }

    const userId = decoded.userId || decoded.id;

    if (!userId) {
      return Response.json(
        {
          success: false,
          message: "Invalid authentication token",
        },
        { status: 401 },
      );
    }

    // ======================================
    // GET REQUEST DATA
    // ======================================

    const body = await request.json();

    const { customer, items, paymentMethod } = body;

    // ======================================
    // VALIDATE CUSTOMER
    // ======================================

    if (
      !customer?.fullName?.trim() ||
      !customer?.email?.trim() ||
      !customer?.phone?.trim() ||
      !customer?.address?.trim() ||
      !customer?.city?.trim() ||
      !customer?.state?.trim() ||
      !customer?.pincode?.trim()
    ) {
      return Response.json(
        {
          success: false,
          message: "Please provide all customer details",
        },
        { status: 400 },
      );
    }

    // ======================================
    // VALIDATE CART
    // ======================================

    if (!Array.isArray(items) || items.length === 0) {
      return Response.json(
        {
          success: false,
          message: "Your cart is empty",
        },
        { status: 400 },
      );
    }

    // ======================================
    // VERIFY PRODUCTS + STOCK
    // ======================================

    const verifiedItems = [];

    let totalAmount = 0;

    for (const item of items) {
      const quantity = Number(item.quantity);

      // Validate quantity
      if (!Number.isInteger(quantity) || quantity < 1) {
        return Response.json(
          {
            success: false,
            message: "Invalid product quantity",
          },
          { status: 400 },
        );
      }

      if (!item.productId) {
        return Response.json(
          {
            success: false,
            message: "Invalid product",
          },
          { status: 400 },
        );
      }

      // Get actual product from MongoDB
      const foundProduct = await product.findById(item.productId);

      if (!foundProduct) {
        return Response.json(
          {
            success: false,
            message: "A product in your cart no longer exists",
          },
          { status: 404 },
        );
      }

      // ====================================
      // CHECK STOCK
      // ====================================

      if (
        typeof foundProduct.stock === "number" &&
        foundProduct.stock < quantity
      ) {
        return Response.json(
          {
            success: false,
            message: `Only ${foundProduct.stock} item(s) available for ${foundProduct.title}`,
          },
          { status: 400 },
        );
      }

      // ====================================
      // CALCULATE PRICE FROM DATABASE
      // ====================================

      totalAmount += foundProduct.price * quantity;

      verifiedItems.push({
        productId: foundProduct._id,
        title: foundProduct.title,
        image: foundProduct.image || "",
        price: foundProduct.price,
        quantity,
      });
    }

    // ======================================
    // CREATE ORDER
    // ======================================

    const newOrder = await order.create({
      user: userId,

      customer: {
        fullName: customer.fullName.trim(),
        email: customer.email.trim(),
        phone: customer.phone.trim(),
        address: customer.address.trim(),
        city: customer.city.trim(),
        state: customer.state.trim(),
        pincode: customer.pincode.trim(),
      },

      items: verifiedItems,

      totalAmount,

      paymentMethod: paymentMethod === "online" ? "online" : "cod",

      paymentStatus: "pending",

      orderStatus: "placed",
    });

    // ======================================
    // REDUCE PRODUCT STOCK
    // ======================================

    for (const item of verifiedItems) {
      await product.findByIdAndUpdate(item.productId, {
        $inc: {
          stock: -item.quantity,
        },
      });
    }

    // ======================================
    // SUCCESS
    // ======================================

    return Response.json(
      {
        success: true,
        message: "Order placed successfully",

        order: newOrder,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Create Order Error:", error);

    return Response.json(
      {
        success: false,
        message: "Failed to place order",

        error: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
}

// ==========================================
// GET - GET ALL ORDERS (ADMIN ONLY)
// ==========================================
// This previously returned every order to anyone, with no
// authentication check — a data leak. Now restricted to
// logged-in users whose role is "admin".

export async function GET() {
  try {
    await connectDB();

    // ======================================
    // CHECK LOGIN
    // ======================================

    const cookieStore = await cookies();

    const token = cookieStore.get("auth_token")?.value;

    if (!token) {
      return Response.json(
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

    let decoded;

    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return Response.json(
        {
          success: false,
          message: "Invalid or expired session",
        },
        { status: 401 },
      );
    }

    // ======================================
    // CHECK ADMIN ROLE
    // ======================================

    if (decoded.role !== "admin") {
      return Response.json(
        {
          success: false,
          message: "You are not authorized to view this resource",
        },
        { status: 403 },
      );
    }

    // ======================================
    // FETCH ALL ORDERS
    // ======================================

    const orders = await order.find({}).sort({ createdAt: -1 });

    return Response.json(
      {
        success: true,
        count: orders.length,
        orders,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Fetch Orders Error:", error);

    return Response.json(
      {
        success: false,
        message: "Failed to fetch orders",

        error: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
}
