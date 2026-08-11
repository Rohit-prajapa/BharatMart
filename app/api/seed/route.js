import connectDB from "@/lib/db";
import Product from "@/models/product";

const products = [
  // ==========================================
  // FOOTWEAR
  // ==========================================

  {
    title: "Nike Running Shoes",
    description: "Lightweight running shoes designed for everyday comfort.",
    price: 4999,
    category: "Footwear",
    image: "/products/nike-running-shoes.png",
    stock: 20,
    rating: 4.5,
  },
  {
    title: "Classic White Sneakers",
    description: "Stylish white sneakers suitable for casual everyday wear.",
    price: 2999,
    category: "Footwear",
    image: "/products/classic-white-sneakers.png",
    stock: 18,
    rating: 4.3,
  },
  {
    title: "Sports Running Shoes",
    description: "Comfortable sports shoes for running and gym workouts.",
    price: 3499,
    category: "Footwear",
    image: "/products/sports-running-shoes.png",
    stock: 15,
    rating: 4.4,
  },
  {
    title: "Casual Loafers",
    description: "Premium casual loafers with a comfortable fit.",
    price: 2499,
    category: "Footwear",
    image: "/products/casual-loafers.png",
    stock: 12,
    rating: 4.1,
  },
  {
    title: "Leather Formal Shoes",
    description: "Elegant formal shoes suitable for office and events.",
    price: 3999,
    category: "Footwear",
    image: "/products/leather-formal-shoes.png",
    stock: 10,
    rating: 4.5,
  },

  // ==========================================
  // CLOTHING
  // ==========================================

  {
    title: "Men's Cotton T-Shirt",
    description: "Soft cotton t-shirt designed for comfortable daily wear.",
    price: 799,
    category: "Clothing",
    image: "/products/cotton-tshirt.png",
    stock: 35,
    rating: 4.2,
  },
  {
    title: "Oversized Black T-Shirt",
    description: "Modern oversized t-shirt with a relaxed fit.",
    price: 999,
    category: "Clothing",
    image: "/products/oversized-black-tshirt.png",
    stock: 25,
    rating: 4.4,
  },
  {
    title: "Denim Jacket",
    description: "Classic denim jacket for a stylish casual look.",
    price: 2499,
    category: "Clothing",
    image: "/products/denim-jacket.png",
    stock: 14,
    rating: 4.6,
  },
  {
    title: "Slim Fit Jeans",
    description: "Comfortable slim-fit denim jeans for everyday use.",
    price: 1899,
    category: "Clothing",
    image: "/products/slim-fit-jeans.png",
    stock: 22,
    rating: 4.3,
  },
  {
    title: "Casual Hoodie",
    description: "Warm and comfortable hoodie for casual outfits.",
    price: 1599,
    category: "Clothing",
    image: "/products/casual-hoodie.png",
    stock: 20,
    rating: 4.5,
  },

  // ==========================================
  // ELECTRONICS
  // ==========================================

  {
    title: "Smart Watch Pro",
    description: "Smartwatch with fitness tracking and phone notifications.",
    price: 4999,
    category: "Electronics",
    image: "/products/smart-watch.png",
    stock: 16,
    rating: 4.5,
  },
  {
    title: "Wireless Headphones",
    description: "Wireless over-ear headphones with powerful stereo sound.",
    price: 2999,
    category: "Electronics",
    image: "/products/wireless-headphones.png",
    stock: 18,
    rating: 4.4,
  },
  {
    title: "Bluetooth Speaker",
    description: "Portable Bluetooth speaker with rich and clear audio.",
    price: 1999,
    category: "Electronics",
    image: "/products/bluetooth-speaker.png",
    stock: 21,
    rating: 4.3,
  },
  {
    title: "Wireless Earbuds",
    description: "Compact wireless earbuds with charging case.",
    price: 2499,
    category: "Electronics",
    image: "/products/wireless-earbuds.png",
    stock: 30,
    rating: 4.5,
  },
  {
    title: "Gaming Mouse",
    description: "Ergonomic gaming mouse with adjustable DPI.",
    price: 1299,
    category: "Electronics",
    image: "/products/gaming-mouse.png",
    stock: 24,
    rating: 4.4,
  },
  {
    title: "Mechanical Keyboard",
    description: "Mechanical keyboard designed for gaming and productivity.",
    price: 3499,
    category: "Electronics",
    image: "/products/mechanical-keyboard.png",
    stock: 13,
    rating: 4.6,
  },
  {
    title: "Power Bank 20000mAh",
    description: "High-capacity portable power bank with fast charging.",
    price: 1799,
    category: "Electronics",
    image: "/products/power-bank.png",
    stock: 28,
    rating: 4.3,
  },
  {
    title: "USB-C Fast Charger",
    description: "Compact fast charger for smartphones and other devices.",
    price: 999,
    category: "Electronics",
    image: "/products/usb-c-charger.png",
    stock: 40,
    rating: 4.2,
  },
  {
    title: "Laptop Stand",
    description: "Adjustable laptop stand for a comfortable workspace.",
    price: 1499,
    category: "Electronics",
    image: "/products/laptop-stand.png",
    stock: 19,
    rating: 4.5,
  },
  {
    title: "1080p Webcam",
    description: "Full HD webcam suitable for meetings and online classes.",
    price: 2299,
    category: "Electronics",
    image: "/products/webcam.png",
    stock: 15,
    rating: 4.3,
  },

  // ==========================================
  // ACCESSORIES
  // ==========================================

  {
    title: "Leather Backpack",
    description: "Spacious backpack for college, office, and travel.",
    price: 2199,
    category: "Accessories",
    image: "/products/leather-backpack.png",
    stock: 18,
    rating: 4.5,
  },
  {
    title: "Travel Backpack",
    description: "Durable travel backpack with multiple storage compartments.",
    price: 2699,
    category: "Accessories",
    image: "/products/travel-backpack.png",
    stock: 14,
    rating: 4.6,
  },
  {
    title: "Men's Wallet",
    description: "Slim wallet with multiple card and cash compartments.",
    price: 799,
    category: "Accessories",
    image: "/products/mens-wallet.png",
    stock: 32,
    rating: 4.2,
  },
  {
    title: "Polarized Sunglasses",
    description: "Stylish sunglasses with polarized UV-protection lenses.",
    price: 1299,
    category: "Accessories",
    image: "/products/polarized-sunglasses.png",
    stock: 25,
    rating: 4.4,
  },
  {
    title: "Classic Wrist Watch",
    description: "Elegant wrist watch suitable for casual and formal wear.",
    price: 2999,
    category: "Accessories",
    image: "/products/classic-wrist-watch.png",
    stock: 17,
    rating: 4.5,
  },
  {
    title: "Laptop Backpack",
    description: "Protective backpack with a dedicated laptop compartment.",
    price: 1999,
    category: "Accessories",
    image: "/products/laptop-backpack.png",
    stock: 20,
    rating: 4.4,
  },
  {
    title: "Sports Cap",
    description: "Lightweight adjustable cap for sports and casual wear.",
    price: 599,
    category: "Accessories",
    image: "/products/sports-cap.png",
    stock: 30,
    rating: 4.1,
  },
  {
    title: "Travel Duffel Bag",
    description: "Large duffel bag ideal for travel and gym use.",
    price: 1799,
    category: "Accessories",
    image: "/products/travel-duffel-bag.png",
    stock: 16,
    rating: 4.3,
  },

  // ==========================================
  // HOME
  // ==========================================

  {
    title: "Coffee Mug",
    description: "Ceramic coffee mug with a clean modern design.",
    price: 399,
    category: "Home",
    image: "/products/coffee-mug.png",
    stock: 45,
    rating: 4.2,
  },
  {
    title: "Table Lamp",
    description: "Modern table lamp suitable for study and work desks.",
    price: 1299,
    category: "Home",
    image: "/products/table-lamp.png",
    stock: 18,
    rating: 4.4,
  },
  {
    title: "Wall Clock",
    description: "Minimal wall clock designed for modern interiors.",
    price: 899,
    category: "Home",
    image: "/products/wall-clock.png",
    stock: 20,
    rating: 4.1,
  },
  {
    title: "Water Bottle",
    description: "Reusable stainless-steel water bottle for everyday use.",
    price: 699,
    category: "Home",
    image: "/products/water-bottle.png",
    stock: 35,
    rating: 4.5,
  },
  {
    title: "Desk Organizer",
    description: "Compact organizer for stationery and desk accessories.",
    price: 599,
    category: "Home",
    image: "/products/desk-organizer.png",
    stock: 26,
    rating: 4.2,
  },
  {
    title: "LED Desk Lamp",
    description: "Adjustable LED desk lamp with multiple brightness levels.",
    price: 1599,
    category: "Home",
    image: "/products/led-desk-lamp.png",
    stock: 19,
    rating: 4.6,
  },
  {
    title: "Decorative Plant",
    description: "Artificial decorative plant for desks and living spaces.",
    price: 499,
    category: "Home",
    image: "/products/decorative-plant.png",
    stock: 28,
    rating: 4.3,
  },

  // ==========================================
  // FITNESS
  // ==========================================

  {
    title: "Yoga Mat",
    description: "Comfortable non-slip yoga mat for home workouts.",
    price: 999,
    category: "Fitness",
    image: "/products/yoga-mat.png",
    stock: 22,
    rating: 4.5,
  },
  {
    title: "Dumbbell Set",
    description: "Dumbbell set suitable for strength training at home.",
    price: 2499,
    category: "Fitness",
    image: "/products/dumbbell-set.png",
    stock: 12,
    rating: 4.6,
  },
  {
    title: "Skipping Rope",
    description: "Adjustable skipping rope for cardio and fitness workouts.",
    price: 499,
    category: "Fitness",
    image: "/products/skipping-rope.png",
    stock: 40,
    rating: 4.2,
  },
  {
    title: "Gym Gloves",
    description: "Comfortable workout gloves with enhanced grip.",
    price: 699,
    category: "Fitness",
    image: "/products/gym-gloves.png",
    stock: 25,
    rating: 4.3,
  },
  {
    title: "Resistance Bands",
    description: "Resistance band set for strength and mobility exercises.",
    price: 799,
    category: "Fitness",
    image: "/products/resistance-bands.png",
    stock: 32,
    rating: 4.4,
  },

  // ==========================================
  // STATIONERY
  // ==========================================

  {
    title: "Notebook Set",
    description: "Premium notebook set for study, notes, and journaling.",
    price: 499,
    category: "Stationery",
    image: "/products/notebook-set.png",
    stock: 50,
    rating: 4.3,
  },
  {
    title: "Gel Pen Set",
    description: "Smooth-writing gel pen set for students and professionals.",
    price: 299,
    category: "Stationery",
    image: "/products/gel-pen-set.png",
    stock: 60,
    rating: 4.2,
  },
  {
    title: "Study Planner",
    description: "Daily study planner for organizing tasks and schedules.",
    price: 399,
    category: "Stationery",
    image: "/products/study-planner.png",
    stock: 40,
    rating: 4.5,
  },
  {
    title: "Pencil Case",
    description: "Compact pencil case with multiple storage sections.",
    price: 349,
    category: "Stationery",
    image: "/products/pencil-case.png",
    stock: 36,
    rating: 4.1,
  },
  {
    title: "Scientific Calculator",
    description: "Scientific calculator suitable for students and engineers.",
    price: 999,
    category: "Stationery",
    image: "/products/scientific-calculator.png",
    stock: 24,
    rating: 4.6,
  },

  // ==========================================
  // MOBILE ACCESSORIES
  // ==========================================

  {
    title: "Phone Case",
    description: "Protective smartphone case with a slim and durable design.",
    price: 499,
    category: "Mobile Accessories",
    image: "/products/phone-case.png",
    stock: 45,
    rating: 4.2,
  },
  {
    title: "Mobile Tripod",
    description: "Portable tripod for mobile photography and video recording.",
    price: 899,
    category: "Mobile Accessories",
    image: "/products/mobile-tripod.png",
    stock: 27,
    rating: 4.4,
  },
  {
    title: "Wireless Charger",
    description: "Fast wireless charging pad for compatible smartphones.",
    price: 1299,
    category: "Mobile Accessories",
    image: "/products/wireless-charger.png",
    stock: 21,
    rating: 4.3,
  },
  {
    title: "USB Type-C Cable",
    description: "Durable Type-C cable supporting fast charging and data.",
    price: 399,
    category: "Mobile Accessories",
    image: "/products/usb-c-cable.png",
    stock: 55,
    rating: 4.4,
  },
  {
    title: "Mobile Phone Stand",
    description: "Adjustable desktop phone stand for hands-free viewing.",
    price: 499,
    category: "Mobile Accessories",
    image: "/products/mobile-phone-stand.png",
    stock: 38,
    rating: 4.3,
  },
];

// ==========================================
// SEED API
// ==========================================

export async function GET() {
  try {
    await connectDB();

    console.log("Deleting old products...");

    await Product.deleteMany({});

    console.log("Inserting products with local images...");

    const createdProducts = await Product.insertMany(products);

    return Response.json(
      {
        success: true,
        message: `${createdProducts.length} products seeded successfully`,
        products: createdProducts,
      },
      {
        status: 201,
      },
    );
  } catch (error) {
    console.error("Seed Error:", error);

    return Response.json(
      {
        success: false,
        message: "Failed to seed products",
        error: error instanceof Error ? error.message : String(error),
      },
      {
        status: 500,
      },
    );
  }
}
