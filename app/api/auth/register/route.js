import bcrypt from "bcryptjs";
import connectDB from "@/lib/db";
import user from "@/models/user";

export async function POST(request) {
  try {
    await connectDB();

    const body = await request.json();

    const { name, email, password } = body;

    // Validate fields
    if (!name || !email || !password) {
      return Response.json(
        {
          success: false,
          message: "All fields are required",
        },
        { status: 400 }
      );
    }

    // Password validation
    if (password.length < 6) {
      return Response.json(
        {
          success: false,
          message:
            "Password must be at least 6 characters",
        },
        { status: 400 }
      );
    }

    // Check existing user
    const existingUser = await user.findOne({
      email: email.toLowerCase(),
    });

    if (existingUser) {
      return Response.json(
        {
          success: false,
          message: "User already exists",
        },
        { status: 409 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(
      password,
      12
    );

    // Create user
    const newUser = await user.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
    });

    return Response.json(
      {
        success: true,
        message: "Account created successfully",

        user: {
          id: newUser._id,
          name: newUser.name,
          email: newUser.email,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Register Error:", error);

    return Response.json(
      {
        success: false,
        message: "Registration failed",
        error:
          error instanceof Error
            ? error.message
            : String(error),
      },
      { status: 500 }
    );
  }
}