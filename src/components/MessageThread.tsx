"use client";

import { useState, useEffect, useRef, useTransition } from "react";
import { createClient } from "@/lib/supabase";
import { sendMessage, markMessagesRead } from "@/lib/actions/messages";
import type { Message, Profile } from "@/lib/types";
import { Send } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  conversationId: string;
  currentUserId: string;
  initialMessages: Message[];
  otherParticipant: Pick<Profile, "id" | "full_name" | "avatar_url" | "username"> | null;
}

function formatTime(dateStr: string): string {
  return new Date(dateStr).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString([], { month: "short", day: "numeric" });
}

function shouldShowDateDivider(current: Message, prev: Message | undefined): boolean {
  if (!prev) return true;
  return new Date(current.created_at).toDateString() !== new Date(prev.created_at).toDateString();
}

export default function MessageThread({
  conversationId,
  currentUserId,
  initialMessages,
  otherParticipant,
}: Props) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const supabase = createClient();

  // Scroll to bottom whenever messages change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Realtime subscription
  useEffect(() => {
    const channel = supabase
      .channel(`messages:${conversationId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${conversationId}`,
        },
        async (payload) => {
          const newMsg = payload.new as Message;
          // Avoid duplicate from optimistic update
          setMessages((prev) => {
            if (prev.some((m) => m.id === newMsg.id)) return prev;
            return [...prev, newMsg];
          });
          // Mark as read if from other person
          if (newMsg.sender_id !== currentUserId) {
            await markMessagesRead(conversationId);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [conversationId, currentUserId]);

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  function handleSend() {
    const trimmed = text.trim();
    if (!trimmed || isPending) return;
    setError(null);

    // Optimistic update
    const optimistic: Message = {
      id: `optimistic-${Date.now()}`,
      conversation_id: conversationId,
      sender_id: currentUserId,
      content: trimmed,
      read_at: null,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimistic]);
    setText("");

    startTransition(async () => {
      const result = await sendMessage(conversationId, trimmed);
      if ("error" in result) {
        // Roll back optimistic update
        setMessages((prev) => prev.filter((m) => m.id !== optimistic.id));
        setError(result.error);
        setText(trimmed);
      }
    });
  }

  const otherInitials = (
    (otherParticipant?.full_name ?? otherParticipant?.username ?? "?")[0] ?? "?"
  ).toUpperCase();

  return (
    <div className="flex flex-col flex-1 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Message list */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1 min-h-0 max-h-[60vh]">
        {messages.length === 0 && (
          <div className="flex items-center justify-center h-full">
            <p className="text-slate-400 text-sm">Send the first message</p>
          </div>
        )}

        {messages.map((msg, i) => {
          const isMe = msg.sender_id === currentUserId;
          const prev = messages[i - 1];
          const showDate = shouldShowDateDivider(msg, prev);

          return (
            <div key={msg.id}>
              {showDate && (
                <div className="flex items-center gap-3 my-3">
                  <div className="flex-1 h-px bg-slate-100" />
                  <span className="text-xs text-slate-400 font-medium">
                    {formatDate(msg.created_at)}
                  </span>
                  <div className="flex-1 h-px bg-slate-100" />
                </div>
              )}

              <div className={cn("flex items-end gap-2", isMe ? "flex-row-reverse" : "flex-row")}>
                {/* Avatar — only for other person, only when it's their last consecutive message */}
                {!isMe && (
                  <div className="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center overflow-hidden flex-shrink-0 mb-1">
                    {otherParticipant?.avatar_url ? (
                      <img
                        src={otherParticipant.avatar_url}
                        alt={otherParticipant.full_name ?? "User"}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-indigo-600 font-bold text-xs">{otherInitials}</span>
                    )}
                  </div>
                )}

                <div
                  className={cn(
                    "max-w-[72%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed",
                    isMe
                      ? "bg-indigo-600 text-white rounded-br-sm"
                      : "bg-slate-100 text-slate-900 rounded-bl-sm"
                  )}
                >
                  <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                  <p
                    className={cn(
                      "text-[10px] mt-1 text-right",
                      isMe ? "text-indigo-200" : "text-slate-400"
                    )}
                  >
                    {formatTime(msg.created_at)}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Error */}
      {error && (
        <div className="px-4 py-2 bg-red-50 border-t border-red-100 text-xs text-red-600">
          {error}
        </div>
      )}

      {/* Input */}
      <div className="border-t border-slate-200 px-4 py-3 flex items-end gap-3">
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message… (Enter to send, Shift+Enter for new line)"
          rows={1}
          className="flex-1 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none max-h-32 overflow-y-auto"
          style={{ minHeight: "44px" }}
        />
        <button
          onClick={handleSend}
          disabled={!text.trim() || isPending}
          aria-label="Send message"
          className="bg-indigo-600 hover:bg-indigo-700 text-white p-2.5 rounded-xl transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
          style={{ minHeight: "44px", minWidth: "44px" }}
        >
          <Send size={16} className={isPending ? "opacity-50" : ""} />
        </button>
      </div>
    </div>
  );
}
