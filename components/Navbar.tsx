"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";

interface User {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
}

export default function Navbar() {
  const router = useRouter();
  const { cartItems } = useCart();

  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Calculate total cart quantity
  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  // Check logged-in user
  useEffect(() => {
    const checkUser = async () => {
      try {
        const response = await fetch("/api/auth/me", {
          cache: "no-store",
        });

        if (!response.ok) {
          setUser(null);
          return;
        }

        const data = await response.json();

        if (data.success && data.authenticated) {
          setUser(data.user);
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error("Auth check error:", error);
        setUser(null);
      } finally {
        setAuthLoading(false);
      }
    };

    checkUser();
  }, []);

  // Logout
  const handleLogout = async () => {
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Logout failed");
      }

      setUser(null);

      router.push("/");
      router.refresh();
    } catch (error) {
      console.error("Logout error:", error);

      alert(error instanceof Error ? error.message : "Logout failed");
    }
  };

  return (
    <nav className="sticky top-0 z-50 bg-black text-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        {/* Logo */}
        <Link href="/" className="text-2xl font-bold tracking-wide">
          BharatMart
        </Link>

        {/* Navigation */}
        <div className="flex items-center gap-6">
          <Link href="/" className="transition hover:text-gray-300">
            Home
          </Link>

          <Link href="/products" className="transition hover:text-gray-300">
            Products
          </Link>

          <Link href="/about" className="transition hover:text-gray-300">
            About
          </Link>

          {/* Logged-in links */}
          {user && (
            <Link href="/orders" className="transition hover:text-gray-300">
              My Orders
            </Link>
          )}

          {/* Admin only */}
          {user?.role === "admin" && (
            <Link href="/admin" className="transition hover:text-gray-300">
              Admin
            </Link>
          )}

          {/* Cart */}
          <Link href="/cart" className="transition hover:text-gray-300">
            🛒 Cart ({cartCount})
          </Link>

          {/* Avoid flashing Login/Register */}
          {!authLoading && (
            <>
              {user ? (
                <>
                  <span className="hidden font-medium text-gray-300 lg:inline">
                    Hi, {user.name.split(" ")[0]}
                  </span>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="rounded-lg border border-white px-5 py-2 transition hover:bg-white hover:text-black"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="rounded-lg border border-white px-5 py-2 transition hover:bg-white hover:text-black"
                  >
                    Login
                  </Link>

                  <Link
                    href="/register"
                    className="rounded-lg bg-white px-5 py-2 text-black transition hover:bg-gray-200"
                  >
                    Register
                  </Link>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
