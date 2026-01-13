import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-gray-900 to-gray-800">
      <div className="text-center space-y-8">
        <h1 className="text-5xl font-bold text-white">Auth Dashboard</h1>
        <p className="text-gray-400 text-lg">
          Secure authentication with multiple sign-in options
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            href="/login"
            className="px-8 py-3 bg-white text-gray-900 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
          >
            Sign In
          </Link>
          <Link
            href="/signup"
            className="px-8 py-3 bg-transparent border border-white text-white rounded-lg font-semibold hover:bg-white/10 transition-colors"
          >
            Sign Up
          </Link>
        </div>
      </div>
    </main>
  );
}
