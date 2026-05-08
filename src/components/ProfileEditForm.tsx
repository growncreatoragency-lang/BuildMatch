"use client";

import { useState, useTransition } from "react";
import { CheckCircle, Plus, X } from "lucide-react";
import { updateProfile } from "@/lib/actions/profiles";
import type { Profile } from "@/lib/types";
import { VIBE_TOOLS } from "@/lib/types";

const POPULAR_SKILLS = [
  "React", "Next.js", "TypeScript", "Node.js", "Python", "Tailwind", "Supabase",
  "PostgreSQL", "React Native", "OpenAI", "LangChain", "Stripe", "GraphQL", "Docker",
];

interface Props {
  profile: Profile;
}

export default function ProfileEditForm({ profile }: Props) {
  const [isPending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [skills, setSkills] = useState<string[]>(profile.skills);
  const [tools, setTools] = useState<string[]>(profile.tools);
  const [skillInput, setSkillInput] = useState("");

  function addSkill(skill: string) {
    const trimmed = skill.trim();
    if (trimmed && !skills.includes(trimmed)) setSkills((p) => [...p, trimmed]);
    setSkillInput("");
  }

  function toggleTool(tool: string) {
    setTools((prev) =>
      prev.includes(tool) ? prev.filter((t) => t !== tool) : [...prev, tool]
    );
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaved(false);
    setError(null);
    const raw = new FormData(e.currentTarget);
    const formData = new FormData();
    for (const [k, v] of raw.entries()) formData.set(k, v);
    formData.set("skills", skills.join(","));
    formData.set("tools", tools.join(","));

    startTransition(async () => {
      const result = await updateProfile(formData);
      if (result.error) setError(result.error);
      else setSaved(true);
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-600">{error}</div>
      )}
      {saved && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 text-sm text-emerald-700 flex items-center gap-2">
          <CheckCircle size={16} />
          Profile saved.
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
        <h2 className="font-semibold text-slate-900">Basic info</h2>

        <div>
          <label htmlFor="full_name" className="block text-sm font-medium text-slate-700 mb-1">Full name</label>
          <input id="full_name" name="full_name" defaultValue={profile.full_name ?? ""} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>

        <div>
          <label htmlFor="username" className="block text-sm font-medium text-slate-700 mb-1">Username</label>
          <input id="username" name="username" defaultValue={profile.username ?? ""} placeholder="e.g. alexchen" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          <p className="text-xs text-slate-400 mt-1">Letters, numbers, hyphens, underscores — 3 to 30 characters.</p>
        </div>

        <div>
          <label htmlFor="bio" className="block text-sm font-medium text-slate-700 mb-1">Bio</label>
          <textarea id="bio" name="bio" defaultValue={profile.bio ?? ""} rows={4} placeholder="What you build, how you work, what you've shipped." className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
        </div>

        <div>
          <label htmlFor="location" className="block text-sm font-medium text-slate-700 mb-1">Location <span className="text-slate-400 font-normal">(optional)</span></label>
          <input id="location" name="location" defaultValue={profile.location ?? ""} placeholder="e.g. San Francisco, CA" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>

        {profile.role === "builder" && (
          <div>
            <label htmlFor="hourly_rate" className="block text-sm font-medium text-slate-700 mb-1">Hourly rate ($)</label>
            <input id="hourly_rate" name="hourly_rate" type="number" min={1} defaultValue={profile.hourly_rate ?? ""} placeholder="e.g. 95" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
        <h2 className="font-semibold text-slate-900">Links</h2>

        <div>
          <label htmlFor="github_url" className="block text-sm font-medium text-slate-700 mb-1">GitHub URL</label>
          <input id="github_url" name="github_url" type="url" defaultValue={profile.github_url ?? ""} placeholder="https://github.com/yourusername" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>

        {profile.role === "builder" && (
          <div>
            <label htmlFor="portfolio_url" className="block text-sm font-medium text-slate-700 mb-1">Portfolio URL</label>
            <input id="portfolio_url" name="portfolio_url" type="url" defaultValue={profile.portfolio_url ?? ""} placeholder="https://yourportfolio.com" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
        )}
      </div>

      {profile.role === "builder" && (
        <>
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="font-semibold text-slate-900">Skills</h2>
            <div className="flex gap-2">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addSkill(skillInput); } }}
                placeholder="Type a skill and press Enter"
                className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button type="button" onClick={() => addSkill(skillInput)} className="px-3 py-2 bg-slate-100 rounded-lg text-slate-600 hover:bg-slate-200 transition-colors">
                <Plus size={16} />
              </button>
            </div>
            {skills.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <span key={skill} className="inline-flex items-center gap-1.5 bg-indigo-50 text-indigo-700 border border-indigo-200 text-sm px-2.5 py-1 rounded-lg font-medium">
                    {skill}
                    <button type="button" onClick={() => setSkills((p) => p.filter((s) => s !== skill))} className="hover:text-indigo-900">
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
            )}
            <div>
              <p className="text-xs text-slate-400 mb-2">Popular:</p>
              <div className="flex flex-wrap gap-1.5">
                {POPULAR_SKILLS.filter((s) => !skills.includes(s)).map((s) => (
                  <button key={s} type="button" onClick={() => addSkill(s)} className="text-xs bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 px-2.5 py-1 rounded-lg transition-colors">
                    + {s}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="font-semibold text-slate-900">AI Tools you use</h2>
            <div className="flex flex-wrap gap-2">
              {VIBE_TOOLS.map((tool) => (
                <button
                  key={tool}
                  type="button"
                  onClick={() => toggleTool(tool)}
                  className={`text-sm px-3 py-1.5 rounded-lg border font-medium transition-colors ${
                    tools.includes(tool)
                      ? "bg-indigo-600 text-white border-indigo-600"
                      : "bg-white text-slate-600 border-slate-300 hover:border-indigo-400"
                  }`}
                >
                  {tool}
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="w-full bg-indigo-600 text-white font-semibold py-3 rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isPending ? "Saving…" : "Save profile"}
      </button>
    </form>
  );
}
