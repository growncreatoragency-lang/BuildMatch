"use client";

import { useState } from "react";
import { FileText, Sparkles, CheckCircle, Save, Loader2, ChevronRight } from "lucide-react";
import { ContractOpportunity, Profile, ProposalDraft } from "@/lib/types";
import { generateProposal } from "@/lib/ai-service";
import { createClient } from "@/lib/supabase";

interface Props {
  contract: ContractOpportunity;
  profile: Profile;
}

export default function ProposalGenerator({ contract, profile }: Props) {
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [proposal, setProposal] = useState<ProposalDraft | null>(null);
  const [saved, setSaved] = useState(false);

  const supabase = createClient();

  async function handleGenerate() {
    setGenerating(true);
    try {
      const draft = await generateProposal(contract, profile);
      setProposal(draft);
      setSaved(false);
    } catch (err) {
      console.error(err);
    } finally {
      setGenerating(false);
    }
  }

  async function handleSave() {
    if (!proposal) return;
    setSaving(true);
    try {
      const { error } = await supabase.from("saved_proposals").insert({
        user_id: profile.id,
        contract_id: contract.id,
        contract_title: contract.title,
        content: proposal,
      });
      if (!error) setSaved(true);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      {!proposal ? (
        <div className="bg-blue-50 border border-blue-100 rounded-2xl p-8 text-center">
          <div className="w-16 h-16 bg-blue-600 text-white rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Sparkles size={32} />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">Ready to win this contract?</h3>
          <p className="text-slate-600 mb-6 max-w-md mx-auto">
            Generate a full, professional proposal draft tailored to your business profile in seconds.
          </p>
          <button
            onClick={handleGenerate}
            disabled={generating}
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 py-4 rounded-xl transition-colors disabled:opacity-50"
          >
            {generating ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                Writing Proposal...
              </>
            ) : (
              <>
                <FileText size={20} />
                Generate Proposal Draft
              </>
            )}
          </button>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
            <div className="flex items-center gap-2">
              <FileText className="text-blue-600" size={20} />
              <h3 className="font-bold text-slate-900">AI-Generated Proposal Draft</h3>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleGenerate}
                disabled={generating}
                className="text-xs font-bold text-slate-600 hover:text-slate-900 px-3 py-2"
              >
                Regenerate
              </button>
              <button
                onClick={handleSave}
                disabled={saving || saved}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-colors ${
                  saved
                    ? "bg-green-50 text-green-700 border border-green-200"
                    : "bg-blue-600 text-white hover:bg-blue-700"
                }`}
              >
                {saving ? (
                  <Loader2 className="animate-spin" size={14} />
                ) : saved ? (
                  <CheckCircle size={14} />
                ) : (
                  <Save size={14} />
                )}
                {saved ? "Saved" : "Save Draft"}
              </button>
            </div>
          </div>

          <div className="p-8 space-y-8 max-h-[600px] overflow-y-auto">
            <section>
              <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">Executive Summary</h4>
              <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">{proposal.executiveSummary}</p>
            </section>

            <section>
              <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">Company Qualifications</h4>
              <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">{proposal.qualifications}</p>
            </section>

            <section>
              <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">Technical Approach</h4>
              <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">{proposal.technicalApproach}</p>
            </section>

            <section>
              <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">Why {profile.company_name}</h4>
              <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">{proposal.whyUs}</p>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
