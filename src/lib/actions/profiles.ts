"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase-server";

export async function updateProfile(formData: FormData) {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  const username = (formData.get("username") as string)?.trim().toLowerCase();
  const full_name = (formData.get("full_name") as string)?.trim();
  const bio = (formData.get("bio") as string)?.trim();
  const location = (formData.get("location") as string)?.trim() || null;
  const hourly_rate = formData.get("hourly_rate")
    ? parseInt(formData.get("hourly_rate") as string, 10)
    : null;
  const portfolio_url = (formData.get("portfolio_url") as string)?.trim() || null;
  const github_url = (formData.get("github_url") as string)?.trim() || null;
  const skillsRaw = (formData.get("skills") as string) || "";
  const toolsRaw = (formData.get("tools") as string) || "";

  const skills = skillsRaw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const tools = toolsRaw
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  if (username && !/^[a-z0-9_-]{3,30}$/.test(username)) {
    return {
      error: "Username must be 3–30 characters: letters, numbers, hyphens, underscores only.",
    };
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      username: username || null,
      full_name: full_name || null,
      bio: bio || null,
      location,
      hourly_rate,
      portfolio_url,
      github_url,
      skills,
      tools,
    })
    .eq("id", user.id);

  if (error) {
    if (error.code === "23505") {
      return { error: "That username is already taken." };
    }
    return { error: error.message };
  }

  revalidatePath("/profile/edit");
  revalidatePath("/dashboard");
  if (username) revalidatePath(`/builders/${username}`);
  return { success: true };
}

export async function completeOnboarding(formData: FormData) {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  const role = formData.get("role") as "builder" | "poster";
  const full_name = (formData.get("full_name") as string)?.trim();
  const username = (formData.get("username") as string)?.trim().toLowerCase();
  const bio = (formData.get("bio") as string)?.trim() || null;
  const location = (formData.get("location") as string)?.trim() || null;
  const skillsRaw = (formData.get("skills") as string) || "";
  const toolsRaw = (formData.get("tools") as string) || "";
  const hourly_rate = formData.get("hourly_rate")
    ? parseInt(formData.get("hourly_rate") as string, 10)
    : null;

  if (!role || !["builder", "poster"].includes(role)) {
    return { error: "Please select a role." };
  }
  if (!full_name || full_name.length < 2) {
    return { error: "Please enter your full name." };
  }
  if (!username || !/^[a-z0-9_-]{3,30}$/.test(username)) {
    return { error: "Username must be 3–30 characters: letters, numbers, hyphens, underscores." };
  }

  const skills = skillsRaw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const tools = toolsRaw
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  const { error } = await supabase
    .from("profiles")
    .update({
      role,
      full_name,
      username,
      bio,
      location,
      skills,
      tools,
      hourly_rate,
      onboarding_complete: true,
    })
    .eq("id", user.id);

  if (error) {
    if (error.code === "23505") {
      return { error: "That username is already taken." };
    }
    return { error: error.message };
  }

  revalidatePath("/dashboard");
  redirect("/dashboard");
}
