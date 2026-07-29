export default function AboutPage() {
  return (
    <main className="min-h-screen bg-black px-6 py-16 text-white">
      <div className="mx-auto max-w-5xl">
        <div className="text-center">
          <h1 className="text-4xl font-bold sm:text-5xl">About BharatMart</h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-gray-300">
            BharatMart is a modern e-commerce platform built to provide
            customers with a simple, secure, and convenient online shopping
            experience.
          </p>
        </div>

        <div className="mt-16 grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-gray-800 p-6">
            <div className="text-3xl">🛍️</div>

            <h2 className="mt-4 text-xl font-bold">Quality Products</h2>

            <p className="mt-3 text-gray-400">
              Browse products across different categories and easily add them to
              your cart.
            </p>
          </div>

          <div className="rounded-2xl border border-gray-800 p-6">
            <div className="text-3xl">🔒</div>

            <h2 className="mt-4 text-xl font-bold">Secure Shopping</h2>

            <p className="mt-3 text-gray-400">
              BharatMart provides secure authentication and protected order
              management.
            </p>
          </div>

          <div className="rounded-2xl border border-gray-800 p-6">
            <div className="text-3xl">🚚</div>

            <h2 className="mt-4 text-xl font-bold">Easy Ordering</h2>

            <p className="mt-3 text-gray-400">
              Add products to your cart, complete checkout, and track your
              orders from one place.
            </p>
          </div>
        </div>

        <div className="mt-16 rounded-2xl border border-gray-800 p-8 text-center">
          <h2 className="text-3xl font-bold">Built with Modern Technologies</h2>

          <p className="mt-4 text-gray-400">
            BharatMart is built using Next.js, TypeScript, Tailwind CSS, MongoDB
            Atlas, JWT authentication, and Vercel.
          </p>
        </div>
      </div>
    </main>
  );
}
