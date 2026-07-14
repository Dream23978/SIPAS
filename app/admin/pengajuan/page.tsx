"use client";

import { useEffect, useState } from "react";
import { 
  FileSpreadsheet, 
  Search, 
  Eye, 
  Calendar,
  AlertCircle,
  FileText,
  TrendingUp,
  CheckCircle2,
  Clock,
  ArrowUpDown
} from "lucide-react";
import { Submission } from "@/components/sipas/types";
import { PdfPreviewModal } from "@/components/admin/pdf-preview-modal";

export default function AdminPengajuanPage() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "DIKIRIM" | "DIKERJAKAN" | "SELESAI">("ALL");
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    // Load submissions from localStorage
    const saved = localStorage.getItem("sipas_submissions");
    if (saved) {
      setSubmissions(JSON.parse(saved));
    }
  }, []);

  const getFormattedDate = () => {
    const options: Intl.DateTimeFormatOptions = {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    };
    return new Date().toLocaleDateString("id-ID", options);
  };

  // Status update handler
  const handleStatusChange = (id: string, newStatus: "DIKIRIM" | "DIKERJAKAN" | "SELESAI") => {
    let targetSub: Submission | undefined;
    const updated = submissions.map((sub) => {
      if (sub.id === id) {
        targetSub = { ...sub, status: newStatus };
        return targetSub;
      }
      return sub;
    });
    setSubmissions(updated);
    localStorage.setItem("sipas_submissions", JSON.stringify(updated));

    // Send Kafka notification if student has email
    if (targetSub && targetSub.email) {
      fetch("/api/kafka/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: targetSub.email,
          subject: `[SIPAS] Status Permohonan Surat ${targetSub.jenisSurat} Diperbarui: ${newStatus}`,
          emailBody: `Halo ${targetSub.nama},\n\nKami menginformasikan bahwa status permohonan surat Anda dengan rincian berikut telah diperbarui:\n\n- ID Pelacakan: ${targetSub.id}\n- Jenis Surat: ${targetSub.jenisSurat}\n- Status Baru: ${newStatus}\n\n${
            newStatus === "DIKERJAKAN"
              ? "Surat Anda saat ini sedang diproses oleh staf administrasi program studi."
              : newStatus === "SELESAI"
              ? "Surat Anda telah selesai diproses dan siap diambil di Kantor BAAK / Tata Usaha Program Studi."
              : "Surat Anda sedang dalam antrean verifikasi."
          }\n\nSilakan kunjungi portal mahasiswa untuk melacak detail lebih lanjut.\n\nTerima kasih,\nTim SIPAS BAAK`,
          sender: "admin",
        }),
      }).catch((err) => console.error("Failed to send status update email :", err));
    }
  };

  // PDF Preview Trigger
  const handlePreviewPdf = (sub: Submission) => {
    setSelectedSubmission(sub);
    setIsModalOpen(true);
  };

  // Filtered Submissions logic
  const filteredSubmissions = submissions.filter((sub) => {
    const matchesSearch = 
      sub.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sub.nim.includes(searchQuery) ||
      sub.id.toLowerCase().includes(searchQuery.toLowerCase());
      
    const matchesStatus = statusFilter === "ALL" || sub.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Header Area */}
      <div className="flex justify-between items-center w-full">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Kelola Pengajuan Surat</h2>
          <p className="text-xs text-slate-400 font-medium mt-1">
            Lihat draf PDF, unduh dokumen, dan kelola proses verifikasi status surat mahasiswa.
          </p>
        </div>

        <div className="bg-white border border-slate-200/80 px-4 py-2 rounded-full text-[11px] text-slate-500 font-semibold shadow-sm flex items-center gap-2">
          <Calendar size={13} className="text-slate-400" />
          {getFormattedDate()}
        </div>
      </div>

      {/* Control Panel: Search & Filters */}
      <div className="bg-white border border-slate-200/60 rounded-2xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search size={15} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari berdasarkan Nama, NIM, atau ID Pelacakan..."
            className="w-full bg-slate-50/70 border border-slate-200/80 rounded-xl pl-11 pr-4 py-2.5 text-xs font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          />
        </div>

        {/* Status Filters */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 md:pb-0">
          {(["ALL", "DIKIRIM", "DIKERJAKAN", "SELESAI"] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setStatusFilter(filter)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 whitespace-nowrap border ${
                statusFilter === filter
                  ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                  : "bg-white text-slate-500 hover:text-slate-800 border-slate-200 hover:bg-slate-50"
              }`}
            >
              {filter === "ALL" ? "Semua Status" : filter}
            </button>
          ))}
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-white border border-slate-200/60 rounded-2xl shadow-sm overflow-hidden">
        {filteredSubmissions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="px-6 py-4">ID Pelacakan</th>
                  <th className="px-6 py-4">Mahasiswa</th>
                  <th className="px-6 py-4">Jenis Surat</th>
                  <th className="px-6 py-4">Tanggal Masuk</th>
                  <th className="px-6 py-4 text-center">Status Proses</th>
                  <th className="px-6 py-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-semibold text-slate-800">
                {filteredSubmissions.map((sub) => (
                  <tr key={sub.id} className="hover:bg-slate-50/40 transition-colors">
                    
                    {/* ID */}
                    <td className="px-6 py-4 font-mono text-indigo-600 font-bold">
                      {sub.id}
                    </td>

                    {/* Student Name & NIM */}
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-800">{sub.nama}</span>
                        <span className="text-[10px] text-slate-400 font-medium">NIM. {sub.nim}</span>
                      </div>
                    </td>

                    {/* Document Type */}
                    <td className="px-6 py-4 text-slate-700 max-w-xs truncate">
                      {sub.jenisSurat}
                    </td>

                    {/* Date */}
                    <td className="px-6 py-4 text-slate-500">
                      {sub.tanggal}
                    </td>

                    {/* Status Select Dropdown */}
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center">
                        <select
                          value={sub.status}
                          onChange={(e) => handleStatusChange(sub.id, e.target.value as any)}
                          className={`text-[10px] font-bold px-3 py-1.5 rounded-xl border focus:outline-none focus:ring-2 focus:ring-indigo-500/10 cursor-pointer ${
                            sub.status === "DIKIRIM"
                              ? "bg-amber-50 text-amber-600 border-amber-200"
                              : sub.status === "DIKERJAKAN"
                              ? "bg-blue-50 text-blue-600 border-blue-200"
                              : "bg-emerald-50 text-emerald-600 border-emerald-200"
                          }`}
                        >
                          <option value="DIKIRIM">DIKIRIM (Pending)</option>
                          <option value="DIKERJAKAN">DIKERJAKAN</option>
                          <option value="SELESAI">SELESAI</option>
                        </select>
                      </div>
                    </td>

                    {/* Action Buttons */}
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handlePreviewPdf(sub)}
                        className="inline-flex items-center gap-1 px-3 py-2 bg-indigo-50 hover:bg-indigo-100/80 text-indigo-600 rounded-xl border border-indigo-100 font-bold transition-all"
                      >
                        <Eye size={13} />
                        <span>Preview PDF</span>
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400 gap-2.5">
            <AlertCircle size={32} className="stroke-[1.5] text-slate-300" />
            <div className="text-center">
              <p className="text-xs font-bold text-slate-700">Tidak ada pengajuan ditemukan</p>
              <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Coba ubah filter pencarian atau kategori status Anda.</p>
            </div>
          </div>
        )}
      </div>

      {/* PDF Viewer Modal */}
      <PdfPreviewModal
        submission={selectedSubmission}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedSubmission(null);
        }}
      />
    </div>
  );
}
