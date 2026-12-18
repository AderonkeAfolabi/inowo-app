"use client";
import Nav from "../../../components/Nav";
export default function RouteError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Nav />
      <div className="max-w-md mx-auto px-6 py-32 text-center">
        <h1 className="text-2xl font-bold mb-3">This page is unavailable</h1>
        <p className="text-slate-400 mb-8">Something went wrong while loading this page.</p>
        <button onClick={reset} className="bg-violet-600 hover:bg-violet-500 px-6 py-3 rounded-lg">
          Try again
        </button>
      </div>
    </div>
  );
}
