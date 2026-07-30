import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import connectDB from "@/lib/db";
import Product from "@/models/product";
import Review from "@/models/review";

// ==========================================
// GET LOGGED-IN USER ID
// ==========================================

async function getLoggedInUserId() {
  const cookieStore = await cookies();

  const token = cookieStore.get("auth_token")?.value;

  if (!token) {
    return null;
  }

  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing");
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    return decoded.userId || decoded.id || null;
  } catch {
    return null;
  }
}

// ==========================================
// RECALCULATE PRODUCT RATING
// ==========================================

async function updateProductRating(productId) {
  const ratingData = await Review.aggregate([
    {
      $match: {
        product: new mongoose.Types.ObjectId(productId),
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

  let averageRating = 0;
  let totalReviews = 0;

  if (ratingData.length > 0) {
    averageRating = Number(ratingData[0].averageRating.toFixed(1));

    totalReviews = ratingData[0].totalReviews;
  }

  await Product.findByIdAndUpdate(productId, {
    $set: {
      rating: averageRating,
    },
  });

  return {
    averageRating,
    totalReviews,
  };
}

// ==========================================
// UPDATE OWN REVIEW
// ==========================================

export async function PATCH(request, { params }) {
  try {
    const { id, reviewId } = await params;

    if (
      !mongoose.Types.ObjectId.isValid(id) ||
      !mongoose.Types.ObjectId.isValid(reviewId)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid ID",
        },
        {
          status: 400,
        },
      );
    }

    const userId = await getLoggedInUserId();

    if (!userId) {
      return NextResponse.json(
        {
          success: false,
          message: "Please login first",
        },
        {
          status: 401,
        },
      );
    }

    await connectDB();

    const review = await Review.findOne({
      _id: reviewId,
      product: id,
    });

    if (!review) {
      return NextResponse.json(
        {
          success: false,
          message: "Review not found",
        },
        {
          status: 404,
        },
      );
    }

    // Only review owner can edit
    if (review.user.toString() !== userId.toString()) {
      return NextResponse.json(
        {
          success: false,
          message: "You can only edit your own review",
        },
        {
          status: 403,
        },
      );
    }

    const body = await request.json();

    const rating = Number(body.rating);

    const comment = typeof body.comment === "string" ? body.comment.trim() : "";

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

    if (comment.length < 2 || comment.length > 1000) {
      return NextResponse.json(
        {
          success: false,
          message: "Review must contain 2-1000 characters",
        },
        {
          status: 400,
        },
      );
    }

    review.rating = rating;
    review.comment = comment;

    await review.save();

    const { averageRating, totalReviews } = await updateProductRating(id);

    return NextResponse.json(
      {
        success: true,
        message: "Review updated successfully",
        review,
        rating: averageRating,
        totalReviews,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.error("Update Review Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to update review",
        error: error instanceof Error ? error.message : String(error),
      },
      {
        status: 500,
      },
    );
  }
}

// ==========================================
// DELETE OWN REVIEW
// ==========================================

export async function DELETE(request, { params }) {
  try {
    const { id, reviewId } = await params;

    if (
      !mongoose.Types.ObjectId.isValid(id) ||
      !mongoose.Types.ObjectId.isValid(reviewId)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid ID",
        },
        {
          status: 400,
        },
      );
    }

    const userId = await getLoggedInUserId();

    if (!userId) {
      return NextResponse.json(
        {
          success: false,
          message: "Please login first",
        },
        {
          status: 401,
        },
      );
    }

    await connectDB();

    const review = await Review.findOne({
      _id: reviewId,
      product: id,
    });

    if (!review) {
      return NextResponse.json(
        {
          success: false,
          message: "Review not found",
        },
        {
          status: 404,
        },
      );
    }

    // Only owner can delete
    if (review.user.toString() !== userId.toString()) {
      return NextResponse.json(
        {
          success: false,
          message: "You can only delete your own review",
        },
        {
          status: 403,
        },
      );
    }

    await Review.findByIdAndDelete(reviewId);

    const { averageRating, totalReviews } = await updateProductRating(id);

    return NextResponse.json(
      {
        success: true,
        message: "Review deleted successfully",
        rating: averageRating,
        totalReviews,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.error("Delete Review Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to delete review",
        error: error instanceof Error ? error.message : String(error),
      },
      {
        status: 500,
      },
    );
  }
}
