import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProjectCard from "@/components/ProjectCard";
import { getProjects } from "@/lib/data";
import { CATEGORIES } from "@/lib/constants";
import Link from "next/link";
import { Plus, Search, Briefcase } from "lucide-react";

export const metadata = {
  title: "Browse Projects — BuildMatch",
};

interface Props {
  searchParams: Promise<{ category?: string; status?: string; q?: string }>;
}

export default async function ProjectsPage({ searchParams }: Props) {
  const params = await searchParams;
  const { category, status, q } = params;

  const projects = await getProjects({
    category,
    status,
    search: q,
  });

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Open Projects</h1>
              <p className="text-slate-500 text-sm mt-1">
                {projects.length} project{projects.length !== 1 ? "s" : ""} available
              </p>
            </div>
            <Link
              href="/projects/new"
              className="inline-flex items-center gap-2 bg-indigo-600 text-white font-semibold px-4 py-2.5 rounded-xl hover:bg-indigo-700 transition-colors text-sm"
            >
              <Plus size={16} />
              Post a project
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters sidebar */}
          <aside className="lg:w-56 shrink-0">
            <div className="bg-white rounded-xl border border-slate-200 p-5 sticky top-20">
              {/* Search */}
              <div className="relative mb-5">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <form>
                  <input
                    name="q"
                    defaultValue={q}
                    placeholder="Search projects…"
                    className="w-full pl-8 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </form>
              </div>

              {/* Status */}
              <div className="mb-5">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Status</p>
                <div className="space-y-1">
                  {[
                    { value: "", label: "All" },
                    { value: "open", label: "Open" },
                    { value: "in_progress", label: "In Progress" },
                  ].map((opt) => (
                    <Link
                      key={opt.value}
                      href={`/projects${opt.value ? `?status=${opt.value}` : ""}`}
                      className={`block text-sm px-2 py-1.5 rounded-lg transition-colors ${
                        (status ?? "") === opt.value
                          ? "bg-indigo-50 text-indigo-700 font-medium"
                          : "text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {opt.label}
                    </Link>
                  ))}
                </div>
              </div>

              {/* Category */}
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Category</p>
                <div className="space-y-1">
                  {CATEGORIES.map((cat) => (
                    <Link
                      key={cat}
                      href={`/projects${cat !== "All" ? `?category=${encodeURIComponent(cat)}` : ""}`}
                      className={`block text-sm px-2 py-1.5 rounded-lg transition-colors ${
                        (category ?? "All") === cat
                          ? "bg-indigo-50 text-indigo-700 font-medium"
                          : "text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {cat}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* Project grid */}
          <div className="flex-1">
            {projects.length === 0 ? (
              <div className="text-center py-16">
                <Briefcase className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                <h3 className="text-lg font-semibold text-slate-700">No projects found</h3>
                <p className="text-slate-500 text-sm mt-1">
                  {q || category || status
                    ? "Try adjusting your filters or search."
                    : "No projects yet — be the first to post one."}
                </p>
                <Link
                  href="/projects/new"
                  className="mt-4 inline-flex items-center gap-2 bg-indigo-600 text-white font-semibold px-4 py-2 rounded-lg text-sm hover:bg-indigo-700 transition-colors"
                >
                  <Plus size={14} />
                  Post a project
                </Link>
              </div>
            ) : (
              <>
                <p className="text-sm text-slate-500 mb-4">{projects.length} projects</p>
                <div className="grid sm:grid-cols-2 xl:grid-cols-2 gap-5">
                  {projects.map((project) => (
                    <ProjectCard key={project.id} project={project} />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
