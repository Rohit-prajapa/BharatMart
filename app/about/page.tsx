export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#f5f7fa] px-4 py-12 text-gray-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">

        {/* HERO */}
        <section className="overflow-hidden rounded-3xl bg-gradient-to-r from-orange-500 via-orange-500 to-yellow-400 px-6 py-16 text-center text-white shadow-xl sm:px-12">

          <div className="mx-auto max-w-3xl">

            <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-black backdrop-blur">
              🛒 NEXCART
            </div>

            <h1 className="text-4xl font-black tracking-tight sm:text-6xl">
              About NexCart
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-white/90 sm:text-lg sm:leading-8">
              NexCart is a modern e-commerce platform built to provide
              customers with a simple, secure, fast, and convenient online
              shopping experience.
            </p>

          </div>
        </section>

        {/* FEATURES */}
        <section className="mt-10">

          <div className="mb-6">

            <p className="text-sm font-black uppercase tracking-widest text-orange-500">
              Why NexCart
            </p>

            <h2 className="mt-2 text-3xl font-black tracking-tight text-gray-950">
              Everything you need for smarter shopping
            </h2>

          </div>

          <div className="grid gap-6 md:grid-cols-3">

            {/* QUALITY */}
            <div className="group rounded-3xl border border-gray-200 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-3xl transition group-hover:scale-110">
                🛍️
              </div>

              <h3 className="mt-6 text-xl font-black text-gray-950">
                Quality Products
              </h3>

              <p className="mt-3 leading-7 text-gray-500">
                Discover products across different categories with a
                convenient shopping experience and easy cart management.
              </p>

            </div>

            {/* SECURITY */}
            <div className="group rounded-3xl border border-gray-200 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-green-50 text-3xl transition group-hover:scale-110">
                🔒
              </div>

              <h3 className="mt-6 text-xl font-black text-gray-950">
                Secure Shopping
              </h3>

              <p className="mt-3 leading-7 text-gray-500">
                NexCart provides secure authentication and protected order
                management to make shopping safer and more reliable.
              </p>

            </div>

            {/* ORDERING */}
            <div className="group rounded-3xl border border-gray-200 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-3xl transition group-hover:scale-110">
                🚚
              </div>

              <h3 className="mt-6 text-xl font-black text-gray-950">
                Easy Ordering
              </h3>

              <p className="mt-3 leading-7 text-gray-500">
                Add products to your cart, complete checkout, and manage
                your orders from one convenient place.
              </p>

            </div>

          </div>
        </section>

        {/* PLATFORM HIGHLIGHTS */}
        <section className="mt-10 rounded-3xl border border-gray-200 bg-white p-7 shadow-sm sm:p-10">

          <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">

            <div>

              <p className="text-sm font-black uppercase tracking-widest text-orange-500">
                Built for the future
              </p>

              <h2 className="mt-2 text-3xl font-black tracking-tight text-gray-950">
                Built with modern technologies
              </h2>

              <p className="mt-4 max-w-2xl leading-7 text-gray-500">
                NexCart is built using modern web technologies to provide a
                fast, scalable, and reliable e-commerce experience.
              </p>

            </div>

            <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gray-950 text-4xl shadow-lg">
              ⚡
            </div>

          </div>

          {/* TECHNOLOGY BADGES */}
          <div className="mt-8 flex flex-wrap gap-3">

            <span className="rounded-full bg-black px-4 py-2 text-sm font-bold text-white">
              Next.js
            </span>

            <span className="rounded-full bg-blue-50 px-4 py-2 text-sm font-bold text-blue-700">
              TypeScript
            </span>

            <span className="rounded-full bg-cyan-50 px-4 py-2 text-sm font-bold text-cyan-700">
              Tailwind CSS
            </span>

            <span className="rounded-full bg-green-50 px-4 py-2 text-sm font-bold text-green-700">
              MongoDB Atlas
            </span>

            <span className="rounded-full bg-purple-50 px-4 py-2 text-sm font-bold text-purple-700">
              JWT Authentication
            </span>

            <span className="rounded-full bg-gray-100 px-4 py-2 text-sm font-bold text-gray-700">
              Vercel
            </span>

          </div>

        </section>

        {/* STATS */}
        <section className="mt-10 grid gap-4 sm:grid-cols-3">

          <div className="rounded-2xl border border-gray-200 bg-white p-6 text-center shadow-sm">
            <div className="text-3xl font-black text-orange-500">
              ⚡
            </div>
            <p className="mt-3 text-sm font-black text-gray-950">
              Fast Experience
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Designed for smooth shopping
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-6 text-center shadow-sm">
            <div className="text-3xl font-black text-green-500">
              🔐
            </div>
            <p className="mt-3 text-sm font-black text-gray-950">
              Secure Platform
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Protected authentication
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-6 text-center shadow-sm">
            <div className="text-3xl font-black text-blue-500">
              📦
            </div>
            <p className="mt-3 text-sm font-black text-gray-950">
              Easy Ordering
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Simple checkout and tracking
            </p>
          </div>

        </section>

        {/* FOOTER CTA */}
        <section className="mt-10 rounded-3xl bg-gray-950 px-6 py-12 text-center text-white shadow-xl sm:px-10">

          <div className="mx-auto max-w-2xl">

            <div className="text-4xl">
              🛒
            </div>

            <h2 className="mt-4 text-3xl font-black">
              Welcome to NexCart
            </h2>

            <p className="mt-3 leading-7 text-gray-400">
              Discover products, find great deals, and enjoy a modern
              shopping experience built for the next generation.
            </p>

          </div>

        </section>

      </div>
    </main>
  );
}