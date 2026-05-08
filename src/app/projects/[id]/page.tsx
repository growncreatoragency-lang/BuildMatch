import { notFound } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getProject, getPitchesForProject, getProjects, getPitchByBuilderAndProject } from "@/lib/data";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { formatBudget, timeAgo, daysUntil } from "@/lib/utils";
import { Calendar, Clock, Users, DollarSign, ArrowLeft, Send, CheckCircle, XCircle } from "lucide-react";
import ProposalForm from "@/components/ProposalForm";
import PitchActions from "@/components/PitchActions";

interface Props {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const project = await getProject(id);
  return { title: project ? `${project.title} — BuildMatch` : "Project Not Found" };
}

export default async function ProjectDetailPage({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = await searchParams;
  const justCreated = sp.created === "true";

  const [project, pitches] = await Promise.all([
    getProject(id),
    getPitchesForProject(id),
  ]);

  if (!project) notFound();

  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();

  const isOwner = user?.id === project.poster_id;
  const currentUserPitch = user && !isOwner
    ? await getPitchByBuilderAndProject(user.id, id)
    : null;

  const similarProjects = await getProjects({ skills: project.skills_needed.slice(0, 2) });
  const filtered = similarProjects.filter((p) => p.id !== project.id).slice(0, 3);

  const STATUS_LABEL: Record<string, string> = {
    open: "Open for pitches",
    in_progress: "In Progress",
    completed: "Completed",
  };

  const STATUS_COLORS: Record<string, string> = {
    open: "bg-emerald-50 text-emerald-700 border-emerald-200",
    in_progress: "bg-blue-50 text-blue-700 border-blue-200",
    completed: "bg-slate-100 text-slate-600 border-slate-200",
  };

  const PITCH_STATUS_CHIP: Record<string, string> = {
    pending: "bg-amber-50 text-amber-700 border-amber-200",
    accepted: "bg-emerald-50 text-emerald-700 border-emerald-200",
    rejected: "bg-red-50 text-red-700 border-red-200",
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link
          href="/projects"
          className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mb-6"
        >
          <ArrowLeft size={14} /> Back to projects
        </Link>

        {justCreated && (
          <div className="mb-6 bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center gap-3">
            <CheckCircle size={20} className="text-emerald-600 shrink-0" />
            <div>
              <p className="font-semibold text-emerald-800">Your project is live!</p>
              <p className="text-sm text-emerald-700">Builders are browsing now. You&apos;ll get notified when pitches come in.</p>
            </div>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main */}
          <div className="lg:col-span-2 space-y-6">
            {/* Header card */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <div className="flex items-start gap-3 mb-4">
                <span className={`shrink-0 text-xs font-medium px-2.5 py-1 rounded-full border ${STATUS_COLORS[project.status]}`}>
                  {STATUS_LABEL[project.status]}
                </span>
                {project.category && (
                  <span className="text-xs text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full">
                    {project.category}
                  </span>
                )}
              </div>

              <h1 className="text-2xl font-bold text-slate-900 mb-2">{project.title}</h1>
              <p className="text-sm text-slate-500 mb-5">Posted {timeAgo(project.created_at)}</p>

              <p className="text-slate-700 leading-relaxed whitespace-pre-line">{project.description}</p>

              <div className="mt-5">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Skills needed</p>
                <div className="flex flex-wrap gap-2">
                  {project.skills_needed.map((skill) => (
                    <span key={skill} className="bg-indigo-50 text-indigo-700 border border-indigo-200 text-sm px-3 py-1 rounded-lg font-medium">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Pitch submission (builders only, project open) */}
            {project.status === "open" && !isOwner && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6">
                <div className="flex items-center gap-2 mb-5">
                  <Send size={18} className="text-indigo-500" />
                  <h2 className="font-semibold text-slate-900 text-lg">Submit a pitch</h2>
                </div>
                {!user ? (
                  <div className="text-center py-4">
                    <p className="text-slate-500 text-sm mb-3">Sign in to submit a pitch.</p>
                    <Link href="/auth/login" className="bg-indigo-600 text-white font-semibold px-5 py-2 rounded-xl hover:bg-indigo-700 transition-colors text-sm">
                      Sign in
                    </Link>
                  </div>
                ) : (
                  <ProposalForm projectId={project.id} alreadyApplied={!!currentUserPitch} />
                )}
              </div>
            )}

            {/* Pitches — visible to project owner */}
            {isOwner && (
              <div className="bg-white rounded-2xl border border-slate-200">
                <div className="px-6 py-4 border-b border-slate-100">
                  <h2 className="font-semibold text-slate-900 text-lg">
                    Pitches received ({pitches.length})
                  </h2>
                </div>
                {pitches.length === 0 ? (
                  <div className="text-center py-12 text-slate-400">
                    <Users size={32} className="mx-auto mb-3 text-slate-300" />
                    <p className="font-medium">No pitches yet</p>
                    <p className="text-sm mt-1">Builders typically apply within 24–48 hours.</p>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {pitches.map((pitch) => (
                      <div key={pitch.id} className="p-6">
                        <div className="flex items-start gap-4">
                          {pitch.builder?.avatar_url ? (
                            <img
                              src={pitch.builder.avatar_url}
                              alt={pitch.builder.full_name ?? "Builder"}
                              className="w-11 h-11 rounded-full bg-indigo-100 shrink-0 object-cover"
                            />
                          ) : (
                            <div className="w-11 h-11 rounded-full bg-indigo-100 shrink-0 flex items-center justify-center text-indigo-600 font-bold text-lg">
                              {(pitch.builder?.full_name ?? "B")[0]}
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <div>
                                <Link href={`/builders/${pitch.builder_id}`} className="font-semibold text-slate-900 hover:text-indigo-600 transition-colors">
                                  {pitch.builder?.full_name ?? "Builder"}
                                </Link>
                                {pitch.proposed_rate && (
                                  <span className="ml-2 text-sm text-slate-500">${pitch.proposed_rate.toLocaleString()}</span>
                                )}
                              </div>
                              <span className={`shrink-0 text-xs font-medium px-2.5 py-0.5 rounded-full border ${PITCH_STATUS_CHIP[pitch.status]}`}>
                                {pitch.status.charAt(0).toUpperCase() + pitch.status.slice(1)}
                              </span>
                            </div>

                            {pitch.builder?.skills && pitch.builder.skills.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 mb-3">
                                {pitch.builder.skills.slice(0, 5).map((s) => (
                                  <span key={s} className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md">{s}</span>
                                ))}
                              </div>
                            )}

                            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{pitch.message}</p>
                            <p className="text-xs text-slate-400 mt-2">{timeAgo(pitch.created_at)}</p>

                            {pitch.status === "pending" && project.status === "open" && (
                              <PitchActions pitchId={pitch.id} />
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Similar projects */}
            {filtered.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 p-5">
                <h3 className="font-semibold text-slate-900 mb-3">Similar projects</h3>
                <div className="space-y-3">
                  {filtered.map((p) => (
                    <Link key={p.id} href={`/projects/${p.id}`} className="block hover:bg-slate-50 -mx-1 px-1 py-2 rounded-lg transition-colors">
                      <p className="text-sm font-medium text-slate-800 hover:text-indigo-600 transition-colors line-clamp-2 mb-1">{p.title}</p>
                      <p className="text-xs text-slate-500">{formatBudget(p.budget_min, p.budget_max)}</p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-5">
              <h3 className="font-semibold text-slate-900 mb-4">Project details</h3>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <DollarSign size={18} className="text-emerald-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-slate-500">Budget</p>
                    <p className="font-semibold text-slate-900">{formatBudget(project.budget_min, project.budget_max)}</p>
                  </div>
                </div>
                {project.deadline && (
                  <div className="flex items-start gap-3">
                    <Calendar size={18} className="text-blue-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs text-slate-500">Deadline</p>
                      <p className="font-semibold text-slate-900">{daysUntil(project.deadline)}</p>
                      <p className="text-xs text-slate-400">
                        {new Date(project.deadline).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
                      </p>
                    </div>
                  </div>
                )}
                <div className="flex items-start gap-3">
                  <Clock size={18} className="text-slate-400 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-slate-500">Posted</p>
                    <p className="font-semibold text-slate-900">{timeAgo(project.created_at)}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Users size={18} className="text-violet-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-slate-500">Pitches</p>
                    <p className="font-semibold text-slate-900">{project.pitch_count}</p>
                  </div>
                </div>
              </div>
            </div>

            {project.poster && (
              <div className="bg-white rounded-2xl border border-slate-200 p-5">
                <h3 className="font-semibold text-slate-900 mb-3 text-sm">Posted by</h3>
                <div className="flex items-center gap-3">
                  {project.poster.avatar_url ? (
                    <img src={project.poster.avatar_url} alt={project.poster.full_name ?? ""} className="w-9 h-9 rounded-full bg-slate-100 object-cover" />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
                      {(project.poster.full_name ?? "C")[0]}
                    </div>
                  )}
                  <div>
                    <p className="font-medium text-slate-900 text-sm">{project.poster.full_name ?? project.poster.username ?? "Client"}</p>
                  </div>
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
