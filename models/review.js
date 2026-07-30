import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    // Product being reviewed
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      index: true,
    },

    // User who submitted the review
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // Store user name for easy display
    userName: {
      type: String,
      required: true,
      trim: true,
    },

    // Rating: 1 - 5 stars
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },

    // Written review
    comment: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 1000,
    },
  },
  {
    timestamps: true,
  },
);

// One review per user per product
reviewSchema.index(
  {
    product: 1,
    user: 1,
  },
  {
    unique: true,
  },
);

const Review = mongoose.models.Review || mongoose.model("Review", reviewSchema);

export default Review;
