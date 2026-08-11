import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

import connectDB from "@/lib/db";
import User from "@/models/user";

export async function GET() {
  try {
    // Get auth token
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    if (!token) {
      return NextResponse.json(
        {
          success: false,
          authenticated: false,
          message: "Not logged in",
        },
        { status: 401 },
      );
    }

    // Check JWT secret
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing");
    }

    // Verify JWT
    let decoded;

    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);

      if (typeof decoded === "string") {
        return NextResponse.json(
          {
            success: false,
            authenticated: false,
            message: "Invalid token",
          },
          { status: 401 },
        );
      }
    } catch (error) {
      console.error("JWT verification failed:", error);

      return NextResponse.json(
        {
          success: false,
          authenticated: false,
          message: "Invalid or expired token",
        },
        { status: 401 },
      );
    }

    // Get user ID
    const userId = decoded.userId || decoded.id;

    if (!userId) {
      return NextResponse.json(
        {
          success: false,
          authenticated: false,
          message: "User ID not found in token",
        },
        { status: 401 },
      );
    }

    // Connect MongoDB
    await connectDB();

    // Find user
    const user = await User.findById(userId).select("name email role").lean();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          authenticated: false,
          message: "User not found",
        },
        { status: 404 },
      );
    }

    // Success
    return NextResponse.json(
      {
        success: true,
        authenticated: true,

        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role || "user",
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Get User Error:", error);

    return NextResponse.json(
      {
        success: false,
        authenticated: false,
        message: "Failed to get user",
        error: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
}
