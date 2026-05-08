import { createServerSupabaseClient } from "./supabase-server";
import type { Profile, Project, Pitch, Notification, Conversation, Message } from "./types";

export const CATEGORIES = [
  "All",
  "Web Development",
  "Mobile",
  "AI / Machine Learning",
  "Browser Extensions",
  "Bots & Automation",
  "Automation",
  "Design",
  "Backend",
  "Data",
  "DevOps",
];

export const VIBE_TOOLS = [
  "All Tools",
  "Cursor",
  "Claude",
  "v0",
  "Lovable",
  "Bolt",
  "Replit",
  "Figma AI",
  "Windsurf",
  "GitHub Copilot",
];

// ─── Projects ────────────────────────────────────────────────────────────────

export async function getProjects(filters?: {
  category?: string;
  skills?: string[];
  status?: string;
  search?: string;
}): Promise<Project[]> {
  const supabase = await createServerSupabaseClient();

  let query = supabase
    .from("projects")
    .select("*, poster:profiles!poster_id(id, full_name, avatar_url, username)")
    .order("created_at", { ascending: false });

  if (filters?.status && filters.status !== "all") {
    query = query.eq("status", filters.status);
  } else {
    query = query.neq("status", "completed");
  }

  if (filters?.category && filters.category !== "All") {
    query = query.eq("category", filters.category);
  }

  if (filters?.skills && filters.skills.length > 0) {
    query = query.overlaps("skills_needed", filters.skills);
  }

  if (filters?.search) {
    query = query.ilike("title", `%${filters.search}%`);
  }

  const { data, error } = await query;
  if (error) {
    console.error("getProjects error:", error);
    return [];
  }
  return (data as Project[]) ?? [];
}

export async function getProject(id: string): Promise<Project | null> {
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from("projects")
    .select("*, poster:profiles!poster_id(id, full_name, avatar_url, username, bio, location)")
    .eq("id", id)
    .single();

  if (error) return null;
  return data as Project;
}

export async function getProjectsByPoster(posterId: string): Promise<Project[]> {
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("poster_id", posterId)
    .order("created_at", { ascending: false });

  if (error) return [];
  return (data as Project[]) ?? [];
}

// ─── Pitches ─────────────────────────────────────────────────────────────────

export async function getPitchesForProject(projectId: string): Promise<Pitch[]> {
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from("pitches")
    .select("*, builder:profiles!builder_id(id, full_name, avatar_url, username, bio, skills, hourly_rate, tools, projects_shipped, github_url, portfolio_url)")
    .eq("project_id", projectId)
    .order("created_at", { ascending: false });

  if (error) return [];
  return (data as Pitch[]) ?? [];
}

export async function getPitchesByBuilder(builderId: string): Promise<Pitch[]> {
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from("pitches")
    .select("*, project:projects!project_id(id, title, status, budget_min, budget_max, deadline, poster_id)")
    .eq("builder_id", builderId)
    .order("created_at", { ascending: false });

  if (error) return [];
  return (data as Pitch[]) ?? [];
}

export async function getPitchByBuilderAndProject(
  builderId: string,
  projectId: string
): Promise<Pitch | null> {
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from("pitches")
    .select("*")
    .eq("builder_id", builderId)
    .eq("project_id", projectId)
    .maybeSingle();

  if (error) return null;
  return data as Pitch | null;
}

// ─── Builders / Profiles ──────────────────────────────────────────────────────

export async function getBuilders(filters?: {
  skills?: string[];
  tools?: string[];
  search?: string;
}): Promise<Profile[]> {
  const supabase = await createServerSupabaseClient();

  let query = supabase
    .from("profiles")
    .select("*")
    .eq("role", "builder")
    .order("projects_shipped", { ascending: false });

  if (filters?.skills && filters.skills.length > 0) {
    query = query.overlaps("skills", filters.skills);
  }

  if (filters?.tools && filters.tools.length > 0) {
    const filtered = filters.tools.filter((t) => t !== "All Tools");
    if (filtered.length > 0) {
      query = query.overlaps("tools", filtered);
    }
  }

  if (filters?.search) {
    query = query.or(
      `full_name.ilike.%${filters.search}%,username.ilike.%${filters.search}%,bio.ilike.%${filters.search}%`
    );
  }

  const { data, error } = await query;
  if (error) return [];
  return (data as Profile[]) ?? [];
}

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

export async function getProfileByUsername(username: string): Promise<Profile | null> {
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("username", username)
    .single();

  if (error) return null;
  return data as Profile;
}

// ─── Notifications ────────────────────────────────────────────────────────────

export async function getNotifications(userId: string): Promise<Notification[]> {
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from("notifications")
    .select("*, actor:profiles!actor_id(id, full_name, avatar_url, username)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) return [];
  return (data as Notification[]) ?? [];
}

export async function getUnreadNotificationCount(userId: string): Promise<number> {
  const supabase = await createServerSupabaseClient();

  const { count, error } = await supabase
    .from("notifications")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
    .is("read_at", null);

  if (error) return 0;
  return count ?? 0;
}

// ─── Conversations & Messages ─────────────────────────────────────────────────

export async function getConversations(userId: string): Promise<Conversation[]> {
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from("conversations")
    .select(
      `*, p1:profiles!participant_1(id, full_name, avatar_url, username), p2:profiles!participant_2(id, full_name, avatar_url, username)`
    )
    .or(`participant_1.eq.${userId},participant_2.eq.${userId}`)
    .order("last_message_at", { ascending: false });

  if (error) return [];

  return (data ?? []).map((c: any) => ({
    ...c,
    other_participant: c.participant_1 === userId ? c.p2 : c.p1,
  })) as Conversation[];
}

export async function getConversation(
  conversationId: string,
  userId: string
): Promise<Conversation | null> {
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from("conversations")
    .select(
      `*, p1:profiles!participant_1(id, full_name, avatar_url, username), p2:profiles!participant_2(id, full_name, avatar_url, username)`
    )
    .eq("id", conversationId)
    .or(`participant_1.eq.${userId},participant_2.eq.${userId}`)
    .maybeSingle();

  if (error || !data) return null;

  return {
    ...data,
    other_participant: data.participant_1 === userId ? data.p2 : data.p1,
  } as Conversation;
}

export async function getMessages(conversationId: string): Promise<Message[]> {
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from("messages")
    .select("*, sender:profiles!sender_id(id, full_name, avatar_url, username)")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: true });

  if (error) return [];
  return (data as Message[]) ?? [];
}

// ─── Current user helper ──────────────────────────────────────────────────────

export async function getCurrentProfile(): Promise<Profile | null> {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  return getProfile(user.id);
}
