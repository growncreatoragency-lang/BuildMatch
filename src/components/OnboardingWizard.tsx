"use client";

import { useState, useTransition } from "react";
import { Briefcase, Wrench, Plus, X } from "lucide-react";
import { completeOnboarding } from "@/lib/actions/profiles";
import type { Profile } from "@/lib/types";
import { VIBE_TOOLS } from "@/lib/types";

const POPULAR_SKILLS = [
  "React", "Next.js", "TypeScript", "Node.js", "Python", "Tailwind", "Supabase",
  "PostgreSQL", "React Native", "OpenAI", "LangChain", "Stripe", "Figma",
];

const STEPS = ["Role", "Profile", "Skills"] as const;

interface Props {
  profile: Profile;
}

export default function OnboardingWizard({ profile }: Props) {
  const [step, setStep] = useState(0);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [role, setRole] = useState<"builder" | "poster">(
    profile.role === "poster" ? "poster" : "builder"
  );
  const [fullName, setFullName] = useState(profile.full_name ?? "");
  const [username, setUsername] = useState(profile.username ?? "");
  const [bio, setBio] = useState(profile.bio ?? "");
  const [location, setLocation] = useState(profile.location ?? "");
  const [hourlyRate, setHourlyRate] = useState(profile.hourly_rate ? String(profile.hourly_rate) : "");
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

  function handleFinish() {
    setError(null);
    const formData = new FormData();
    formData.set("role", role);
    formData.set("full_name", fullName);
    formData.set("username", username);
    formData.set("bio", bio);
    formData.set("location", location);
    if (hourlyRate) formData.set("hourly_rate", hourlyRate);
    formData.set("skills", skills.join(","));
    formData.set("tools", tools.join(","));

    startTransition(async () => {
      const result = await completeOnboarding(formData);
      if (result?.error) setError(result.error);
      // On success, completeOnboarding redirects to /dashboard
    });
  }

  const progressPct = ((step + 1) / STEPS.length) * 100;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Progress */}
      <div className="w-full h-1 bg-slate-100">
        <div className="h-1 bg-indigo-500 transition-all duration-300" style={{ width: `${progressPct}%` }} />
      </div>

      <div className="p-8">
        {/* Step indicator */}
        <div className="flex items-center gap-2 mb-6">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                i < step ? "bg-indigo-600 text-white" : i === step ? "bg-indigo-100 text-indigo-700" : "bg-slate-100 text-slate-400"
              }`}>
                {i < step ? "✓" : i + 1}
              </div>
              <span className={`text-sm hidden sm:block ${i === step ? "text-slate-900 font-medium" : "text-slate-400"}`}>{s}</span>
              {i < STEPS.length - 1 && <div className="w-8 h-px bg-slate-200" />}
            </div>
          ))}
        </div>

        {error && (
          <div className="mb-5 bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-600">{error}</div>
        )}

        {/* Step 0: Role */}
        {step === 0 && (
          <div>
            <h2 className="text-xl font-bold text-slate-900 mb-1">I&apos;m here to…</h2>
            <p className="text-slate-500 text-sm mb-6">Choose how you want to use BuildMatch.</p>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setRole("poster")}
                className={`p-5 rounded-xl border-2 text-left transition-all ${
                  role === "poster" ? "border-indigo-600 bg-indigo-50" : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <Briefcase size={24} className={`mb-3 ${role === "poster" ? "text-indigo-600" : "text-slate-400"}`} />
                <p className="font-semibold text-slate-900">Post projects</p>
                <p className="text-xs text-slate-500 mt-1">I&apos;m a founder or PM looking to hire builders.</p>
              </button>
              <button
                type="button"
                onClick={() => setRole("builder")}
                className={`p-5 rounded-xl border-2 text-left transition-all ${
                  role === "builder" ? "border-indigo-600 bg-indigo-50" : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <Wrench size={24} className={`mb-3 ${role === "builder" ? "text-indigo-600" : "text-slate-400"}`} />
                <p className="font-semibold text-slate-900">Find projects</p>
                <p className="text-xs text-slate-500 mt-1">I&apos;m a builder looking for freelance work.</p>
              </button>
            </div>
          </div>
        )}

        {/* Step 1: Profile */}
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-slate-900 mb-1">Your profile</h2>
            <p className="text-slate-500 text-sm mb-2">This is how others will find and recognize you.</p>

            <div>
              <label htmlFor="onb-name" className="block text-sm font-medium text-slate-700 mb-1">Full name <span className="text-red-400">*</span></label>
              <input id="onb-name" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Alex Chen" className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>

            <div>
              <label htmlFor="onb-username" className="block text-sm font-medium text-slate-700 mb-1">Username <span className="text-red-400">*</span></label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">@</span>
                <input id="onb-username" value={username} onChange={(e) => setUsername(e.target.value.toLowerCase())} placeholder="alexchen" className="w-full pl-7 border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
            </div>

            <div>
              <label htmlFor="onb-bio" className="block text-sm font-medium text-slate-700 mb-1">Bio</label>
              <textarea id="onb-bio" value={bio} onChange={(e) => setBio(e.target.value)} rows={3} placeholder={role === "builder" ? "What you build and how you work." : "What kind of projects you post."} className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
            </div>

            <div>
              <label htmlFor="onb-location" className="block text-sm font-medium text-slate-700 mb-1">Location <span className="text-slate-400 font-normal">(optional)</span></label>
              <input id="onb-location" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="San Francisco, CA" className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>

            {role === "builder" && (
              <div>
                <label htmlFor="onb-rate" className="block text-sm font-medium text-slate-700 mb-1">Hourly rate ($) <span className="text-slate-400 font-normal">(optional)</span></label>
                <input id="onb-rate" type="number" value={hourlyRate} onChange={(e) => setHourlyRate(e.target.value)} min={1} placeholder="e.g. 95" className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
            )}
          </div>
        )}

        {/* Step 2: Skills + Tools (builders) or just finish (posters) */}
        {step === 2 && (
          <div className="space-y-6">
            {role === "builder" ? (
              <>
                <div>
                  <h2 className="text-xl font-bold text-slate-900 mb-1">Your skills</h2>
                  <p className="text-slate-500 text-sm mb-4">Add the technologies you work with.</p>
                  <div className="flex gap-2 mb-3">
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
                    <div className="flex flex-wrap gap-2 mb-3">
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
                  <div className="flex flex-wrap gap-1.5">
                    {POPULAR_SKILLS.filter((s) => !skills.includes(s)).map((s) => (
                      <button key={s} type="button" onClick={() => addSkill(s)} className="text-xs bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 px-2.5 py-1 rounded-lg transition-colors">
                        + {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-slate-900 mb-1">AI tools you use</h3>
                  <p className="text-slate-500 text-sm mb-3">Clients filter by this. Select all that apply.</p>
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
            ) : (
              <div>
                <h2 className="text-xl font-bold text-slate-900 mb-2">You&apos;re all set!</h2>
                <p className="text-slate-500 text-sm">Your account is ready. Post your first project to start getting pitches from builders.</p>
              </div>
            )}
          </div>
        )}

        {/* Nav buttons */}
        <div className="flex gap-3 mt-8">
          {step > 0 && (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="flex-1 border border-slate-300 text-slate-700 font-semibold py-3 rounded-xl hover:bg-slate-50 transition-colors"
            >
              Back
            </button>
          )}
          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={() => { setError(null); setStep((s) => s + 1); }}
              className="flex-1 bg-indigo-600 text-white font-semibold py-3 rounded-xl hover:bg-indigo-700 transition-colors"
            >
              Continue
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinish}
              disabled={isPending}
              className="flex-1 bg-indigo-600 text-white font-semibold py-3 rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isPending ? "Setting up…" : "Finish setup"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
