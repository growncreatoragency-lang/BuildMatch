"use client";

import { useState, useTransition } from "react";
import { Building2, FileText, Plus, X, Shield } from "lucide-react";
import { completeOnboarding } from "@/lib/actions/profiles";
import type { Profile } from "@/lib/types";
import { CERTIFICATIONS } from "@/lib/types";

const POPULAR_NAICS = [
  { code: "541511", label: "Custom Computer Programming" },
  { code: "541512", label: "Computer Systems Design" },
  { code: "541513", label: "Computer Facilities Management" },
  { code: "541330", label: "Engineering Services" },
  { code: "541611", label: "Admin & General Management Consulting" },
  { code: "561210", label: "Facilities Support Services" },
];

const STEPS = ["Company", "Details", "Expertise"] as const;

interface Props {
  profile: Profile;
}

export default function OnboardingWizard({ profile }: Props) {
  const [step, setStep] = useState(0);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [fullName, setFullName] = useState(profile.full_name ?? "");
  const [companyName, setCompanyName] = useState(profile.company_name ?? "");
  const [username, setUsername] = useState(profile.username ?? "");
  const [bio, setBio] = useState(profile.bio ?? "");
  const [location, setLocation] = useState(profile.location ?? "");

  const [naicsCodes, setNaicsCodes] = useState<string[]>(profile.naics_codes || []);
  const [certifications, setCertifications] = useState<string[]>(profile.certifications || []);
  const [naicsInput, setNaicsInput] = useState("");

  function addNaics(code: string) {
    const trimmed = code.trim();
    if (trimmed && !naicsCodes.includes(trimmed)) setNaicsCodes((p) => [...p, trimmed]);
    setNaicsInput("");
  }

  function toggleCert(cert: string) {
    setCertifications((prev) =>
      prev.includes(cert) ? prev.filter((c) => c !== cert) : [...prev, cert]
    );
  }

  function handleFinish() {
    setError(null);
    const formData = new FormData();
    formData.set("full_name", fullName);
    formData.set("company_name", companyName);
    formData.set("username", username);
    formData.set("bio", bio);
    formData.set("location", location);
    formData.set("naics_codes", naicsCodes.join(","));
    formData.set("certifications", certifications.join(","));

    startTransition(async () => {
      const result = await completeOnboarding(formData);
      if (result?.error) setError(result.error);
    });
  }

  const progressPct = ((step + 1) / STEPS.length) * 100;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Progress */}
      <div className="w-full h-1 bg-slate-100">
        <div className="h-1 bg-blue-600 transition-all duration-300" style={{ width: `${progressPct}%` }} />
      </div>

      <div className="p-8">
        {/* Step indicator */}
        <div className="flex items-center gap-2 mb-6">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                i < step ? "bg-blue-600 text-white" : i === step ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-400"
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

        {/* Step 0: Company Info */}
        {step === 0 && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-slate-900 mb-1">Company Information</h2>
            <p className="text-slate-500 text-sm mb-6">Tell us about your small business.</p>

            <div>
              <label htmlFor="onb-company" className="block text-sm font-medium text-slate-700 mb-1">Company Name <span className="text-red-400">*</span></label>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input id="onb-company" value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Acme Government Solutions" className="w-full pl-10 border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>

            <div>
              <label htmlFor="onb-name" className="block text-sm font-medium text-slate-700 mb-1">Your Full Name <span className="text-red-400">*</span></label>
              <input id="onb-name" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Jane Doe" className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>

            <div>
              <label htmlFor="onb-username" className="block text-sm font-medium text-slate-700 mb-1">Public Handle <span className="text-red-400">*</span></label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">@</span>
                <input id="onb-username" value={username} onChange={(e) => setUsername(e.target.value.toLowerCase())} placeholder="acme_gov" className="w-full pl-7 border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>
          </div>
        )}

        {/* Step 1: Details */}
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-slate-900 mb-1">Business Details</h2>
            <p className="text-slate-500 text-sm mb-2">Help us tailor your contract matches.</p>

            <div>
              <label htmlFor="onb-bio" className="block text-sm font-medium text-slate-700 mb-1">Business Description</label>
              <textarea id="onb-bio" value={bio} onChange={(e) => setBio(e.target.value)} rows={3} placeholder="Specializing in cybersecurity and cloud infrastructure for federal agencies." className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
            </div>

            <div>
              <label htmlFor="onb-location" className="block text-sm font-medium text-slate-700 mb-1">Location <span className="text-slate-400 font-normal">(optional)</span></label>
              <input id="onb-location" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Arlington, VA" className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>
        )}

        {/* Step 2: NAICS + Certs */}
        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900 mb-1">Expertise & Certifications</h2>
              <p className="text-slate-500 text-sm mb-4">Add your NAICS codes and business certifications.</p>

              <label className="block text-sm font-medium text-slate-700 mb-1">NAICS Codes</label>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={naicsInput}
                  onChange={(e) => setNaicsInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addNaics(naicsInput); } }}
                  placeholder="e.g. 541511"
                  className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button type="button" onClick={() => addNaics(naicsInput)} className="px-3 py-2 bg-slate-100 rounded-lg text-slate-600 hover:bg-slate-200 transition-colors">
                  <Plus size={16} />
                </button>
              </div>

              {naicsCodes.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {naicsCodes.map((code) => (
                    <span key={code} className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-700 border border-blue-200 text-sm px-2.5 py-1 rounded-lg font-medium">
                      {code}
                      <button type="button" onClick={() => setNaicsCodes((p) => p.filter((c) => c !== code))} className="hover:text-blue-900">
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2 mb-4">
                {POPULAR_NAICS.filter((n) => !naicsCodes.includes(n.code)).map((n) => (
                  <button key={n.code} type="button" onClick={() => addNaics(n.code)} className="text-left text-xs bg-slate-50 border border-slate-200 text-slate-600 hover:bg-blue-50 hover:text-blue-600 px-2.5 py-1.5 rounded-lg transition-colors">
                    <span className="font-bold">{n.code}</span> - {n.label}
                  </button>
                ))}
              </div>

              <label className="block text-sm font-medium text-slate-700 mb-1">Certifications</label>
              <div className="flex flex-wrap gap-2">
                {CERTIFICATIONS.map((cert) => (
                  <button
                    key={cert}
                    type="button"
                    onClick={() => toggleCert(cert)}
                    className={`text-xs px-2.5 py-1.5 rounded-lg border font-medium transition-colors ${
                      certifications.includes(cert)
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-white text-slate-600 border-slate-300 hover:border-blue-400"
                    }`}
                  >
                    {cert}
                  </button>
                ))}
              </div>
            </div>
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
              className="flex-1 bg-blue-600 text-white font-semibold py-3 rounded-xl hover:bg-blue-700 transition-colors"
            >
              Continue
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinish}
              disabled={isPending}
              className="flex-1 bg-blue-600 text-white font-semibold py-3 rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isPending ? "Setting up…" : "Find Contracts"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
