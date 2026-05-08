"use client";

import { useTransition } from "react";
import { CheckCheck } from "lucide-react";
import { markAllNotificationsRead } from "@/lib/actions/notifications";

export default function MarkAllReadButton() {
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    startTransition(async () => {
      await markAllNotificationsRead();
    });
  }

  return (
    <button
      onClick={handleClick}
      disabled={isPending}
      className="inline-flex items-center gap-1.5 text-sm text-indigo-600 font-medium hover:text-indigo-800 disabled:opacity-50 transition-colors"
    >
      <CheckCheck size={15} />
      {isPending ? "Marking…" : "Mark all read"}
    </button>
  );
}
