import Link from "next/link";
import { Star, MapPin, Zap } from "lucide-react";
import type { Profile } from "@/lib/types";

interface Props {
  builder: Profile;
}

export default function BuilderCard({ builder }: Props) {
  const initials = (builder.full_name ?? builder.username ?? "B")[0].toUpperCase();

  return (
    <Link href={`/builders/${builder.id}`}>
      <div className="bg-white border border-slate-200 rounded-xl p-5 hover:border-indigo-300 hover:shadow-md transition-all group cursor-pointer h-full flex flex-col">
        {/* Avatar + name */}
        <div className="flex items-start gap-3 mb-3">
          <div className="relative w-12 h-12 rounded-full overflow-hidden bg-indigo-100 shrink-0 flex items-center justify-center">
            {builder.avatar_url ? (
              <img src={builder.avatar_url} alt={builder.full_name ?? "Builder"} className="w-full h-full object-cover" />
            ) : (
              <span className="text-indigo-600 font-bold text-lg">{initials}</span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors truncate">
              {builder.full_name ?? builder.username ?? "Builder"}
            </h3>
            {builder.location && (
              <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                <MapPin size={10} />
                {builder.location}
              </p>
            )}
          </div>
          {builder.hourly_rate && (
            <div className="ml-auto text-right shrink-0">
              <p className="font-semibold text-slate-900">${builder.hourly_rate}/hr</p>
            </div>
          )}
        </div>

        {/* Bio */}
        {builder.bio && (
          <p className="text-sm text-slate-500 line-clamp-2 mb-3 leading-relaxed">
            {builder.bio}
          </p>
        )}

        {/* AI Tools */}
        {builder.tools.length > 0 && (
          <div className="flex items-center gap-1.5 mb-3">
            <Zap size={12} className="text-indigo-500 shrink-0" />
            <div className="flex flex-wrap gap-1">
              {builder.tools.slice(0, 3).map((tool) => (
                <span key={tool} className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-md font-medium">
                  {tool}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Skills */}
        {builder.skills.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {builder.skills.slice(0, 4).map((skill) => (
              <span key={skill} className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md">
                {skill}
              </span>
            ))}
            {builder.skills.length > 4 && (
              <span className="text-xs text-slate-400">+{builder.skills.length - 4}</span>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs text-slate-500 mt-auto">
          <div className="flex items-center gap-1">
            <Star size={12} className="text-amber-400 fill-amber-400" />
            <span className="font-medium text-slate-700">{builder.projects_shipped} shipped</span>
          </div>
          {builder.portfolio_url && (
            <span className="text-indigo-500 font-medium">Portfolio →</span>
          )}
        </div>
      </div>
    </Link>
  );
}
