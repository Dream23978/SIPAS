"use client";

import { useState, useEffect } from "react";
import { Calendar } from "lucide-react";
import { Submission } from "@/components/sipas/types";
import { Sidebar } from "@/components/sipas/sidebar";
import { DashboardTab } from "@/components/sipas/dashboard-tab";
import { AjukanTab } from "@/components/sipas/ajukan-tab";
import { LacakTab } from "@/components/sipas/lacak-tab";

export default function PengajuanPage() {
  const [activeTab, setActiveTab] = useState<"dashboard" | "ajukan" | "lacak">("ajukan");
  const [searchQuery, setSearchQuery] = useState("");
  const [newlySubmitted, setNewlySubmitted] = useState<Submission | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem("sipas_submissions");
    if (saved) {
      setSubmissions(JSON.parse(saved));
    } else {
      const defaultSubmissions: Submission[] = [
        {
          id: "SRT-2026-0002",
          jenisSurat: "Surat Pengantar Penelitian/Skripsi",
          tanggal: "12 Jul 2026",
          status: "DIKERJAKAN",
          tujuan: "PT. Maju Mundur",
          nama: "Budiman",
          nim: "221230012",
        },
        {
          id: "SRT-2026-0001",
          jenisSurat: "Surat Keterangan Aktif Kuliah",
          tanggal: "10 Jul 2026",
          status: "DIKIRIM",
          tujuan: "Keperluan Beasiswa",
          nama: "Budiman",
          nim: "221230012",
        },
      ];
      setSubmissions(defaultSubmissions);
      localStorage.setItem("sipas_submissions", JSON.stringify(defaultSubmissions));
    }
  }, []);

  const getFormattedDate = () => {
    const options: Intl.DateTimeFormatOptions = {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    };
    return new Date("2026-07-13").toLocaleDateString("id-ID", options);
  };

  const handleQuickTrack = (id: string) => {
    setSearchQuery(id);
    setActiveTab("lacak");
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-800 antialiased font-sans">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        setNewlySubmitted={setNewlySubmitted}
      />

      <main className="flex-1 p-10 flex flex-col gap-6 max-w-5xl mx-auto overflow-y-auto">
        <div className="flex justify-between items-center w-full">
          <div>
            {activeTab === "dashboard" && (
              <>
                <h2 className="text-2xl font-bold text-slate-900">Dashboard</h2>
                <p className="text-xs text-slate-400 font-medium mt-1">Selamat datang kembali di Portal Layanan Surat Mahasiswa.</p>
              </>
            )}
            {activeTab === "ajukan" && (
              <>
                <h2 className="text-2xl font-bold text-slate-900">Ajukan Surat Baru</h2>
                <p className="text-xs text-slate-400 font-medium mt-1">Lengkapi data di bawah ini untuk mengajukan permohonan surat baru.</p>
              </>
            )}
            {activeTab === "lacak" && (
              <>
                <h2 className="text-2xl font-bold text-slate-900">Lacak Status Surat</h2>
                <p className="text-xs text-slate-400 font-medium mt-1">Cek detail proses pengerjaan surat permohonan Anda secara real-time.</p>
              </>
            )}
          </div>

          <div className="bg-white border border-slate-200/80 px-4 py-2 rounded-full text-[11px] text-slate-500 font-semibold shadow-sm flex items-center gap-2">
            <Calendar size={13} className="text-slate-400" />
            {getFormattedDate()}
          </div>
        </div>

        {activeTab === "dashboard" && (
          <DashboardTab
            submissions={submissions}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            handleQuickTrack={handleQuickTrack}
            setActiveTab={setActiveTab}
            setNewlySubmitted={setNewlySubmitted}
          />
        )}

        {activeTab === "ajukan" && (
          <AjukanTab
            submissions={submissions}
            setSubmissions={setSubmissions}
            newlySubmitted={newlySubmitted}
            setNewlySubmitted={setNewlySubmitted}
            handleQuickTrack={handleQuickTrack}
          />
        )}

        {activeTab === "lacak" && (
          <LacakTab
            submissions={submissions}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
          />
        )}
      </main>
    </div>
  );
}
