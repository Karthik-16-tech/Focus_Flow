import { createFileRoute } from "@tanstack/react-router";

import { FocusFlowNavbar } from "@/components/hero/FocusFlowNavbar";
import { ProductPillars } from "@/components/product/ProductPillars";
import { ProductShowcase } from "@/components/product/ProductShowcase";

const TITLE = "About — FocusFlow";
const DESCRIPTION =
  "A unified space for your entire student journey. Plan, study, track and create with one integrated experience built for students.";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <div className="about-page min-h-screen bg-background text-foreground">
      <div className="fixed inset-x-0 top-0 z-50">
        <FocusFlowNavbar />
      </div>
      <main className="pt-[64px]">
        <ProductShowcase />
        <ProductPillars />
      </main>
    </div>
  );
}
