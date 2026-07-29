import mongoose from "mongoose";

const connectDB = async () => {
  try {
    if (mongoose.connection.readyState === 1) {
      console.log("MongoDB already connected");
      return mongoose.connection;
    }

    const mongoURL = process.env.mongo_url;

    if (!mongoURL) {
      throw new Error(
        "mongo_url is missing from .env.local"
      );
    }

    const connection = await mongoose.connect(
      mongoURL,
      {
        serverSelectionTimeoutMS: 10000,
      }
    );

    console.log("MongoDB connected successfully");

    return connection;
  } catch (error) {
    console.error(
      "MongoDB Connection Error:",
      error
    );

    throw error;
  }
};

export default connectDB;