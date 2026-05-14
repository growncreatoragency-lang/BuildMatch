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
  const company_name = (formData.get("company_name") as string)?.trim();
  const bio = (formData.get("bio") as string)?.trim();
  const location = (formData.get("location") as string)?.trim() || null;

  const naicsRaw = (formData.get("naics_codes") as string) || "";
  const certsRaw = (formData.get("certifications") as string) || "";

  const naics_codes = naicsRaw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const certifications = certsRaw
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
      company_name: company_name || null,
      bio: bio || null,
      location,
      naics_codes,
      certifications,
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
  return { success: true };
}

export async function completeOnboarding(formData: FormData) {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  const full_name = (formData.get("full_name") as string)?.trim();
  const company_name = (formData.get("company_name") as string)?.trim();
  const username = (formData.get("username") as string)?.trim().toLowerCase();
  const bio = (formData.get("bio") as string)?.trim() || null;
  const location = (formData.get("location") as string)?.trim() || null;
  const naicsRaw = (formData.get("naics_codes") as string) || "";
  const certsRaw = (formData.get("certifications") as string) || "";

  if (!full_name || full_name.length < 2) {
    return { error: "Please enter your full name." };
  }
  if (!company_name || company_name.length < 2) {
    return { error: "Please enter your company name." };
  }
  if (!username || !/^[a-z0-9_-]{3,30}$/.test(username)) {
    return { error: "Username must be 3–30 characters: letters, numbers, hyphens, underscores." };
  }

  const naics_codes = naicsRaw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const certifications = certsRaw
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name,
      company_name,
      username,
      bio,
      location,
      naics_codes,
      certifications,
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
