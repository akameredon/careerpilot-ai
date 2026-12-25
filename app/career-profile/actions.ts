"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const PROFILE_PATH = "/career-profile";
const EVIDENCE_STATUSES = ["user_reported", "publicly_listed", "document_verified", "third_party_confirmed", "needs_clarification", "conflicting", "excluded"] as const;

async function requireUser() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) redirect("/login");
  return { supabase, user: data.user };
}

function textValue(formData: FormData, key: string, max = 4000) {
  return String(formData.get(key) ?? "").trim().slice(0, max);
}

export async function createCareerProfile(formData: FormData) {
  const { supabase } = await requireUser();
  const fullName = textValue(formData, "full_name", 180);
  if (!fullName) redirect(`${PROFILE_PATH}?error=name_required`);

  const { error } = await supabase.from("career_master_profiles").insert({
    full_name: fullName,
    preferred_positioning: textValue(formData, "preferred_positioning", 240),
    professional_summary: textValue(formData, "professional_summary", 3000),
    profile_data: {},
    open_questions: [],
    profile_status: "draft"
  });
  if (error) redirect(`${PROFILE_PATH}?error=profile_create_failed`);
  revalidatePath(PROFILE_PATH);
  redirect(PROFILE_PATH);
}

export async function saveCareerProfile(formData: FormData) {
  const { supabase } = await requireUser();
  const id = textValue(formData, "id", 64);
  const fullName = textValue(formData, "full_name", 180);
  const timezone = textValue(formData, "timezone", 80);
  const dailySearchTime = textValue(formData, "daily_search_time", 8);
  let profileData: Record<string, unknown>;

  try {
    const parsed: unknown = JSON.parse(textValue(formData, "profile_data", 30000));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Profile data must be a JSON object.");
    profileData = parsed as Record<string, unknown>;
  } catch {
    redirect(`${PROFILE_PATH}?error=invalid_profile_data`);
  }

  if (!id || !fullName) redirect(`${PROFILE_PATH}?error=required_fields`);
  try { new Intl.DateTimeFormat("en", { timeZone: timezone }).format(); } catch { redirect(`${PROFILE_PATH}?error=invalid_timezone`); }
  if (!/^([01]\\d|2[0-3]):[0-5]\\d$/.test(dailySearchTime)) redirect(`${PROFILE_PATH}?error=invalid_time`);

  const { error } = await supabase.from("career_master_profiles").update({
    full_name: fullName,
    preferred_positioning: textValue(formData, "preferred_positioning", 240),
    professional_summary: textValue(formData, "professional_summary", 3000),
    search_market: textValue(formData, "search_market", 40),
    opportunity_priority: textValue(formData, "opportunity_priority", 40),
    timezone,
    daily_search_time: dailySearchTime,
    profile_data: profileData,
    updated_at: new Date().toISOString()
  }).eq("id", id);

  if (error) redirect(`${PROFILE_PATH}?error=profile_save_failed`);
  revalidatePath(PROFILE_PATH);
  redirect(`${PROFILE_PATH}?saved=1`);
}

export async function addCareerEvidence(formData: FormData) {
  const { supabase } = await requireUser();
  const profileId = textValue(formData, "profile_id", 64);
  const claim = textValue(formData, "claim", 1200);
  const category = textValue(formData, "category", 80);
  if (!profileId || !claim || !category) redirect(`${PROFILE_PATH}?error=evidence_required`);

  const { error } = await supabase.from("career_profile_evidence").insert({
    profile_id: profileId,
    category,
    claim,
    verification_status: "needs_clarification",
    evidence_needed: textValue(formData, "evidence_needed", 500) || null,
    notes: textValue(formData, "notes", 1000) || null
  });
  if (error) redirect(`${PROFILE_PATH}?error=evidence_save_failed`);
  revalidatePath(PROFILE_PATH);
  redirect(`${PROFILE_PATH}?evidence_added=1`);
}

export async function updateCareerEvidence(formData: FormData) {
  const { supabase } = await requireUser();
  const id = textValue(formData, "id", 64);
  const status = textValue(formData, "verification_status", 40);
  if (!id || !EVIDENCE_STATUSES.includes(status as typeof EVIDENCE_STATUSES[number])) {
    redirect(`${PROFILE_PATH}?error=invalid_evidence_status`);
  }

  const { error } = await supabase.from("career_profile_evidence").update({
    verification_status: status,
    evidence_needed: textValue(formData, "evidence_needed", 500) || null,
    notes: textValue(formData, "notes", 1000) || null
  }).eq("id", id);
  if (error) redirect(`${PROFILE_PATH}?error=evidence_update_failed`);
  revalidatePath(PROFILE_PATH);
  redirect(`${PROFILE_PATH}?evidence_updated=1`);
}
