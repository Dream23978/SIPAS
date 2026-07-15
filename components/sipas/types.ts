export interface MasterTemplate {
  id: string;
  nama_surat: string;
  template_url: string | null;
  created_at: string;
}

export interface PayloadData {
  nama: string;
  email?: string;
  tujuan: string;
}

export interface Submission {
  id: string; // uuid
  nim_nip: string;
  template_id: string;
  payload_data: PayloadData;
  status: "DIKIRIM" | "DIKERJAKAN" | "SELESAI";
  pdf_url: string | null;
  created_at: string;
  updated_at: string;
  // Joined from master_template
  master_template?: {
    id: string;
    nama_surat: string;
  };
}
