"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase-server";

export async function createProject(formData: FormData) {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "You must be logged in to post a project." };

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "poster") {
    return { error: "Only clients can post projects." };
  }

  const title = (formData.get("title") as string)?.trim();
  const description = (formData.get("description") as string)?.trim();
  const budgetMinRaw = formData.get("budget_min") as string;
  const budgetMaxRaw = formData.get("budget_max") as string;
  const category = (formData.get("category") as string) || null;
  const deadline = (formData.get("deadline") as string) || null;
  const skillsRaw = (formData.get("skills_needed") as string) || "";

  const budget_min = parseInt(budgetMinRaw, 10) || 0;
  const budget_max = parseInt(budgetMaxRaw, 10) || 0;
  const skills_needed = skillsRaw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  if (!title || title.length < 5) {
    return { error: "Title must be at least 5 characters." };
  }
  if (!description || description.length < 20) {
    return { error: "Description must be at least 20 characters." };
  }
  if (budget_min > budget_max) {
    return { error: "Minimum budget cannot exceed maximum budget." };
  }
  if (deadline && new Date(deadline) <= new Date()) {
    return { error: "Deadline must be in the future." };
  }

  const { data, error } = await supabase
    .from("projects")
    .insert({
      title,
      description,
      budget_min,
      budget_max,
      category,
      deadline,
      skills_needed,
      poster_id: user.id,
      status: "open",
    })
    .select()
    .single();

  if (error) return { error: error.message };

  revalidatePath("/projects");
  revalidatePath("/dashboard");
  redirect(`/projects/${data.id}?created=true`);
}

export async function updateProjectStatus(
  projectId: string,
  status: "open" | "in_progress" | "completed"
) {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  const { error } = await supabase
    .from("projects")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", projectId)
    .eq("poster_id", user.id);

  if (error) return { error: error.message };

  revalidatePath(`/projects/${projectId}`);
  revalidatePath("/dashboard");
  return { success: true };
}

export async function incrementProjectViews(projectId: string) {
  const supabase = await createServerSupabaseClient();
  await supabase.rpc("increment_project_views", { project_id: projectId }).maybeSingle();
}
