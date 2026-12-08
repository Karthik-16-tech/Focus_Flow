import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/shop")({
  head: () => ({
    meta: [
      { title: "Shop — FocusFlow" },
      { name: "description", content: "Shop FocusFlow." },
      { property: "og:title", content: "Shop — FocusFlow" },
      { property: "og:description", content: "Shop FocusFlow." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <main className="hero-bg flex min-h-svh flex-col items-center justify-center gap-6 px-6 font-sans">
      <h1 className="text-5xl font-semibold tracking-tight">Shop</h1>
      <p className="text-muted-foreground">This page is coming soon.</p>
      <Link to="/" className="font-semibold text-primary">
        Back home
      </Link>
    </main>
  );
}
