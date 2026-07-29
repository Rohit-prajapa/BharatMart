import { GoogleGenAI } from "@google/genai";
import connectDB from "../../../lib/db";
import product from "../../../models/product";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

export async function POST(request) {
  try {
    await connectDB();

    const { query } = await request.json();

    if (!query || !query.trim()) {
      return Response.json(
        {
          success: false,
          message: "Please enter a search query",
        },
        { status: 400 },
      );
    }

    // Get products
    const products = await product.find({});

    const productData = products.map((item) => ({
      id: item._id.toString(),
      title: item.title,
      description: item.description,
      price: item.price,
      category: item.category,
      rating: item.rating,
      stock: item.stock,
    }));

    const prompt = `
You are an AI shopping assistant.

The customer searched for:
"${query}"

Available products:

${JSON.stringify(productData)}

Recommend the most relevant products from the available products only.

Do not recommend products that are not available in the list.

Keep your answer short and helpful.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
    });

    return Response.json({
      success: true,
      query,
      recommendation: response.text,
    });
  } catch (error) {
    console.error("GEMINI ERROR:", error);

    return Response.json(
      {
        success: false,
        message: "AI search failed",

        // TEMPORARY: show actual error
        error: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
}
