"use client";

import { useState, useTransition } from "react";
import { Send, CheckCircle2, Copy, Check, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Submission, MasterTemplate } from "./types";
import { createPengajuan } from "@/app/actions";

interface AjukanTabProps {
  submissions: Submission[];
  onNewSubmission: (sub: Submission) => void;
  newlySubmitted: Submission | null;
  setNewlySubmitted: (sub: Submission | null) => void;
  handleQuickTrack: (id: string) => void;
  masterTemplates: MasterTemplate[];
}

export function AjukanTab({
  submissions,
  onNewSubmission,
  newlySubmitted,
  setNewlySubmitted,
  handleQuickTrack,
  masterTemplates,
}: AjukanTabProps) {
  // Form states managed locally
  const [nama, setNama] = useState("");
  const [nim, setNim] = useState("");
  const [email, setEmail] = useState("");
  const [templateId, setTemplateId] = useState("");
  const [tujuan, setTujuan] = useState("");

  const [copied, setCopied] = useState(false);
  const [showError, setShowError] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Handler kirim pengajuan
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!templateId) {
      setShowError(true);
      return;
    }
    setShowError(false);
    setSubmitError(null);

    const selectedTemplate = masterTemplates.find((t) => t.id === templateId);
    const jenisSuratNama = selectedTemplate?.nama_surat ?? templateId;

    startTransition(async () => {
      const result = await createPengajuan({
        nim_nip: nim,
        template_id: templateId,
        payload_data: {
          nama,
          email: email || undefined,
          tujuan,
        },
      });

      if (!result.success || !result.data) {
        setSubmitError(result.error || "Gagal mengirim pengajuan. Coba lagi.");
        return;
      }

      const newSub = result.data;
      onNewSubmission(newSub);
      setNewlySubmitted(newSub);

      // Call Kafka endpoint to send email
      if (email) {
        const tanggalStr = new Date(newSub.created_at).toLocaleDateString("id-ID", {
          day: "numeric",
          month: "short",
          year: "numeric",
        });

        fetch("/api/kafka/send-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            to: email,
            subject: `[SIPAS] Permohonan Surat ${jenisSuratNama} Berhasil Diajukan`,
            emailBody: `Halo ${nama},\n\nPermohonan surat Anda dengan jenis "${jenisSuratNama}" telah berhasil diajukan dengan rincian sebagai berikut:\n\n- ID Pelacakan: ${newSub.id}\n- Tanggal Pengajuan: ${tanggalStr}\n- Keperluan: ${tujuan || "-"}\n\nPermohonan Anda saat ini berstatus DIKIRIM (Pending) dan sedang menunggu verifikasi admin. Anda akan menerima notifikasi email berikutnya jika status permohonan Anda diperbarui.\n\nTerima kasih,\nTim SIPAS BAAK`,
            sender: "mahasiswa",
          }),
        }).catch((err) => console.error("Failed to send email event to Kafka:", err));
      }
    });
  };

  // Handler salin teks
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Short display ID (first 8 chars of UUID)
  const displayId = (id: string) => id.substring(0, 8).toUpperCase();

  return (
    <div className="bg-white border border-slate-200/60 rounded-2xl shadow-sm p-8 max-w-2xl mx-auto w-full">
      {!newlySubmitted ? (
        // Form Pengajuan
        <div>
          <h3 className="text-base font-bold text-slate-800 mb-6 border-b border-slate-50 pb-4">
            Formulir Permohonan Surat
          </h3>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Nama Lengkap */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-500">Nama Lengkap</label>
              <input
                type="text"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                required
                className="bg-slate-50/70 border border-slate-200/80 rounded-xl px-4 py-3 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            {/* NIM */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-500">NIM</label>
              <input
                type="text"
                value={nim}
                onChange={(e) => setNim(e.target.value)}
                required
                className="bg-slate-50/70 border border-slate-200/80 rounded-xl px-4 py-3 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            {/* Email */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-500">Alamat Email (Untuk Notifikasi)</label>
              <input
                type="email"
                placeholder="contoh@mahasiswa.ac.id"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-slate-50/70 border border-slate-200/80 rounded-xl px-4 py-3 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            {/* Jenis Surat */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-500">
                Jenis Surat <span className="text-red-500">*</span>
              </label>
              <select
                value={templateId}
                onChange={(e) => {
                  setTemplateId(e.target.value);
                  if (e.target.value) setShowError(false);
                }}
                className={cn(
                  "bg-white border rounded-xl px-4 py-3 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500",
                  showError ? "border-red-400 focus:ring-red-500/20 focus:border-red-500" : "border-slate-200/80"
                )}
              >
                <option value="">-- Pilih Jenis Surat --</option>
                {masterTemplates.map((tmpl) => (
                  <option key={tmpl.id} value={tmpl.id}>
                    {tmpl.nama_surat}
                  </option>
                ))}
              </select>
              {showError && (
                <p className="text-[10px] text-red-500 font-semibold flex items-center gap-1 mt-1">
                  <AlertCircle size={12} /> Silakan pilih jenis surat.
                </p>
              )}
            </div>

            {/* Tujuan & Keperluan */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-500">Tujuan & Keperluan Pembuatan</label>
              <textarea
                rows={4}
                value={tujuan}
                onChange={(e) => setTujuan(e.target.value)}
                placeholder="Contoh: Mengajukan beasiswa, keperluan penelitian di PT Maju Mundur, dll..."
                className="bg-white border border-slate-200/80 rounded-xl px-4 py-3 text-xs font-medium text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none"
              />
            </div>

            {/* Submit Error */}
            {submitError && (
              <p className="text-[10px] text-red-500 font-semibold flex items-center gap-1">
                <AlertCircle size={12} /> {submitError}
              </p>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isPending}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold text-xs rounded-xl py-3.5 flex items-center justify-center gap-2 transition-all duration-200 shadow-sm"
            >
              {isPending ? "Mengirim..." : "Kirim Pengajuan"}
              {!isPending && <Send size={13} className="transform rotate-45 -translate-y-[1px]" />}
            </button>
          </form>
        </div>
      ) : (
        // Success Screen with Tracking Number (Lo bikin kolom ini untuk dapetin no pelacakan surat nya)
        <div className="text-center py-6 flex flex-col items-center">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4 border-4 border-emerald-50">
            <CheckCircle2 size={32} className="stroke-[2.5]" />
          </div>
          
          <h3 className="text-lg font-bold text-slate-800">Pengajuan Surat Berhasil!</h3>
          <p className="text-xs text-slate-400 font-medium max-w-sm mt-1 mx-auto leading-relaxed">
            Permohonan Anda telah terkirim. Catat nomor pelacakan di bawah ini untuk melihat status surat Anda.
          </p>

          {/* Tracking Code Container */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-6 my-6 w-full max-w-sm flex flex-col gap-2">
            <span className="text-[10px] font-bold text-slate-400 tracking-wider">NOMOR PELACAKAN</span>
            <div className="flex items-center justify-center gap-3">
              <span className="text-base font-black text-indigo-700 font-mono tracking-widest">
                {newlySubmitted.id}
              </span>
              <button
                onClick={() => copyToClipboard(newlySubmitted.id)}
                className={cn(
                  "p-2 rounded-lg transition-all duration-200 border",
                  copied
                    ? "bg-emerald-50 border-emerald-200 text-emerald-600"
                    : "bg-white border-slate-200 hover:bg-slate-50 text-slate-500 hover:text-slate-800"
                )}
                title="Salin Nomor"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
              </button>
            </div>
            {copied && (
              <span className="text-[10px] text-emerald-600 font-bold">
                Nomor pelacakan berhasil disalin!
              </span>
            )}
          </div>

          <div className="flex gap-3 w-full max-w-sm">
            <button
              onClick={() => handleQuickTrack(newlySubmitted.id)}
              className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs py-3.5 rounded-xl shadow-sm transition-all duration-200"
            >
              Salin & Lacak Status
            </button>
            <button
              onClick={() => {
                setNewlySubmitted(null);
                setTemplateId("");
                setTujuan("");
                setNama("");
                setNim("");
                setEmail("");
              }}
              className="flex-1 bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold text-xs py-3.5 rounded-xl transition-all duration-200"
            >
              Ajukan Surat Baru
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
