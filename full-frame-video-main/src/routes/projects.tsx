import { createFileRoute } from "@tanstack/react-router";
import { ProjectsDashboard } from "@/components/focusflow/ProjectsDashboard";

export const Route = createFileRoute("/projects")({
  head: () => ({
    meta: [
      { title: "Student Projects — FocusFlow" },
      {
        name: "description",
        content: "Build, document, and showcase your academic and personal research initiatives.",
      },
      { property: "og:title", content: "Student Projects — FocusFlow" },
      {
        property: "og:description",
        content: "Build, document, and showcase your academic and personal research initiatives.",
      },
    ],
  }),
  component: ProjectsRouteComponent,
});

function ProjectsRouteComponent() {
  return <ProjectsDashboard />;
}

