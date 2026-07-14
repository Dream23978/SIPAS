export interface Submission {
  id: string;
  jenisSurat: string;
  tanggal: string;
  status: "DIKIRIM" | "DIKERJAKAN" | "SELESAI";
  tujuan: string;
  nama: string;
  nim: string;
  email?: string;
}
