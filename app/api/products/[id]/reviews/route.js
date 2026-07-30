import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import connectDB from "@/lib/db";
import User from "@/models/user";
import Product from "@/models/product";
import Review from "@/models/review";

// ==========================================
// GET ALL REVIEWS FOR ONE PRODUCT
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
    // CHECK PRODUCT EXISTS
    // ========================================

    const product = await Product.findById(id)
      .select("_id title rating")
      .lean();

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
    // FETCH REVIEWS
    // ========================================

    const reviews = await Review.find({
      product: id,
    })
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

        product: {
          id: product._id.toString(),
          title: product.title,
          rating: product.rating,
        },

        count: reviews.length,

        reviews,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.error("Get Reviews Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch reviews",
        error: error instanceof Error ? error.message : String(error),
      },
      {
        status: 500,
      },
    );
  }
}

// ==========================================
// POST NEW REVIEW
// LOGGED-IN USER ONLY
// ==========================================

export async function POST(request, { params }) {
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
    // GET AUTH TOKEN
    // ========================================

    const cookieStore = await cookies();

    const token = cookieStore.get("auth_token")?.value;

    if (!token) {
      return NextResponse.json(
        {
          success: false,
          message: "Please login to review this product",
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
    // VERIFY JWT
    // ========================================

    let decoded;

    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid or expired login session",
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

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid user ID",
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

    const user = await User.findById(userId).select("name email").lean();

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
    // FIND PRODUCT
    // ========================================

    const product = await Product.findById(id);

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
    // READ REQUEST BODY
    // ========================================

    let body;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid request data",
        },
        {
          status: 400,
        },
      );
    }

    const rating = Number(body.rating);

    const comment = typeof body.comment === "string" ? body.comment.trim() : "";

    // ========================================
    // VALIDATE RATING
    // ========================================

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        {
          success: false,
          message: "Rating must be between 1 and 5",
        },
        {
          status: 400,
        },
      );
    }

    // ========================================
    // VALIDATE COMMENT
    // ========================================

    if (comment.length < 2) {
      return NextResponse.json(
        {
          success: false,
          message: "Please write a review",
        },
        {
          status: 400,
        },
      );
    }

    if (comment.length > 1000) {
      return NextResponse.json(
        {
          success: false,
          message: "Review cannot exceed 1000 characters",
        },
        {
          status: 400,
        },
      );
    }

    // ========================================
    // CHECK EXISTING REVIEW
    // ========================================

    const existingReview = await Review.findOne({
      product: id,
      user: userId,
    }).lean();

    if (existingReview) {
      return NextResponse.json(
        {
          success: false,
          message: "You have already reviewed this product",
        },
        {
          status: 409,
        },
      );
    }

    // ========================================
    // CREATE REVIEW
    // ========================================

    const review = await Review.create({
      product: id,
      user: userId,
      userName: user.name,
      rating,
      comment,
    });

    // ========================================
    // CALCULATE NEW AVERAGE RATING
    // ========================================

    const ratingData = await Review.aggregate([
      {
        $match: {
          product: new mongoose.Types.ObjectId(id),
        },
      },

      {
        $group: {
          _id: "$product",

          averageRating: {
            $avg: "$rating",
          },

          totalReviews: {
            $sum: 1,
          },
        },
      },
    ]);

    let averageRating = rating;
    let totalReviews = 1;

    if (ratingData.length > 0) {
      averageRating = Number(ratingData[0].averageRating.toFixed(1));

      totalReviews = ratingData[0].totalReviews;
    }

    // ========================================
    // UPDATE PRODUCT RATING
    // ========================================

    product.rating = averageRating;

    await product.save();

    // ========================================
    // SUCCESS RESPONSE
    // ========================================

    return NextResponse.json(
      {
        success: true,

        message: "Review added successfully",

        review,

        rating: averageRating,

        totalReviews,
      },
      {
        status: 201,
      },
    );
  } catch (error) {
    console.error("Create Review Error:", error);

    // ========================================
    // DUPLICATE REVIEW ERROR
    // ========================================

    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === 11000
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "You have already reviewed this product",
        },
        {
          status: 409,
        },
      );
    }

    // ========================================
    // SERVER ERROR
    // ========================================

    return NextResponse.json(
      {
        success: false,
        message: "Failed to add review",

        error: error instanceof Error ? error.message : String(error),
      },
      {
        status: 500,
      },
    );
  }
}
