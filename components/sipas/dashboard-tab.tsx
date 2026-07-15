import { FileText, Search, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Submission } from "./types";

interface DashboardTabProps {
  submissions: Submission[];
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  handleQuickTrack: (id: string) => void;
  setActiveTab: (tab: "dashboard" | "ajukan" | "lacak") => void;
  setNewlySubmitted: (sub: Submission | null) => void;
}

export function DashboardTab({
  submissions,
  searchQuery,
  setSearchQuery,
  handleQuickTrack,
  setActiveTab,
  setNewlySubmitted,
}: DashboardTabProps) {

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Quick Action Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Card 1: Pengajuan Cepat */}
        <div className="bg-white border border-slate-200/60 rounded-2xl p-6 shadow-sm flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2 text-indigo-700 font-bold text-sm">
              <FileText size={16} />
              <span>Pengajuan Cepat</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed font-medium">
              Butuh surat keterangan mahasiswa aktif, surat izin penelitian, atau surat pengantar magang secara cepat? Mulai ajukan sekarang.
            </p>
          </div>
          <button
            onClick={() => {
              setNewlySubmitted(null);
              setActiveTab("ajukan");
            }}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs rounded-xl py-3 flex items-center justify-center gap-1.5 transition-all duration-200 shadow-sm"
          >
            Ajukan Surat Baru
            <ArrowRight size={14} />
          </button>
        </div>

        {/* Card 2: Lacak Status Surat */}
        <div className="bg-white border border-slate-200/60 rounded-2xl p-6 shadow-sm flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2 text-blue-600 font-bold text-sm">
              <Search size={16} />
              <span>Lacak Status Surat</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed font-medium">
              Masukkan nomor pelacakan surat Anda untuk melihat status perkembangan terkini.
            </p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (searchQuery.trim()) {
                handleQuickTrack(searchQuery);
              }
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              placeholder="MASUKKAN ID PELACAKAN"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold tracking-wider placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-700"
            />
            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-5 py-2.5 rounded-xl transition-all duration-200 shadow-sm"
            >
              Lacak
            </button>
          </form>
        </div>
      </div>

      {/* Submissions Table Card */}
      <div className="bg-white border border-slate-200/60 rounded-2xl shadow-sm p-6">
        <h3 className="text-sm font-bold text-slate-800 mb-4">Daftar Pengajuan Surat Anda</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 font-bold">
                <th className="pb-3 font-semibold">No. Pelacakan</th>
                <th className="pb-3 font-semibold">Jenis Surat</th>
                <th className="pb-3 font-semibold">Tanggal Pengajuan</th>
                <th className="pb-3 font-semibold">Status</th>
                <th className="pb-3 font-semibold text-center">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {submissions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400 font-medium">
                    Belum ada data pengajuan surat.
                  </td>
                </tr>
              ) : (
                submissions.map((sub) => (
                  <tr key={sub.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                    <td className="py-4 font-mono font-bold text-slate-700">
                      <span className="bg-slate-50 border border-slate-200 px-2.5 py-1 rounded text-[10px]">
                        {sub.id.substring(0, 8).toUpperCase()}
                      </span>
                    </td>
                    <td className="py-4 font-semibold text-slate-800">
                      {sub.master_template?.nama_surat ?? sub.template_id}
                    </td>
                    <td className="py-4 text-slate-400 font-medium">{formatDate(sub.created_at)}</td>
                    <td className="py-4">
                      <span
                        className={cn(
                          "px-3 py-1 rounded-full text-[10px] font-bold border",
                          sub.status === "DIKIRIM" && "bg-emerald-50 border-emerald-100 text-emerald-700",
                          sub.status === "DIKERJAKAN" && "bg-amber-50 border-amber-100 text-amber-600",
                          sub.status === "SELESAI" && "bg-blue-50 border-blue-100 text-blue-700"
                        )}
                      >
                        {sub.status}
                      </span>
                    </td>
                    <td className="py-4 text-center">
                      <button
                        onClick={() => handleQuickTrack(sub.id)}
                        className="text-blue-600 hover:text-blue-800 font-semibold hover:underline"
                      >
                        Lacak Detail
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
