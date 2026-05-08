"use client";

import { useTransition } from "react";
import { MessageSquare } from "lucide-react";
import { startConversation } from "@/lib/actions/messages";
import { cn } from "@/lib/utils";

interface Props {
  otherUserId: string;
  projectId?: string;
  variant?: "primary" | "secondary";
  className?: string;
}

export default function MessageButton({
  otherUserId,
  projectId,
  variant = "secondary",
  className,
}: Props) {
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    startTransition(() => startConversation(otherUserId, projectId));
  }

  return (
    <button
      onClick={handleClick}
      disabled={isPending}
      className={cn(
        "inline-flex items-center gap-2 font-semibold text-sm px-4 py-2 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed",
        variant === "primary"
          ? "bg-indigo-600 hover:bg-indigo-700 text-white"
          : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50",
        className
      )}
    >
      <MessageSquare size={15} />
      {isPending ? "Opening…" : "Message"}
    </button>
  );
}
