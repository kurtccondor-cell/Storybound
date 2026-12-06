import Link from "next/link"

/**
 * Custom not-found page for the frontend.
 * This renders when `notFound()` is called from any page in the (frontend) route group.
 *
 * Customize this component to match your app's design and provide helpful navigation.
 */
export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-8 py-16 text-center">
      <p className="eyebrow">404 · Missing chapter</p>
      <h1 className="mt-4 font-serif text-6xl">This page slipped off the shelf.</h1>
      <p className="mt-4 text-[var(--muted)]">
        The page you&apos;re looking for doesn&apos;t exist or may have moved.
      </p>
      <Link
        className="button-primary mt-7"
        href="/"
      >
        Back to Storybound
      </Link>
    </main>
  )
}
