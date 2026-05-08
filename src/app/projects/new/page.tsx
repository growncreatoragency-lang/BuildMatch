"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { CATEGORIES } from "@/lib/constants";
import { ArrowLeft, Plus, X } from "lucide-react";
import { createProject } from "@/lib/actions/projects";

const POPULAR_SKILLS = [
  "React", "Next.js", "TypeScript", "Node.js", "Python", "Tailwind", "Supabase",
  "PostgreSQL", "MongoDB", "Firebase", "React Native", "Expo", "OpenAI",
  "LangChain", "Stripe", "GraphQL", "Docker", "AWS", "Figma", "Three.js",
];

export default function NewProjectPage() {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [skillInput, setSkillInput] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: CATEGORIES.filter((c) => c !== "All")[0],
    budget_min: "",
    budget_max: "",
    deadline: "",
  });

  function addSkill(skill: string) {
    const trimmed = skill.trim();
    if (trimmed && !skills.includes(trimmed)) {
      setSkills((prev) => [...prev, trimmed]);
    }
    setSkillInput("");
  }

  function removeSkill(skill: string) {
    setSkills((prev) => prev.filter((s) => s !== skill));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const formData = new FormData();
    formData.set("title", form.title);
    formData.set("description", form.description);
    formData.set("category", form.category);
    formData.set("budget_min", form.budget_min);
    formData.set("budget_max", form.budget_max);
    if (form.deadline) formData.set("deadline", form.deadline);
    formData.set("skills_needed", skills.join(","));

    startTransition(async () => {
      const result = await createProject(formData);
      if (result?.error) setError(result.error);
      // On success, createProject redirects to /projects/[id]?created=true
    });
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Link
          href="/projects"
          className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mb-6"
        >
          <ArrowLeft size={14} /> Back to projects
        </Link>

        <div className="bg-white rounded-2xl border border-slate-200 p-8">
          <h1 className="text-2xl font-bold text-slate-900 mb-1">Post a project</h1>
          <p className="text-slate-500 text-sm mb-8">Describe what you need. Good briefs get better pitches.</p>

          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title */}
            <div>
              <label htmlFor="title" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Project title <span className="text-red-400">*</span>
              </label>
              <input
                id="title"
                type="text"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                required
                placeholder="e.g. SaaS landing page with animations and waitlist"
                className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Category */}
            <div>
              <label htmlFor="category" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Category <span className="text-red-400">*</span>
              </label>
              <select
                id="category"
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              >
                {CATEGORIES.filter((c) => c !== "All").map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Description */}
            <div>
              <label htmlFor="description" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Description <span className="text-red-400">*</span>
              </label>
              <textarea
                id="description"
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                required
                rows={7}
                placeholder={`Describe what you need built. Include:\n• What the project does and who it's for\n• Must-have features for the MVP\n• Any existing code, design, or APIs to integrate\n• How success looks (what does "done" mean?)`}
                className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none leading-relaxed"
              />
              <p className={`text-xs mt-1 ${form.description.length < 20 ? "text-slate-400" : "text-emerald-600"}`}>
                {form.description.length} characters
              </p>
            </div>

            {/* Budget */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Budget range <span className="text-red-400">*</span>
              </label>
              <div className="grid grid-cols-2 gap-3">
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">$</span>
                  <input
                    type="number"
                    value={form.budget_min}
                    onChange={(e) => setForm((f) => ({ ...f, budget_min: e.target.value }))}
                    required
                    min={1}
                    placeholder="Min (e.g. 800)"
                    className="w-full pl-7 pr-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">$</span>
                  <input
                    type="number"
                    value={form.budget_max}
                    onChange={(e) => setForm((f) => ({ ...f, budget_max: e.target.value }))}
                    required
                    min={1}
                    placeholder="Max (e.g. 1500)"
                    className="w-full pl-7 pr-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
            </div>

            {/* Deadline */}
            <div>
              <label htmlFor="deadline" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Deadline <span className="text-slate-400 font-normal ml-1">(optional)</span>
              </label>
              <input
                id="deadline"
                type="date"
                value={form.deadline}
                onChange={(e) => setForm((f) => ({ ...f, deadline: e.target.value }))}
                min={new Date().toISOString().split("T")[0]}
                className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              />
            </div>

            {/* Skills */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Skills needed <span className="text-red-400">*</span>
              </label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addSkill(skillInput);
                    }
                  }}
                  placeholder="Type a skill and press Enter"
                  className="flex-1 px-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => addSkill(skillInput)}
                  className="px-4 py-3 bg-slate-100 rounded-xl text-slate-600 hover:bg-slate-200 transition-colors"
                >
                  <Plus size={16} />
                </button>
              </div>

              {skills.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {skills.map((skill) => (
                    <span key={skill} className="inline-flex items-center gap-1.5 bg-indigo-50 text-indigo-700 border border-indigo-200 text-sm px-2.5 py-1 rounded-lg font-medium">
                      {skill}
                      <button type="button" onClick={() => removeSkill(skill)} className="hover:text-indigo-900">
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <div>
                <p className="text-xs text-slate-400 mb-2">Popular:</p>
                <div className="flex flex-wrap gap-1.5">
                  {POPULAR_SKILLS.filter((s) => !skills.includes(s)).slice(0, 12).map((skill) => (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => addSkill(skill)}
                      className="text-xs bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 px-2.5 py-1 rounded-lg transition-colors"
                    >
                      + {skill}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isPending || skills.length === 0}
                className="w-full bg-indigo-600 text-white font-semibold py-3.5 rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-base"
              >
                {isPending ? "Posting…" : "Post project"}
              </button>
              <p className="text-xs text-center text-slate-400 mt-2">Free to post. Only pay when you hire.</p>
            </div>
          </form>
        </div>
      </div>

      <Footer />
    </div>
  );
}
