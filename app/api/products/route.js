import { NextResponse } from "next/server";

import connectDB from "@/lib/db";
import Product from "@/models/product";

// ==========================================
// GET ALL PRODUCTS
// SEARCH + CATEGORY + SORT
// ==========================================

export async function GET(request) {
  try {
    // ========================================
    // CONNECT DATABASE
    // ========================================

    await connectDB();

    // ========================================
    // GET QUERY PARAMETERS
    // ========================================

    const { searchParams } = new URL(request.url);

    const search = searchParams.get("search")?.trim() || "";
    const category = searchParams.get("category")?.trim() || "";
    const sort = searchParams.get("sort")?.trim() || "";

    // ========================================
    // BUILD FILTER
    // ========================================

    const filter = {};

    // ========================================
    // SEARCH
    // ========================================

    if (search) {
      filter.$or = [
        {
          title: {
            $regex: escapeRegex(search),
            $options: "i",
          },
        },
        {
          description: {
            $regex: escapeRegex(search),
            $options: "i",
          },
        },
        {
          category: {
            $regex: escapeRegex(search),
            $options: "i",
          },
        },
      ];
    }

    // ========================================
    // CATEGORY
    // ========================================

    if (category && category.toLowerCase() !== "all") {
      filter.category = {
        $regex: `^${escapeRegex(category)}$`,
        $options: "i",
      };
    }

    // ========================================
    // SORT OPTIONS
    // ========================================

    let sortOption = {
      createdAt: -1,
    };

    if (sort === "price-low") {
      sortOption = {
        price: 1,
      };
    }

    if (sort === "price-high") {
      sortOption = {
        price: -1,
      };
    }

    if (sort === "rating") {
      sortOption = {
        rating: -1,
      };
    }

    if (sort === "newest") {
      sortOption = {
        createdAt: -1,
      };
    }

    if (sort === "oldest") {
      sortOption = {
        createdAt: 1,
      };
    }

    // ========================================
    // FETCH PRODUCTS
    // ========================================

    const products = await Product.find(filter).sort(sortOption).lean();

    // ========================================
    // GET AVAILABLE CATEGORIES
    // ========================================

    const categories = await Product.distinct("category");

    categories.sort((a, b) => a.localeCompare(b));

    // ========================================
    // SUCCESS
    // ========================================

    return NextResponse.json(
      {
        success: true,
        count: products.length,
        products,
        categories,
        filters: {
          search,
          category,
          sort,
        },
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.error("Products API Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch products",
        error: error instanceof Error ? error.message : String(error),
      },
      {
        status: 500,
      },
    );
  }
}

// ==========================================
// ESCAPE REGEX
// ==========================================

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
