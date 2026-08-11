import mongoose from "mongoose";

const connectDB = async () => {
  try {
    // Already connected
    if (mongoose.connection.readyState === 1) {
      console.log("MongoDB already connected");
      return mongoose.connection;
    }

    // Get MongoDB URL from environment variables
    const mongoURL = process.env.mongo_url;

    // Check MongoDB URL
    if (!mongoURL) {
      throw new Error("mongo_url environment variable is missing");
    }

    // Connect to MongoDB
    const connection = await mongoose.connect(mongoURL, {
      serverSelectionTimeoutMS: 10000,
    });

    console.log("MongoDB connected successfully");

    return connection;
  } catch (error) {
    console.error("MongoDB Connection Error:", error);

    throw error;
  }
};

export default connectDB;
