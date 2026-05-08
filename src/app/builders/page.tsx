import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BuilderCard from "@/components/BuilderCard";
import { getBuilders } from "@/lib/data";
import { VIBE_TOOLS } from "@/lib/constants";
import Link from "next/link";
import { Search, Users } from "lucide-react";

export const metadata = {
  title: "Browse Builders — BuildMatch",
};

interface Props {
  searchParams: Promise<{ tool?: string; q?: string }>;
}

export default async function BuildersPage({ searchParams }: Props) {
  const params = await searchParams;
  const { tool, q } = params;

  const builders = await getBuilders({
    tools: tool && tool !== "All Tools" ? [tool] : undefined,
    search: q,
  });

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-2xl font-bold text-slate-900">Browse Builders</h1>
          <p className="text-slate-500 text-sm mt-1">
            Proven by shipped work — live demos, real repos, no inflated reviews
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters */}
          <aside className="lg:w-56 shrink-0">
            <div className="bg-white rounded-xl border border-slate-200 p-5 sticky top-20">
              <div className="relative mb-5">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <form>
                  <input
                    name="q"
                    defaultValue={q}
                    placeholder="Search builders…"
                    className="w-full pl-8 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </form>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">AI Tool</p>
                <div className="space-y-1">
                  {VIBE_TOOLS.map((t) => (
                    <Link
                      key={t}
                      href={`/builders${t !== "All Tools" ? `?tool=${encodeURIComponent(t)}` : ""}`}
                      className={`block text-sm px-2 py-1.5 rounded-lg transition-colors ${
                        (tool ?? "All Tools") === t
                          ? "bg-indigo-50 text-indigo-700 font-medium"
                          : "text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {t}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          <div className="flex-1">
            {builders.length === 0 ? (
              <div className="text-center py-16">
                <Users className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                <h3 className="text-lg font-semibold text-slate-700">No builders found</h3>
                <p className="text-slate-500 text-sm mt-1">
                  {q || (tool && tool !== "All Tools")
                    ? "Try adjusting your filters."
                    : "No builders have signed up yet."}
                </p>
              </div>
            ) : (
              <>
                <p className="text-sm text-slate-500 mb-4">{builders.length} builder{builders.length !== 1 ? "s" : ""}</p>
                <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  {builders.map((builder) => (
                    <BuilderCard key={builder.id} builder={builder} />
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
