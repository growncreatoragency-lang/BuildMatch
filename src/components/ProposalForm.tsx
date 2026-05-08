"use client";

import { useState, useTransition } from "react";
import { CheckCircle } from "lucide-react";
import { submitPitch } from "@/lib/actions/pitches";

interface Props {
  projectId: string;
  alreadyApplied?: boolean;
}

export default function ProposalForm({ projectId, alreadyApplied }: Props) {
  const [message, setMessage] = useState("");
  const [rate, setRate] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  if (alreadyApplied) {
    return (
      <div className="text-center py-6">
        <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-3">
          <CheckCircle size={24} className="text-indigo-600" />
        </div>
        <h3 className="font-semibold text-slate-900 mb-1">You&apos;ve already applied</h3>
        <p className="text-sm text-slate-500">
          Your pitch is under review. The client will reach out if interested.
        </p>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="text-center py-6">
        <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3">
          <CheckCircle size={24} className="text-emerald-600" />
        </div>
        <h3 className="font-semibold text-slate-900 mb-1">Pitch submitted!</h3>
        <p className="text-sm text-slate-500">
          The client will review your pitch and reach out if interested.
        </p>
      </div>
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const formData = new FormData();
    formData.set("project_id", projectId);
    formData.set("message", message);
    if (rate) formData.set("proposed_rate", rate);

    startTransition(async () => {
      const result = await submitPitch(formData);
      if (result.error) {
        setError(result.error);
      } else {
        setSubmitted(true);
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <div>
        <label htmlFor="pitch-rate" className="block text-sm font-medium text-slate-700 mb-1.5">
          Proposed rate (total or per hour)
          <span className="text-slate-400 font-normal ml-1">(optional)</span>
        </label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">$</span>
          <input
            id="pitch-rate"
            type="number"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            min={1}
            placeholder="e.g. 950"
            className="w-full pl-7 pr-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      <div>
        <label htmlFor="pitch-message" className="block text-sm font-medium text-slate-700 mb-1.5">
          Your pitch
          <span className="text-slate-400 font-normal ml-2">— Show relevant shipped work, not just skills</span>
        </label>
        <textarea
          id="pitch-message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          rows={6}
          minLength={50}
          placeholder="Tell the client why you're the right builder. Link to a demo or repo similar to what they need. Be specific about how you'd approach this project."
          className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none leading-relaxed"
        />
        <p className={`text-xs mt-1 ${message.length < 50 ? "text-slate-400" : "text-emerald-600"}`}>
          {message.length} / 50 min characters
        </p>
      </div>

      <div className="bg-indigo-50 border border-indigo-100 rounded-xl px-4 py-3 text-xs text-indigo-700">
        <strong>Tip:</strong> Pitches with a link to a live demo or relevant GitHub repo get{" "}
        <strong>3× more responses</strong> than generic ones.
      </div>

      <button
        type="submit"
        disabled={isPending || message.length < 50}
        className="w-full bg-indigo-600 text-white font-semibold py-3 rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isPending ? "Submitting…" : "Submit pitch"}
      </button>

      <p className="text-xs text-center text-slate-400">
        Pitches are free. No featured placement fees.
      </p>
    </form>
  );
}
