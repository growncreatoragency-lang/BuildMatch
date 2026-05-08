"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase-server";

export async function getOrCreateConversation(
  otherUserId: string,
  projectId?: string
): Promise<{ conversationId: string } | { error: string }> {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };
  if (user.id === otherUserId) return { error: "Cannot message yourself" };

  // Check both orderings — unique constraint is on exact (p1, p2) pair
  const { data: existing } = await supabase
    .from("conversations")
    .select("id")
    .or(
      `and(participant_1.eq.${user.id},participant_2.eq.${otherUserId}),and(participant_1.eq.${otherUserId},participant_2.eq.${user.id})`
    )
    .maybeSingle();

  if (existing) return { conversationId: existing.id };

  const { data: created, error } = await supabase
    .from("conversations")
    .insert({
      participant_1: user.id,
      participant_2: otherUserId,
      project_id: projectId ?? null,
    })
    .select("id")
    .single();

  if (error) return { error: error.message };
  return { conversationId: created.id };
}

export async function sendMessage(
  conversationId: string,
  content: string
): Promise<{ success: true } | { error: string }> {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  const trimmed = content.trim();
  if (!trimmed) return { error: "Message cannot be empty" };
  if (trimmed.length > 2000) return { error: "Message too long (max 2000 chars)" };

  // Verify user is a participant before inserting
  const { data: convo } = await supabase
    .from("conversations")
    .select("id")
    .eq("id", conversationId)
    .or(`participant_1.eq.${user.id},participant_2.eq.${user.id}`)
    .maybeSingle();

  if (!convo) return { error: "Conversation not found" };

  const { error } = await supabase
    .from("messages")
    .insert({ conversation_id: conversationId, sender_id: user.id, content: trimmed });

  if (error) return { error: error.message };

  // DB trigger handles updating last_message + last_message_at on conversations

  revalidatePath(`/messages/${conversationId}`);
  revalidatePath("/messages");
  return { success: true };
}

export async function markMessagesRead(conversationId: string) {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  await supabase
    .from("messages")
    .update({ read_at: new Date().toISOString() })
    .eq("conversation_id", conversationId)
    .neq("sender_id", user.id)
    .is("read_at", null);
}

export async function startConversation(otherUserId: string, projectId?: string) {
  const result = await getOrCreateConversation(otherUserId, projectId);
  if ("error" in result) return { error: result.error };
  redirect(`/messages/${result.conversationId}`);
}
