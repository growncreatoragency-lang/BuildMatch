"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase-server";

export async function submitPitch(formData: FormData) {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "You must be logged in to submit a pitch." };

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "builder") {
    return { error: "Only builders can submit pitches." };
  }

  const projectId = formData.get("project_id") as string;
  const message = (formData.get("message") as string)?.trim();
  const proposedRateRaw = formData.get("proposed_rate") as string;
  const proposedRate = proposedRateRaw ? parseInt(proposedRateRaw, 10) : null;

  if (!projectId || !message) {
    return { error: "Project and message are required." };
  }
  if (message.length < 50) {
    return { error: "Your pitch must be at least 50 characters." };
  }

  const { data, error } = await supabase
    .from("pitches")
    .insert({
      project_id: projectId,
      builder_id: user.id,
      message,
      proposed_rate: proposedRate,
    })
    .select()
    .single();

  if (error) {
    if (error.code === "23505") {
      return { error: "You have already submitted a pitch for this project." };
    }
    return { error: error.message };
  }

  // Notify the poster
  const { data: project } = await supabase
    .from("projects")
    .select("poster_id, title")
    .eq("id", projectId)
    .single();

  if (project) {
    await supabase.from("notifications").insert({
      user_id: project.poster_id,
      type: "new_pitch",
      title: `New pitch on "${project.title}"`,
      body: "A builder submitted a pitch. Review it now.",
      reference_id: projectId,
      actor_id: user.id,
    });
  }

  revalidatePath(`/projects/${projectId}`);
  return { data };
}

export async function acceptPitch(pitchId: string) {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  // Load pitch + project to verify ownership
  const { data: pitch, error: pitchError } = await supabase
    .from("pitches")
    .select("*, project:projects!project_id(id, poster_id, title)")
    .eq("id", pitchId)
    .single();

  if (pitchError || !pitch) return { error: "Pitch not found." };

  const project = pitch.project as { id: string; poster_id: string; title: string };
  if (project.poster_id !== user.id) {
    return { error: "You don't have permission to accept this pitch." };
  }

  // Accept this pitch
  const { error: acceptError } = await supabase
    .from("pitches")
    .update({ status: "accepted" })
    .eq("id", pitchId);

  if (acceptError) return { error: acceptError.message };

  // Move project to in_progress
  await supabase
    .from("projects")
    .update({ status: "in_progress", updated_at: new Date().toISOString() })
    .eq("id", project.id);

  // Reject all other pending pitches for this project
  const { data: rejectedPitches } = await supabase
    .from("pitches")
    .update({ status: "rejected" })
    .eq("project_id", project.id)
    .eq("status", "pending")
    .neq("id", pitchId)
    .select("builder_id");

  // Notify accepted builder
  await supabase.from("notifications").insert({
    user_id: pitch.builder_id,
    type: "pitch_accepted",
    title: `Your pitch was accepted!`,
    body: `${project.title} — message the client to get started.`,
    reference_id: project.id,
    actor_id: user.id,
  });

  // Notify rejected builders
  if (rejectedPitches && rejectedPitches.length > 0) {
    const rejectionNotifications = rejectedPitches.map((p: { builder_id: string }) => ({
      user_id: p.builder_id,
      type: "pitch_rejected",
      title: `Update on your pitch`,
      body: `Your pitch on "${project.title}" wasn't selected this time.`,
      reference_id: project.id,
      actor_id: user.id,
    }));
    await supabase.from("notifications").insert(rejectionNotifications);
  }

  revalidatePath(`/projects/${project.id}`);
  revalidatePath("/dashboard");
  return { success: true };
}

export async function rejectPitch(pitchId: string) {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  const { data: pitch, error: pitchError } = await supabase
    .from("pitches")
    .select("*, project:projects!project_id(id, poster_id, title)")
    .eq("id", pitchId)
    .single();

  if (pitchError || !pitch) return { error: "Pitch not found." };

  const project = pitch.project as { id: string; poster_id: string; title: string };
  if (project.poster_id !== user.id) {
    return { error: "You don't have permission to reject this pitch." };
  }

  const { error } = await supabase
    .from("pitches")
    .update({ status: "rejected" })
    .eq("id", pitchId);

  if (error) return { error: error.message };

  await supabase.from("notifications").insert({
    user_id: pitch.builder_id,
    type: "pitch_rejected",
    title: `Update on your pitch`,
    body: `Your pitch on "${project.title}" wasn't selected this time.`,
    reference_id: project.id,
    actor_id: user.id,
  });

  revalidatePath(`/projects/${project.id}`);
  return { success: true };
}
