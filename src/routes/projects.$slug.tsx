import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { projects } from "@/lib/projects";

export const Route = createFileRoute("/projects/$slug")({
  loader: ({ params }) => {
    const p = projects.find((x) => x.slug === params.slug);
    if (!p) throw notFound();
    return p;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.name ?? "Project"} — FocusFlow` },
      { name: "description", content: loaderData?.tagline ?? "FocusFlow project" },
      { property: "og:title", content: `${loaderData?.name ?? "Project"} — FocusFlow` },
      { property: "og:description", content: loaderData?.tagline ?? "FocusFlow project" },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProjectDetailPage,
});

function ProjectDetailPage() {
  const p = Route.useLoaderData();
  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <Link
        to="/projects"
        className="glass-pill inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm text-navy"
      >
        <ArrowLeft className="h-4 w-4" />
        Projects
      </Link>
      <div className="glass-card mt-8 overflow-hidden rounded-[32px]">
        <img src={p.img} alt={p.name} width={1280} height={640} className="h-80 w-full object-cover" />
        <div className="p-10">
          <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground">PROJECT {p.no}</p>
          <h1 className="mt-2 text-5xl font-bold text-navy">{p.name}</h1>
          <p className="mt-2 text-lg text-muted-foreground">{p.tagline}</p>
          <div className="mt-5 flex gap-2">
            {p.tags.map((t) => (
              <span key={t} className="glass-pill rounded-full px-3 py-1 text-sm text-navy">
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

