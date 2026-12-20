import Link from 'next/link';

/**
 * Chooser for the former combined AI Applications demo.
 * Prefer deep links to /perplexity/* or /cognition/*; /ai-apps/<page> redirects to Perplexity.
 */
export default function AiAppsChooserPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#f9fafb] px-4">
      <div className="w-full max-w-md space-y-6 text-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
            AI Applications
          </p>
          <h1 className="mt-2 text-2xl font-bold text-gray-900">Choose a live demo</h1>
          <p className="mt-2 text-sm text-gray-500">
            Perplexity and Cognition are separate products with their own monetization workspaces.
          </p>
        </div>
        <div className="grid gap-3">
          <Link
            href="/perplexity/dashboard"
            className="rounded-lg bg-teal-700 px-4 py-3 text-sm font-semibold text-white hover:bg-teal-800"
          >
            Open Perplexity Demo
          </Link>
          <Link
            href="/cognition/dashboard"
            className="rounded-lg bg-violet-700 px-4 py-3 text-sm font-semibold text-white hover:bg-violet-800"
          >
            Open Cognition Demo
          </Link>
        </div>
        <Link href="/prds/ai-applications" className="block text-sm text-gray-500 hover:text-gray-800">
          Read AI Applications PRD →
        </Link>
        <Link href="/" className="block text-xs text-gray-400 hover:text-gray-700">
          ← Back to Ragi&apos;s Garage
        </Link>
      </div>
    </div>
  );
}
