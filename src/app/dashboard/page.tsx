import Link from "next/link";
import { redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getCurrentProfile, getProjectsByPoster, getPitchesByBuilder, getProjects } from "@/lib/data";
import { formatBudget, timeAgo, daysUntil } from "@/lib/utils";
import {
  FolderOpen,
  Users,
  Plus,
  ArrowRight,
  Zap,
  Bell,
  CheckCircle,
  Clock,
  Briefcase,
} from "lucide-react";

export const metadata = { title: "Dashboard — BuildMatch" };

const PITCH_STATUS_CHIP: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  accepted: "bg-emerald-50 text-emerald-700 border-emerald-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
};

const PROJECT_STATUS_CHIP: Record<string, string> = {
  open: "bg-emerald-50 text-emerald-700 border-emerald-200",
  in_progress: "bg-blue-50 text-blue-700 border-blue-200",
  completed: "bg-slate-100 text-slate-600 border-slate-200",
};

export default async function DashboardPage() {
  const profile = await getCurrentProfile();

  if (!profile) {
    redirect("/auth/login");
  }

  if (!profile.onboarding_complete) {
    redirect("/onboarding");
  }

  const isPoster = profile.role === "poster";

  const [posterProjects, builderPitches, openProjects] = await Promise.all([
    isPoster ? getProjectsByPoster(profile.id) : Promise.resolve([]),
    !isPoster ? getPitchesByBuilder(profile.id) : Promise.resolve([]),
    !isPoster ? getProjects({ status: "open" }) : Promise.resolve([]),
  ]);

  const displayName = profile.full_name ?? profile.username ?? "there";

  // Compute profile completion % for builders
  let completionPct = 0;
  if (!isPoster) {
    const checks = [
      !!profile.bio,
      !!profile.github_url,
      !!profile.portfolio_url,
      profile.skills.length > 0,
      profile.tools.length > 0,
      !!profile.location,
    ];
    completionPct = Math.round((checks.filter(Boolean).length / checks.length) * 100);
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Welcome */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">
            Welcome back, {displayName}
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            {isPoster
              ? "Manage your projects and review pitches from builders."
              : "Track your pitches and find new projects to work on."}
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-6">

            {/* POSTER: My Projects */}
            {isPoster && (
              <div className="bg-white rounded-2xl border border-slate-200">
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                  <h2 className="font-semibold text-slate-900">Your projects</h2>
                  <Link href="/projects/new" className="text-xs text-indigo-600 font-medium hover:underline flex items-center gap-1">
                    <Plus size={12} /> New project
                  </Link>
                </div>

                {posterProjects.length === 0 ? (
                  <div className="text-center py-12">
                    <Briefcase className="h-8 w-8 text-slate-300 mx-auto mb-3" />
                    <p className="font-medium text-slate-700">No projects yet</p>
                    <p className="text-sm text-slate-500 mt-1">Post your first project and start getting pitches.</p>
                    <Link href="/projects/new" className="mt-4 inline-flex items-center gap-2 bg-indigo-600 text-white font-semibold px-4 py-2 rounded-xl hover:bg-indigo-700 transition-colors text-sm">
                      <Plus size={14} /> Post a project
                    </Link>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {posterProjects.map((project) => (
                      <Link key={project.id} href={`/projects/${project.id}`} className="flex items-center gap-4 px-6 py-4 hover:bg-slate-50 transition-colors group">
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-slate-900 group-hover:text-indigo-600 transition-colors text-sm line-clamp-1">
                            {project.title}
                          </p>
                          <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500">
                            <span>{project.pitch_count} pitch{project.pitch_count !== 1 ? "es" : ""}</span>
                            <span>·</span>
                            <span>{timeAgo(project.created_at)}</span>
                            {project.deadline && (
                              <>
                                <span>·</span>
                                <span className="flex items-center gap-1"><Clock size={10} />{daysUntil(project.deadline)}</span>
                              </>
                            )}
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-sm font-semibold text-slate-800 mb-1">{formatBudget(project.budget_min, project.budget_max)}</p>
                          <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${PROJECT_STATUS_CHIP[project.status]}`}>
                            {project.status === "in_progress" ? "In Progress" : project.status.charAt(0).toUpperCase() + project.status.slice(1)}
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* BUILDER: My Pitches */}
            {!isPoster && (
              <div className="bg-white rounded-2xl border border-slate-200">
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                  <h2 className="font-semibold text-slate-900">Your pitches</h2>
                  <Link href="/projects" className="text-xs text-indigo-600 font-medium hover:underline flex items-center gap-1">
                    Browse all <ArrowRight size={12} />
                  </Link>
                </div>

                {builderPitches.length === 0 ? (
                  <div className="text-center py-12">
                    <FolderOpen className="h-8 w-8 text-slate-300 mx-auto mb-3" />
                    <p className="font-medium text-slate-700">No pitches yet</p>
                    <p className="text-sm text-slate-500 mt-1">Browse open projects and send your first pitch.</p>
                    <Link href="/projects" className="mt-4 inline-flex items-center gap-2 bg-indigo-600 text-white font-semibold px-4 py-2 rounded-xl hover:bg-indigo-700 transition-colors text-sm">
                      Browse projects
                    </Link>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {builderPitches.map((pitch) => {
                      const project = pitch.project as { id: string; title: string; budget_min: number; budget_max: number; status: string } | undefined;
                      return (
                        <Link key={pitch.id} href={`/projects/${pitch.project_id}`} className="flex items-center gap-4 px-6 py-4 hover:bg-slate-50 transition-colors group">
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-slate-900 group-hover:text-indigo-600 transition-colors text-sm line-clamp-1">
                              {project?.title ?? "Project"}
                            </p>
                            <p className="text-xs text-slate-500 mt-0.5">
                              Submitted {timeAgo(pitch.created_at)}
                              {pitch.proposed_rate && ` · $${pitch.proposed_rate.toLocaleString()} proposed`}
                            </p>
                          </div>
                          <span className={`shrink-0 text-xs font-medium px-2.5 py-0.5 rounded-full border ${PITCH_STATUS_CHIP[pitch.status]}`}>
                            {pitch.status.charAt(0).toUpperCase() + pitch.status.slice(1)}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* BUILDER: Matching open projects */}
            {!isPoster && openProjects.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200">
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                  <h2 className="font-semibold text-slate-900">Projects matching your skills</h2>
                  <Link href="/projects" className="text-xs text-indigo-600 font-medium hover:underline flex items-center gap-1">
                    Browse all <ArrowRight size={12} />
                  </Link>
                </div>
                <div className="p-4 space-y-2">
                  {openProjects
                    .filter((p) => profile.skills.some((s) => p.skills_needed.includes(s)))
                    .slice(0, 5)
                    .map((project) => (
                      <Link key={project.id} href={`/projects/${project.id}`} className="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-50 transition-colors group">
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-slate-900 group-hover:text-indigo-600 transition-colors text-sm line-clamp-1">
                            {project.title}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {project.pitch_count} pitches · {timeAgo(project.created_at)}
                          </p>
                        </div>
                        <p className="text-sm font-semibold text-slate-800 shrink-0">
                          {formatBudget(project.budget_min, project.budget_max)}
                        </p>
                      </Link>
                    ))}
                </div>
              </div>
            )}
          </div>

          {/* Right sidebar */}
          <div className="space-y-5">
            {/* Quick actions */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5">
              <h3 className="font-semibold text-slate-900 mb-4">Quick actions</h3>
              <div className="space-y-2">
                {isPoster ? (
                  <>
                    <Link href="/projects/new" className="flex items-center gap-3 w-full bg-indigo-600 text-white font-semibold px-4 py-3 rounded-xl hover:bg-indigo-700 transition-colors text-sm">
                      <Plus size={16} /> Post a project
                    </Link>
                    <Link href="/builders" className="flex items-center gap-3 w-full border border-slate-200 text-slate-700 font-medium px-4 py-3 rounded-xl hover:bg-slate-50 transition-colors text-sm">
                      <Users size={16} /> Browse builders
                    </Link>
                  </>
                ) : (
                  <>
                    <Link href="/projects" className="flex items-center gap-3 w-full bg-indigo-600 text-white font-semibold px-4 py-3 rounded-xl hover:bg-indigo-700 transition-colors text-sm">
                      <FolderOpen size={16} /> Browse projects
                    </Link>
                    <Link href="/profile/edit" className="flex items-center gap-3 w-full border border-slate-200 text-slate-700 font-medium px-4 py-3 rounded-xl hover:bg-slate-50 transition-colors text-sm">
                      <Zap size={16} /> Edit my profile
                    </Link>
                  </>
                )}
                <Link href="/notifications" className="flex items-center gap-3 w-full border border-slate-200 text-slate-700 font-medium px-4 py-3 rounded-xl hover:bg-slate-50 transition-colors text-sm">
                  <Bell size={16} /> Notifications
                </Link>
              </div>
            </div>

            {/* Profile completion (builders only) */}
            {!isPoster && (
              <div className="bg-gradient-to-br from-indigo-50 to-violet-50 border border-indigo-200 rounded-2xl p-5">
                <h3 className="font-semibold text-slate-900 mb-1">Profile strength</h3>
                <p className="text-xs text-slate-500 mb-3">Profiles with demos get 3× more responses.</p>
                <div className="w-full bg-white rounded-full h-2 mb-2">
                  <div className="bg-indigo-500 h-2 rounded-full transition-all" style={{ width: `${completionPct}%` }} />
                </div>
                <p className="text-xs text-indigo-700 font-medium mb-3">{completionPct}% complete</p>
                <ul className="space-y-1.5 text-xs text-slate-600">
                  {[
                    { label: "Added bio", done: !!profile.bio },
                    { label: "Connected GitHub", done: !!profile.github_url },
                    { label: "Added portfolio URL", done: !!profile.portfolio_url },
                    { label: "Listed skills", done: profile.skills.length > 0 },
                    { label: "Added AI tools", done: profile.tools.length > 0 },
                  ].map((item) => (
                    <li key={item.label} className={`flex items-center gap-2 ${item.done ? "" : "text-slate-400"}`}>
                      {item.done ? (
                        <CheckCircle size={14} className="text-emerald-500 shrink-0" />
                      ) : (
                        <span className="w-3.5 h-3.5 rounded-full border-2 border-slate-300 shrink-0" />
                      )}
                      {item.label}
                    </li>
                  ))}
                </ul>
                {completionPct < 100 && (
                  <Link href="/profile/edit" className="mt-3 block text-center text-xs font-semibold text-indigo-600 hover:underline">
                    Complete your profile →
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
