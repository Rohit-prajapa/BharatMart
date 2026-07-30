import { NextRequest } from "next/server";
import jwt, { JwtPayload } from "jsonwebtoken";

// ==========================================
// TYPES
// ==========================================

export interface AuthTokenPayload extends JwtPayload {
  userId: string;
  email: string;
  role: "user" | "admin";
}

// ==========================================
// GET USER FROM REQUEST
// ==========================================
// Reads the JWT from the "auth_token" httpOnly cookie (set by
// app/api/auth/login/route.js) and verifies it against JWT_SECRET.
// Returns the decoded payload, or null if missing/invalid/expired.
//
// NOTE: This only works inside API routes / middleware that receive
// a NextRequest (req.cookies.get(...)). Server Components and Server
// Actions use the async cookies() from "next/headers" instead — see
// getUserFromCookies() below for that case.

export function getUserFromRequest(
  req: NextRequest,
): AuthTokenPayload | null {
  try {
    const token = req.cookies.get("auth_token")?.value;

    if (!token) {
      return null;
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing");
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (typeof decoded === "string" || !decoded.userId) {
      return null;
    }

    return decoded as AuthTokenPayload;
  } catch (error) {
    return null;
  }
}

// ==========================================
// GET USER FROM COOKIES (Server Components / Route Handlers
// using next/headers cookies() instead of NextRequest)
// ==========================================
// Matches the pattern already used in your app/api/orders/*,
// app/api/auth/me routes: `const cookieStore = await cookies();`

export async function getUserFromCookies(): Promise<AuthTokenPayload | null> {
  try {
    const { cookies } = await import("next/headers");
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    if (!token) {
      return null;
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing");
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (typeof decoded === "string" || !decoded.userId) {
      return null;
    }

    return decoded as AuthTokenPayload;
  } catch (error) {
    return null;
  }
}

// ==========================================
// REQUIRE AUTH (throws-style helper)
// ==========================================
// Convenience wrapper for routes that should immediately reject
// unauthenticated requests.

export function requireAuth(req: NextRequest): AuthTokenPayload {
  const user = getUserFromRequest(req);

  if (!user) {
    throw new Error("UNAUTHENTICATED");
  }

  return user;
}