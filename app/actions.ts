"use server";

import { createClient } from "@/lib/supabase/server";
import type { Submission, MasterTemplate, PayloadData } from "@/components/sipas/types";

// ============================================================
// Master Template
// ============================================================

export async function getMasterTemplates(): Promise<MasterTemplate[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("master_template")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Error fetching master_templates:", error);
    return [];
  }
  return data ?? [];
}

// ============================================================
// Pengajuan Surat
// ============================================================

export async function createPengajuan(input: {
  nim_nip: string;
  template_id: string;
  payload_data: PayloadData;
}): Promise<{ success: boolean; data?: Submission; error?: string }> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("pengajuan_surat")
    .insert({
      nim_nip: input.nim_nip,
      template_id: input.template_id,
      payload_data: input.payload_data,
      status: "DIKIRIM",
    })
    .select("*, master_template(id, nama_surat)")
    .single();

  if (error) {
    console.error("Error creating pengajuan:", error);
    return { success: false, error: error.message };
  }

  return { success: true, data: data as Submission };
}

export async function getPengajuanByNim(nimNip: string): Promise<Submission[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pengajuan_surat")
    .select("*, master_template(id, nama_surat)")
    .eq("nim_nip", nimNip)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching pengajuan by NIM:", error);
    return [];
  }
  return (data ?? []) as Submission[];
}

export async function getPengajuanById(id: string): Promise<Submission | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pengajuan_surat")
    .select("*, master_template(id, nama_surat)")
    .eq("id", id)
    .single();

  if (error) {
    console.error("Error fetching pengajuan by ID:", error);
    return null;
  }
  return data as Submission;
}

export async function getAllPengajuan(): Promise<Submission[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pengajuan_surat")
    .select("*, master_template(id, nama_surat)")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching all pengajuan:", error);
    return [];
  }
  return (data ?? []) as Submission[];
}

export async function updatePengajuanStatus(
  id: string,
  newStatus: "DIKIRIM" | "DIKERJAKAN" | "SELESAI"
): Promise<{ success: boolean; data?: Submission; error?: string }> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("pengajuan_surat")
    .update({
      status: newStatus,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select("*, master_template(id, nama_surat)")
    .single();

  if (error) {
    console.error("Error updating pengajuan status:", error);
    return { success: false, error: error.message };
  }

  return { success: true, data: data as Submission };
}

// ============================================================
// Admin Verification
// ============================================================

export async function checkEmailIsAdmin(email: string): Promise<boolean> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("Admin")
    .select("id")
    .eq("email", email)
    .maybeSingle();

  if (error) {
    console.error("Error checking admin email:", error);
    return false;
  }
  return !!data;
}

export async function checkIsAdmin(): Promise<boolean> {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user || !user.email) {
    return false;
  }

  const { data, error } = await supabase
    .from("Admin")
    .select("id")
    .eq("email", user.email)
    .maybeSingle();

  if (error || !data) {
    return false;
  }
  return true;
}

export async function getSessionEmail(): Promise<string | null> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user?.email ?? null;
}

export async function getPengajuanByEmail(email: string): Promise<Submission[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pengajuan_surat")
    .select("*, master_template(id, nama_surat)")
    .eq("payload_data->>email", email)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching pengajuan by email:", error);
    return [];
  }
  return (data ?? []) as Submission[];
}
