"use client";

import { useState, useTransition } from "react";
import { Clock, Check, XCircle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Submission } from "./types";
import { getPengajuanById } from "@/app/actions";

interface LacakTabProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

export function LacakTab({ searchQuery, setSearchQuery }: LacakTabProps) {
  const [searchResult, setSearchResult] = useState<Submission | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    startTransition(async () => {
      const result = await getPengajuanById(searchQuery.trim());
      setSearchResult(result);
      setHasSearched(true);
    });
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="flex flex-col gap-6 max-w-2xl mx-auto w-full">
      {/* Lacak Search Card */}
      <div className="bg-white border border-slate-200/60 rounded-2xl shadow-sm p-6">
        <h3 className="text-sm font-bold text-slate-800 mb-1">Pelacakan Status Surat</h3>
        <p className="text-xs text-slate-400 font-medium mb-6">
          Gunakan nomor pelacakan unik surat Anda untuk memantau status secara langsung.
        </p>

        <form onSubmit={handleSearch} className="flex gap-2">
          <input
            type="text"
            placeholder="MASUKKAN ID PELACAKAN"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-semibold tracking-widest placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-700"
          />
          <button
            type="submit"
            disabled={isPending}
            className="bg-[#0f172a] hover:bg-[#1e293b] disabled:bg-slate-400 text-white text-xs font-bold px-6 py-3 rounded-xl transition-all duration-200 shadow-sm"
          >
            {isPending ? <Loader2 className="animate-spin" size={14} /> : "Cari Surat"}
          </button>
        </form>
      </div>

      {/* Tracking Result View */}
      {hasSearched && (
        <div className="bg-white border border-slate-200/60 rounded-2xl shadow-sm p-8 animate-in fade-in slide-in-from-bottom-3 duration-300">
          {searchResult ? (
            // Jika ditemukan
            <div>
              {/* Header info */}
              <div className="flex justify-between items-start border-b border-slate-100 pb-5 mb-6">
                <div>
                  <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-100/50 px-2 py-0.5 rounded">
                    {searchResult.id.substring(0, 8).toUpperCase()}
                  </span>
                  <h4 className="text-sm font-bold text-slate-800 mt-2">
                    {searchResult.master_template?.nama_surat ?? searchResult.template_id}
                  </h4>
                  <p className="text-[11px] text-slate-400 font-medium mt-1">
                    Tujuan: {searchResult.payload_data.tujuan || "-"}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 font-bold">DIAJUKAN PADA</span>
                  <p className="text-xs font-bold text-slate-700 mt-1">{formatDate(searchResult.created_at)}</p>
                </div>
              </div>

              {/* Timeline stepper */}
              <h5 className="text-xs font-bold text-slate-800 mb-6">Linimasa Pengerjaan Surat</h5>
              
              <div className="space-y-6 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-100">
                
                {/* Step 1: Diterima */}
                <div className="flex gap-4 relative">
                  <div className="w-6.5 h-6.5 rounded-full bg-emerald-500 text-white flex items-center justify-center z-10 shrink-0 border-4 border-white shadow-sm ring-1 ring-emerald-500/20">
                    <Check size={10} className="stroke-[3]" />
                  </div>
                  <div>
                    <h6 className="text-xs font-bold text-slate-800">Pengajuan Diterima</h6>
                    <p className="text-[11px] text-slate-400 font-medium mt-0.5">
                      Berkas pengajuan telah diterima oleh sistem dan masuk antrean BAAK.
                    </p>
                    <span className="text-[10px] text-slate-400 font-bold block mt-1.5">
                      {formatDate(searchResult.created_at)}
                    </span>
                  </div>
                </div>

                {/* Step 2: Diverifikasi BAAK */}
                <div className="flex gap-4 relative">
                  <div className={cn(
                    "w-6.5 h-6.5 rounded-full flex items-center justify-center z-10 shrink-0 border-4 border-white shadow-sm ring-1",
                    searchResult.status === "DIKIRIM" 
                      ? "bg-white text-slate-400 ring-slate-200" 
                      : "bg-emerald-500 text-white ring-emerald-500/20"
                  )}>
                    {searchResult.status === "DIKIRIM" ? (
                      <Clock size={10} />
                    ) : (
                      <Check size={10} className="stroke-[3]" />
                    )}
                  </div>
                  <div>
                    <h6 className={cn("text-xs font-bold", searchResult.status === "DIKIRIM" ? "text-slate-400" : "text-slate-800")}>
                      Diverifikasi oleh BAAK
                    </h6>
                    <p className="text-[11px] text-slate-400 font-medium mt-0.5">
                      Staf BAAK melakukan verifikasi kelengkapan dokumen dan data akademik mahasiswa.
                    </p>
                    {searchResult.status !== "DIKIRIM" && (
                      <span className="text-[10px] text-slate-400 font-bold block mt-1.5">
                        {formatDate(searchResult.updated_at)}
                      </span>
                    )}
                  </div>
                </div>

                {/* Step 3: Tanda Tangan Dekan/Kaprodi */}
                <div className="flex gap-4 relative">
                  <div className={cn(
                    "w-6.5 h-6.5 rounded-full flex items-center justify-center z-10 shrink-0 border-4 border-white shadow-sm ring-1",
                    searchResult.status === "SELESAI" 
                      ? "bg-emerald-500 text-white ring-emerald-500/20" 
                      : searchResult.status === "DIKERJAKAN"
                        ? "bg-amber-500 text-white ring-amber-500/20"
                        : "bg-white text-slate-400 ring-slate-200"
                  )}>
                    {searchResult.status === "SELESAI" ? (
                      <Check size={10} className="stroke-[3]" />
                    ) : searchResult.status === "DIKERJAKAN" ? (
                      <Clock size={10} />
                    ) : (
                      <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                    )}
                  </div>
                  <div>
                    <h6 className={cn(
                      "text-xs font-bold", 
                      searchResult.status === "SELESAI" ? "text-slate-800" : searchResult.status === "DIKERJAKAN" ? "text-slate-800" : "text-slate-400"
                    )}>
                      Proses Tanda Tangan Kaprodi
                    </h6>
                    <p className="text-[11px] text-slate-400 font-medium mt-0.5">
                      Surat telah dicetak dan diajukan untuk ditandatangani oleh Ketua Program Studi secara digital/basah.
                    </p>
                    {searchResult.status === "SELESAI" && (
                      <span className="text-[10px] text-slate-400 font-bold block mt-1.5">
                        {formatDate(searchResult.updated_at)}
                      </span>
                    )}
                  </div>
                </div>

                {/* Step 4: Selesai */}
                <div className="flex gap-4 relative">
                  <div className={cn(
                    "w-6.5 h-6.5 rounded-full flex items-center justify-center z-10 shrink-0 border-4 border-white shadow-sm ring-1",
                    searchResult.status === "SELESAI" 
                      ? "bg-blue-600 text-white ring-blue-600/20" 
                      : "bg-white text-slate-400 ring-slate-200"
                  )}>
                    {searchResult.status === "SELESAI" ? (
                      <Check size={10} className="stroke-[3]" />
                    ) : (
                      <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                    )}
                  </div>
                  <div>
                    <h6 className={cn("text-xs font-bold", searchResult.status === "SELESAI" ? "text-blue-600" : "text-slate-400")}>
                      Siap Diambil
                    </h6>
                    <p className="text-[11px] text-slate-400 font-medium mt-0.5">
                      Surat selesai diproses dan dapat diambil di loket Program Studi dengan menyerahkan bukti KTM.
                    </p>
                  </div>
                </div>

              </div>
            </div>
          ) : (
            // Jika tidak ditemukan
            <div className="text-center py-6 flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-red-50 text-red-500 flex items-center justify-center mb-3">
                <XCircle size={24} />
              </div>
              <h4 className="text-xs font-bold text-slate-800">Nomor Pelacakan Tidak Ditemukan</h4>
              <p className="text-[10px] text-slate-400 font-medium max-w-xs mt-1 mx-auto leading-relaxed">
                Silakan periksa kembali ID pelacakan Anda atau pastikan Anda telah melakukan pengisian formulir.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
