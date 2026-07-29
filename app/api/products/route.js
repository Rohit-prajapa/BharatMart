import connectDB from "@/lib/db";
import product from "@/models/product";

export async function GET() {
  try {
    await connectDB();

    const products = await product.find({});

    return Response.json(
      {
        success: true,
        products,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Products API Error:", error);

    return Response.json(
      {
        success: false,
        message: "Failed to fetch products",
        error:
          error instanceof Error
            ? error.message
            : String(error),
      },
      { status: 500 }
    );
  }
}