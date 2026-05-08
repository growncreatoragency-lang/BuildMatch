import Link from "next/link";
import { Clock, Users, Tag } from "lucide-react";
import type { Project } from "@/lib/types";
import { formatBudget, timeAgo, daysUntil } from "@/lib/utils";

interface Props {
  project: Project;
}

const STATUS_COLORS = {
  open: "bg-emerald-50 text-emerald-700 border-emerald-200",
  in_progress: "bg-blue-50 text-blue-700 border-blue-200",
  completed: "bg-slate-100 text-slate-600 border-slate-200",
};

export default function ProjectCard({ project }: Props) {
  return (
    <Link href={`/projects/${project.id}`}>
      <div className="bg-white border border-slate-200 rounded-xl p-5 hover:border-indigo-300 hover:shadow-md transition-all group cursor-pointer">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <h3 className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors leading-snug line-clamp-2">
            {project.title}
          </h3>
          <span
            className={`shrink-0 text-xs font-medium px-2 py-0.5 rounded-full border ${STATUS_COLORS[project.status]}`}
          >
            {project.status === "in_progress" ? "In Progress" : project.status.charAt(0).toUpperCase() + project.status.slice(1)}
          </span>
        </div>

        {/* Description */}
        <p className="text-sm text-slate-500 line-clamp-2 mb-4 leading-relaxed">
          {project.description}
        </p>

        {/* Skills */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {project.skills_needed.slice(0, 4).map((skill) => (
            <span
              key={skill}
              className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-medium"
            >
              {skill}
            </span>
          ))}
          {project.skills_needed.length > 4 && (
            <span className="text-xs text-slate-400">+{project.skills_needed.length - 4}</span>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between text-xs text-slate-500 pt-3 border-t border-slate-100">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-slate-800 text-sm">
              {formatBudget(project.budget_min, project.budget_max)}
            </span>
            {project.pitch_count !== undefined && (
              <span className="flex items-center gap-1">
                <Users size={12} />
                {project.pitch_count} pitches
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            {project.deadline && (
              <span className="flex items-center gap-1">
                <Clock size={12} />
                {daysUntil(project.deadline)}
              </span>
            )}
            <span className="flex items-center gap-1">
              <Tag size={12} />
              {timeAgo(project.created_at)}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
