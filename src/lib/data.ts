import { createServerSupabaseClient } from "./supabase-server";
import type { Profile, SavedProposal } from "./types";

// ─── Profiles ────────────────────────────────────────────────────────────────

export async function getProfile(id: string): Promise<Profile | null> {
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", id)
    .single();

  if (error) return null;
  return data as Profile;
}

export async function getCurrentProfile(): Promise<Profile | null> {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  return getProfile(user.id);
}

// ─── Proposals ───────────────────────────────────────────────────────────────

export async function getSavedProposals(): Promise<SavedProposal[]> {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from("saved_proposals")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("getSavedProposals error:", error);
    return [];
  }
  return (data as SavedProposal[]) ?? [];
}

export async function getSavedProposal(id: string): Promise<SavedProposal | null> {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("saved_proposals")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (error) return null;
  return data as SavedProposal;
}
