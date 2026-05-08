import { notFound } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getProfile, getProjects, getCurrentProfile } from "@/lib/data";
import { MapPin, Github, ExternalLink, Star, ArrowLeft, Zap } from "lucide-react";
import ProjectCard from "@/components/ProjectCard";
import MessageButton from "@/components/MessageButton";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const builder = await getProfile(id);
  return { title: builder ? `${builder.full_name ?? builder.username ?? "Builder"} — BuildMatch` : "Builder Not Found" };
}

export default async function BuilderProfilePage({ params }: Props) {
  const { id } = await params;
  const [builder, openProjects, currentProfile] = await Promise.all([
    getProfile(id),
    getProjects({ status: "open" }),
    getCurrentProfile(),
  ]);

  if (!builder || builder.role !== "builder") notFound();

  const matchingProjects = openProjects
    .filter((p) => p.skills_needed.some((s) => builder.skills.includes(s)))
    .slice(0, 3);

  const initials = (builder.full_name ?? builder.username ?? "B")[0].toUpperCase();

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href="/builders" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mb-6">
          <ArrowLeft size={14} /> Back to builders
        </Link>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Sidebar */}
          <aside className="space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center">
              <div className="relative w-24 h-24 rounded-full overflow-hidden bg-indigo-100 mx-auto mb-4 flex items-center justify-center">
                {builder.avatar_url ? (
                  <img src={builder.avatar_url} alt={builder.full_name ?? "Builder"} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-4xl font-bold text-indigo-600">{initials}</span>
                )}
              </div>
              <h1 className="text-xl font-bold text-slate-900 mb-1">
                {builder.full_name ?? builder.username ?? "Builder"}
              </h1>
              {builder.location && (
                <p className="text-sm text-slate-500 flex items-center justify-center gap-1.5 mb-3">
                  <MapPin size={13} />
                  {builder.location}
                </p>
              )}

              {currentProfile && currentProfile.id !== builder.id && (
                <div className="mb-4">
                  <MessageButton otherUserId={builder.id} className="w-full justify-center" />
                </div>
              )}

              <div className="flex justify-center gap-4 mb-4">
                <div className="text-center">
                  <p className="text-xl font-bold text-indigo-600">{builder.projects_shipped}</p>
                  <p className="text-xs text-slate-500">shipped</p>
                </div>
                {builder.hourly_rate && (
                  <>
                    <div className="w-px bg-slate-200" />
                    <div className="text-center">
                      <p className="text-xl font-bold text-indigo-600">${builder.hourly_rate}</p>
                      <p className="text-xs text-slate-500">per hour</p>
                    </div>
                  </>
                )}
              </div>
            </div>

            {(builder.portfolio_url || builder.github_url) && (
              <div className="bg-white rounded-2xl border border-slate-200 p-5">
                <h3 className="font-semibold text-slate-700 text-sm mb-3">Links</h3>
                <div className="space-y-2">
                  {builder.portfolio_url && (
                    <a href={builder.portfolio_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 text-sm text-slate-600 hover:text-indigo-600 transition-colors">
                      <ExternalLink size={14} />
                      Portfolio
                    </a>
                  )}
                  {builder.github_url && (
                    <a href={builder.github_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 text-sm text-slate-600 hover:text-indigo-600 transition-colors">
                      <Github size={14} />
                      GitHub
                    </a>
                  )}
                </div>
              </div>
            )}

            {builder.tools.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 p-5">
                <h3 className="font-semibold text-slate-700 text-sm mb-3 flex items-center gap-1.5">
                  <Zap size={14} className="text-indigo-500" />
                  AI Tools
                </h3>
                <div className="flex flex-wrap gap-2">
                  {builder.tools.map((tool) => (
                    <span key={tool} className="bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs px-2.5 py-1 rounded-lg font-medium">
                      {tool}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </aside>

          {/* Main content */}
          <div className="lg:col-span-2 space-y-6">
            {builder.bio && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6">
                <h2 className="font-bold text-slate-900 text-lg mb-3">About</h2>
                <p className="text-slate-700 leading-relaxed">{builder.bio}</p>
              </div>
            )}

            {builder.skills.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6">
                <h2 className="font-bold text-slate-900 text-lg mb-4">Skills</h2>
                <div className="flex flex-wrap gap-2">
                  {builder.skills.map((skill) => (
                    <span key={skill} className="bg-slate-100 text-slate-700 text-sm px-3 py-1.5 rounded-lg font-medium">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-gradient-to-br from-indigo-50 to-violet-50 border border-indigo-200 rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-3">
                <Star size={16} className="text-amber-500 fill-amber-500" />
                <h2 className="font-bold text-slate-900 text-lg">
                  {builder.projects_shipped} projects shipped
                </h2>
              </div>
              <p className="text-slate-600 text-sm mb-4 leading-relaxed">
                {builder.full_name ?? "This builder"} has shipped{" "}
                <strong>{builder.projects_shipped}</strong> verified projects. On BuildMatch,
                proof of work replaces star ratings.
                {builder.portfolio_url && " Check their portfolio for live demos."}
                {builder.github_url && " Browse their GitHub for code quality."}
              </p>
              <div className="flex gap-3 flex-wrap">
                {builder.portfolio_url && (
                  <a href={builder.portfolio_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-white border border-indigo-200 text-indigo-700 text-sm font-semibold px-4 py-2 rounded-xl hover:bg-indigo-50 transition-colors">
                    <ExternalLink size={14} />
                    View portfolio
                  </a>
                )}
                {builder.github_url && (
                  <a href={builder.github_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-white border border-slate-200 text-slate-700 text-sm font-semibold px-4 py-2 rounded-xl hover:bg-slate-50 transition-colors">
                    <Github size={14} />
                    View GitHub
                  </a>
                )}
              </div>
            </div>

            {matchingProjects.length > 0 && (
              <div>
                <h2 className="font-bold text-slate-900 text-lg mb-4">
                  Open projects that match{" "}
                  {(builder.full_name ?? builder.username ?? "this builder")?.split(" ")[0]}&apos;s skills
                </h2>
                <div className="space-y-4">
                  {matchingProjects.map((project) => (
                    <ProjectCard key={project.id} project={project} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
