import { createFileRoute } from "@tanstack/react-router";
import { CityDashboard } from "@/components/focusflow/CityDashboard";

export const Route = createFileRoute("/world")({
  head: () => ({
    meta: [
      { title: "3D World — FocusFlow" },
      {
        name: "description",
        content: "Explore and grow your interactive 3D procedural campus and city.",
      },
      { property: "og:title", content: "3D World — FocusFlow" },
      {
        property: "og:description",
        content: "Explore and grow your interactive 3D procedural campus and city.",
      },
    ],
  }),
  component: WorldRouteComponent,
});

function WorldRouteComponent() {
  return <CityDashboard />;
}

