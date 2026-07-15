"use client";

import { useEffect, useState } from "react";
import { 
  Send, 
  Users, 
  Mail, 
  AlertCircle, 
  CheckCircle2, 
  Sparkles, 
  Search, 
  Check, 
  FileText,
  User,
  Info
} from "lucide-react";
import type { Submission } from "@/components/sipas/types";
import { getAllPengajuan } from "@/app/actions";

export default function AdminBroadcastPage() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  
  // Tab Mode
  const [mode, setMode] = useState<"select" | "manual">("select");
  
  // Manual mode state
  const [manualEmails, setManualEmails] = useState("");
  
  // Email states
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  
  // Search & Filter for student list
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "DIKIRIM" | "DIKERJAKAN" | "SELESAI">("ALL");
  
  // Status loading
  const [isSending, setIsSending] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [attachment, setAttachment] = useState<{ name: string; type: string; base64: string } | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await getAllPengajuan();
        setSubmissions(data);
      } catch (err) {
        console.error("Error loading submissions:", err);
      }
    };
    loadData();
  }, []);

  // Filtered submissions for the checklist
  const filteredSubmissions = submissions.filter((sub) => {
    const matchesSearch = 
      sub.payload_data.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sub.nim_nip.includes(searchQuery) ||
      sub.id.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === "ALL" || sub.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // Toggle selection
  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => 
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Select all filtered
  const handleSelectAll = () => {
    const filteredIds = filteredSubmissions.map((s) => s.id);
    setSelectedIds((prev) => {
      // Add any filtered ID that is not already selected
      const newSelection = [...prev];
      filteredIds.forEach((id) => {
        if (!newSelection.includes(id)) {
          newSelection.push(id);
        }
      });
      return newSelection;
    });
  };

  // Deselect all filtered
  const handleDeselectAll = () => {
    const filteredIds = filteredSubmissions.map((s) => s.id);
    setSelectedIds((prev) => prev.filter((id) => !filteredIds.includes(id)));
  };

  // Populate template
  const handleApplyTemplate = (type: "processing" | "completed") => {
    if (type === "processing") {
      setSubject("Update: Surat {jenisSurat} Sedang Diproses");
      setBody(
        `Halo {nama} ({nim}),\n\nKami ingin menginformasikan bahwa permohonan surat Anda dengan ID pelacakan {id} saat ini sedang diproses oleh tata usaha program studi.\n\nAnda akan menerima email pemberitahuan kembali jika surat telah selesai dicetak dan siap diambil.\n\nTerima kasih,\nTim BAAK`
      );
    } else {
      setSubject("Notifikasi: Surat {jenisSurat} Telah Selesai");
      setBody(
        `Halo {nama} ({nim}),\n\nKabar baik! Surat permohonan Anda dengan rincian berikut telah selesai diproses:\n\n- ID Pelacakan: {id}\n- Jenis Surat: {jenisSurat}\n\nSurat fisik sudah dicetak dan dapat diambil di Kantor Tata Usaha Program Studi pada jam kerja.\n\nTerima kasih,\nTim BAAK`
      );
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== "application/pdf") {
        setStatus({ type: "error", message: "Hanya file PDF yang diperbolehkan." });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setAttachment({
          name: file.name,
          type: file.type,
          base64: (reader.result as string).split(",")[1],
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);

    // Validate inputs
    if (!subject.trim()) {
      setStatus({ type: "error", message: "Subjek email tidak boleh kosong." });
      return;
    }
    if (!body.trim()) {
      setStatus({ type: "error", message: "Isi pesan email tidak boleh kosong." });
      return;
    }

    let recipients: { email: string; nama?: string; nim?: string; jenisSurat?: string; id?: string }[] = [];

    if (mode === "manual") {
      if (!manualEmails.trim()) {
        setStatus({ type: "error", message: "Masukkan minimal satu alamat email penerima." });
        return;
      }
      const emailList = manualEmails
        .split(/[\s,;]+/)
        .map((email) => email.trim())
        .filter((email) => email.length > 0);
      
      recipients = emailList.map((email) => ({ email }));
    } else {
      if (selectedIds.length === 0) {
        setStatus({ type: "error", message: "Pilih minimal satu mahasiswa dari daftar di sebelah kanan." });
        return;
      }
      
      const selectedSubs = submissions.filter((s) => selectedIds.includes(s.id));
      recipients = selectedSubs.map((sub) => ({
        email: sub.payload_data.email || `${sub.nim_nip}@student.unmuhpnk.ac.id`, // fallback student email
        nama: sub.payload_data.nama,
        nim: sub.nim_nip,
        jenisSurat: sub.master_template?.nama_surat ?? sub.template_id,
        id: sub.id,
      }));
    }

    setIsSending(true);

    try {
      // Loop over recipients and dispatch individual personalized messages to Kafka
      const promises = recipients.map((recipient) => {
        // Replace placeholders if available
        let personalizedSubject = subject;
        let personalizedBody = body;

        if (recipient.nama) {
          personalizedSubject = personalizedSubject.replace(/{nama}/g, recipient.nama);
          personalizedBody = personalizedBody.replace(/{nama}/g, recipient.nama);
        }
        if (recipient.nim) {
          personalizedSubject = personalizedSubject.replace(/{nim}/g, recipient.nim);
          personalizedBody = personalizedBody.replace(/{nim}/g, recipient.nim);
        }
        if (recipient.jenisSurat) {
          personalizedSubject = personalizedSubject.replace(/{jenisSurat}/g, recipient.jenisSurat);
          personalizedBody = personalizedBody.replace(/{jenisSurat}/g, recipient.jenisSurat);
        }
        if (recipient.id) {
          personalizedSubject = personalizedSubject.replace(/{id}/g, recipient.id);
          personalizedBody = personalizedBody.replace(/{id}/g, recipient.id);
        }

        return fetch("/api/kafka/send-email", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            to: recipient.email,
            subject: personalizedSubject,
            emailBody: personalizedBody,
            sender: "admin",
            attachment: attachment,
          }),
        }).then(async (res) => {
          if (!res.ok) {
            const errData = await res.json();
            throw new Error(errData.error || "Gagal mengirim");
          }
          return res.json();
        });
      });

      await Promise.all(promises);

      setStatus({
        type: "success",
        message: `Berhasil menjadwalkan pengiriman ${recipients.length} email broadcast secara personal!`,
      });

      // Clear selection & manual inputs on success
      setSelectedIds([]);
      setManualEmails("");
      setSubject("");
      setBody("");
      setAttachment(null);
    } catch (err: any) {
      console.error(err);
      setStatus({
        type: "error",
        message: err.message || "Terjadi kesalahan.",
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Broadcast Surat & Pengumuman</h2>
        <p className="text-xs text-slate-400 font-medium mt-1">
          Pilih mahasiswa yang ingin dikirimkan suratnya.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-4">
        <button
          onClick={() => {
            setMode("select");
            setStatus(null);
          }}
          className={`pb-2.5 text-xs font-bold transition-all border-b-2 ${
            mode === "select"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          Pilih dari Daftar Pengajuan
        </button>
        <button
          onClick={() => {
            setMode("manual");
            setStatus(null);
          }}
          className={`pb-2.5 text-xs font-bold transition-all border-b-2 ${
            mode === "manual"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          Ketik Manual Email
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Form Column (Col 2) */}
        <div className="lg:col-span-2 bg-white border border-slate-200/60 rounded-2xl p-6 shadow-sm space-y-5">
          <div className="flex justify-between items-center border-b border-slate-50 pb-4">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Mail size={16} className="text-indigo-600" />
              Rincian Email Broadcast
            </h3>

            {/* Template actions */}
            {mode === "select" && (
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => handleApplyTemplate("processing")}
                  className="text-[10px] font-bold text-slate-600 hover:text-indigo-600 bg-slate-50 border border-slate-200 px-2 py-1 rounded-lg hover:bg-slate-100 transition"
                >
                  Template: Proses
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyTemplate("completed")}
                  className="text-[10px] font-bold text-slate-600 hover:text-indigo-600 bg-slate-50 border border-slate-200 px-2 py-1 rounded-lg hover:bg-slate-100 transition"
                >
                  Template: Selesai
                </button>
              </div>
            )}
          </div>

          {status && (
            <div
              className={`p-4 rounded-xl border flex gap-3 text-xs ${
                status.type === "success"
                  ? "bg-emerald-50 border-emerald-200/60 text-emerald-700"
                  : "bg-rose-50 border-rose-200/60 text-rose-700"
              }`}
            >
              {status.type === "success" ? (
                <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
              ) : (
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
              )}
              <div>
                <span className="font-bold">{status.type === "success" ? "Berhasil!" : "Gagal!"}</span>{" "}
                {status.message}
              </div>
            </div>
          )}

          <form onSubmit={handleSendBroadcast} className="space-y-5">
            {/* Recipient Input (depending on mode) */}
            {mode === "manual" ? (
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
                  <Users size={13} className="text-slate-400" />
                  Alamat Email Penerima
                </label>
                <textarea
                  rows={2}
                  value={manualEmails}
                  onChange={(e) => setManualEmails(e.target.value)}
                  placeholder="Contoh: budi@gmail.com, ani@gmail.com"
                  className="bg-slate-50/70 border border-slate-200/80 rounded-xl px-4 py-3 text-xs font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none transition-all"
                />
              </div>
            ) : (
              <div className="bg-indigo-50/50 border border-indigo-100/60 rounded-2xl p-4 flex justify-between items-center gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center text-white">
                    <Users size={15} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">
                      Penerima Terpilih dari Checklist
                    </h4>
                    <p className="text-[10px] text-slate-500 font-medium">
                      {selectedIds.length} mahasiswa terpilih untuk dikirimi email.
                    </p>
                  </div>
                </div>
                {selectedIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedIds([])}
                    className="text-[10px] text-rose-600 hover:text-rose-700 font-bold"
                  >
                    Kosongkan Pilihan
                  </button>
                )}
              </div>
            )}

            {/* Subject */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-600">Subjek Email</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Masukkan subjek email..."
                className="bg-slate-50/70 border border-slate-200/80 rounded-xl px-4 py-3 text-xs font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>

            {/* Message Body */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-600">Isi Pesan Email</label>
              <textarea
                rows={8}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Tulis isi pesan email di sini..."
                className="bg-white border border-slate-200/80 rounded-xl px-4 py-3 text-xs font-medium text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none transition-all"
              />
              
              {/* Dynamic parameters hint */}
              {mode === "select" && (
                <div className="flex items-start gap-1.5 mt-1 bg-slate-50 p-2.5 rounded-lg border border-slate-200/60">
                  <Info size={12} className="text-slate-400 shrink-0 mt-0.5" />
                  <p className="text-[10px] text-slate-400 leading-relaxed font-semibold">
                    Tip: Gunakan placeholder variabel personalisasi berikut: <code className="text-indigo-600 bg-white border px-1.5 py-0.5 rounded font-mono">{`{nama}`}</code>, <code className="text-indigo-600 bg-white border px-1.5 py-0.5 rounded font-mono">{`{nim}`}</code>, <code className="text-indigo-600 bg-white border px-1.5 py-0.5 rounded font-mono">{`{jenisSurat}`}</code>, <code className="text-indigo-600 bg-white border px-1.5 py-0.5 rounded font-mono">{`{id}`}</code>.
                  </p>
                </div>
              )}
            </div>

            {/* File Attachment Selector */}
            <div className="flex flex-col gap-1.5 bg-slate-50/50 p-4 rounded-xl border border-slate-100">
              <label className="text-xs font-bold text-slate-600">Lampiran Surat (Format PDF - Opsional)</label>
              <div className="flex items-center gap-3 mt-1">
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handleFileChange}
                  className="hidden"
                  id="pdf-attachment"
                />
                <label
                  htmlFor="pdf-attachment"
                  className="bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-700 cursor-pointer transition flex items-center gap-2 shadow-sm"
                >
                  <FileText size={14} className="text-slate-500" />
                  {attachment ? "Ubah PDF" : "Pilih File PDF"}
                </label>
                {attachment && (
                  <div className="flex items-center gap-2 bg-indigo-50 border border-indigo-100 rounded-xl px-3 py-1.5">
                    <span className="text-[10px] font-bold text-indigo-700 truncate max-w-[200px]">
                      📎 {attachment.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => setAttachment(null)}
                      className="text-[10px] text-rose-600 hover:text-rose-700 font-bold ml-1.5"
                    >
                      Batal
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSending}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl py-3.5 flex items-center justify-center gap-2 transition-all duration-200 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSending ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  Memproses {mode === "select" ? selectedIds.length : "Penerima"} Antrean...
                </>
              ) : (
                <>
                  Kirim Broadcast
                  <Send size={13} className="transform rotate-45" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Sidebar Checklist (Col 1) */}
        {mode === "select" ? (
          <div className="bg-white border border-slate-200/60 rounded-2xl p-5 shadow-sm space-y-4 max-h-[620px] flex flex-col">
            <div>
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider">
                Daftar Pengajuan Surat
              </h3>
              <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
                Centang mahasiswa untuk dijadikan penerima email.
              </p>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search size={13} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari Nama/NIM..."
                className="w-full bg-slate-50/70 border border-slate-200/80 rounded-xl pl-9 pr-3 py-2 text-[11px] font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            {/* Status Quick Filter */}
            <div className="flex gap-1 overflow-x-auto pb-1 border-b border-slate-100">
              {(["ALL", "DIKIRIM", "DIKERJAKAN", "SELESAI"] as const).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setStatusFilter(filter)}
                  className={`px-2.5 py-1 rounded-lg text-[9px] font-bold transition-all border shrink-0 ${
                    statusFilter === filter
                      ? "bg-indigo-600 text-white border-indigo-600"
                      : "bg-slate-50 text-slate-500 hover:text-slate-800 border-slate-200"
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>

            {/* Selection actions */}
            <div className="flex justify-between items-center text-[10px] font-bold">
              <span className="text-slate-400">{filteredSubmissions.length} Hasil</span>
              <div className="flex gap-2">
                <button type="button" onClick={handleSelectAll} className="text-indigo-600 hover:text-indigo-700">
                  Pilih Semua
                </button>
                <span className="text-slate-200">•</span>
                <button type="button" onClick={handleDeselectAll} className="text-slate-500 hover:text-slate-700">
                  Hapus Semua
                </button>
              </div>
            </div>

            {/* Checklist items list */}
            <div className="overflow-y-auto flex-1 divide-y divide-slate-50 pr-1 space-y-1">
              {filteredSubmissions.length > 0 ? (
                filteredSubmissions.map((sub) => {
                  const isChecked = selectedIds.includes(sub.id);
                  return (
                    <div
                      key={sub.id}
                      onClick={() => toggleSelect(sub.id)}
                      className={`flex items-start gap-2.5 p-2 rounded-xl border cursor-pointer transition ${
                        isChecked
                          ? "bg-indigo-50/40 border-indigo-200/80"
                          : "bg-white border-transparent hover:bg-slate-50"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        readOnly
                        className="mt-1 cursor-pointer rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-3.5 w-3.5 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="text-[11px] font-bold text-slate-800 truncate">{sub.payload_data.nama}</h4>
                          <span
                            className={`text-[8px] font-bold px-1.5 py-0.5 rounded border shrink-0 ${
                              sub.status === "DIKIRIM"
                                ? "bg-amber-50 text-amber-600 border-amber-200/50"
                                : sub.status === "DIKERJAKAN"
                                ? "bg-blue-50 text-blue-600 border-blue-200/50"
                                : "bg-emerald-50 text-emerald-600 border-emerald-200/50"
                            }`}
                          >
                            {sub.status}
                          </span>
                        </div>
                        <p className="text-[9px] text-slate-400 font-semibold truncate mt-0.5">
                          {sub.master_template?.nama_surat ?? sub.template_id} • NIM. {sub.nim_nip}
                        </p>
                        {sub.payload_data.email ? (
                          <p className="text-[8px] text-indigo-600/80 font-mono truncate mt-0.5">
                            ✉️ {sub.payload_data.email}
                          </p>
                        ) : (
                          <p className="text-[8px] text-rose-500 font-semibold truncate mt-0.5">
                            ⚠️ Email tidak tersedia (menggunakan default)
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-8 text-slate-400">
                  <p className="text-[10px] font-bold">Tidak ada pengajuan ditemukan</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-white border border-slate-200/60 rounded-2xl p-5 shadow-sm space-y-3">
            <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <FileText size={14} className="text-slate-400" />
              Info Broadcast Manual
            </h3>
            <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
              Mode ketik manual digunakan untuk mengirimkan pengumuman umum ke alamat email luar atau alamat email custom tanpa didasarkan dari pengajuan mahasiswa.
            </p>
            <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
              Gunakan tanda koma (<code>,</code>) atau baris baru untuk memasukkan beberapa email sekaligus.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
