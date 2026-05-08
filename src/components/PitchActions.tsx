"use client";

import { useState, useTransition } from "react";
import { CheckCircle, XCircle } from "lucide-react";
import { acceptPitch, rejectPitch } from "@/lib/actions/pitches";

interface Props {
  pitchId: string;
}

export default function PitchActions({ pitchId }: Props) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<"accepted" | "rejected" | null>(null);

  function handleAccept() {
    setError(null);
    startTransition(async () => {
      const result = await acceptPitch(pitchId);
      if (result.error) setError(result.error);
      else setDone("accepted");
    });
  }

  function handleReject() {
    setError(null);
    startTransition(async () => {
      const result = await rejectPitch(pitchId);
      if (result.error) setError(result.error);
      else setDone("rejected");
    });
  }

  if (done === "accepted") {
    return (
      <div className="mt-3 flex items-center gap-2 text-sm text-emerald-600 font-medium">
        <CheckCircle size={16} />
        Accepted — project is now in progress.
      </div>
    );
  }

  if (done === "rejected") {
    return (
      <p className="mt-3 text-sm text-slate-400">Pitch rejected.</p>
    );
  }

  return (
    <div className="mt-4 space-y-2">
      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</p>
      )}
      <div className="flex gap-2">
        <button
          onClick={handleAccept}
          disabled={isPending}
          className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <CheckCircle size={15} />
          {isPending ? "Updating…" : "Accept"}
        </button>
        <button
          onClick={handleReject}
          disabled={isPending}
          className="flex items-center gap-1.5 border border-red-200 text-red-600 hover:bg-red-50 text-sm font-semibold px-4 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <XCircle size={15} />
          Decline
        </button>
      </div>
    </div>
  );
}
