"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface AdminUser {
  id?: string;
  name: string;
  email?: string;
  role: "user" | "admin";
}

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const router = useRouter();

  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);

  // ==========================================
  // CHECK ADMIN ACCESS
  // ==========================================

  useEffect(() => {
    let cancelled = false;

    async function checkAdmin() {
      try {
        const response = await fetch("/api/auth/me", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        const data = await response.json();

        if (cancelled) {
          return;
        }

        // ======================================
        // NOT LOGGED IN
        // ======================================

        if (
          !response.ok ||
          !data.success ||
          !data.authenticated ||
          !data.user
        ) {
          router.replace("/login");
          return;
        }

        // ======================================
        // LOGGED IN BUT NOT ADMIN
        // ======================================

        if (data.user.role !== "admin") {
          setAccessDenied(true);

          window.setTimeout(() => {
            router.replace("/");
          }, 1500);

          return;
        }

        // ======================================
        // ADMIN
        // ======================================

        setUser(data.user);
      } catch (error) {
        console.error("Admin Access Error:", error);

        if (!cancelled) {
          router.replace("/login");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void checkAdmin();

    return () => {
      cancelled = true;
    };
  }, [router]);

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-black" />

          <p className="mt-4 font-medium text-gray-600">
            Checking admin access...
          </p>
        </div>
      </main>
    );
  }

  // ==========================================
  // ACCESS DENIED
  // ==========================================

  if (accessDenied) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-gray-50 px-4">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
          <div className="text-5xl">🚫</div>

          <h1 className="mt-5 text-2xl font-bold text-gray-900">
            Access Denied
          </h1>

          <p className="mt-3 text-gray-600">
            This page is available only to BharatMart administrators.
          </p>

          <p className="mt-3 text-sm text-gray-500">
            Redirecting to homepage...
          </p>
        </div>
      </main>
    );
  }

  // ==========================================
  // EXTRA SAFETY
  // ==========================================

  if (!user || user.role !== "admin") {
    return null;
  }

  // ==========================================
  // ADMIN CONTENT
  // ==========================================

  return <>{children}</>;
}
