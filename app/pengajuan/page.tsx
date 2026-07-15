"use client";

import { useState, useEffect } from "react";
import { Calendar, Loader2, Menu } from "lucide-react";
import type { Submission, MasterTemplate } from "@/components/sipas/types";
import { Sidebar } from "@/components/sipas/sidebar";
import { DashboardTab } from "@/components/sipas/dashboard-tab";
import { AjukanTab } from "@/components/sipas/ajukan-tab";
import { LacakTab } from "@/components/sipas/lacak-tab";
import { getMasterTemplates, getSessionEmail, getPengajuanByEmail } from "@/app/actions";

export default function PengajuanPage() {
  const [activeTab, setActiveTab] = useState<"dashboard" | "ajukan" | "lacak">("ajukan");
  const [searchQuery, setSearchQuery] = useState("");
  const [newlySubmitted, setNewlySubmitted] = useState<Submission | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [masterTemplates, setMasterTemplates] = useState<MasterTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const email = await getSessionEmail();
        setUserEmail(email);

        const [templates, pengajuanData] = await Promise.all([
          getMasterTemplates(),
          email ? getPengajuanByEmail(email) : Promise.resolve([]),
        ]);
        setMasterTemplates(templates);
        setSubmissions(pengajuanData);
      } catch (err) {
        console.error("Error loading data:", err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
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

  const handleQuickTrack = (id: string) => {
    setSearchQuery(id);
    setActiveTab("lacak");
  };

  const handleNewSubmission = (sub: Submission) => {
    setSubmissions((prev) => [sub, ...prev]);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-slate-50 items-center justify-center text-slate-500 gap-2">
        <Loader2 className="animate-spin text-indigo-600" size={24} />
        <span className="text-xs font-semibold">Memuat data...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-50 text-slate-800 antialiased font-sans">
      {/* Mobile Top Header */}
      <header className="md:hidden flex items-center justify-between bg-white border-b border-slate-100 px-6 py-4 sticky top-0 z-30 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-black text-lg">
            S
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-900 leading-tight">SIPAS</h1>
            <p className="text-[9px] text-slate-400 font-medium">Layanan Mahasiswa</p>
          </div>
        </div>
        <button 
          onClick={() => setIsSidebarOpen(true)}
          className="p-2 hover:bg-slate-50 text-slate-600 rounded-xl border border-slate-100"
        >
          <Menu size={20} />
        </button>
      </header>

      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        setNewlySubmitted={setNewlySubmitted}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        email={userEmail}
      />

      <main className="flex-1 p-6 md:p-10 flex flex-col gap-6 max-w-5xl mx-auto overflow-y-auto w-full">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 w-full">
          <div>
            {activeTab === "dashboard" && (
              <>
                <h2 className="text-xl md:text-2xl font-bold text-slate-900">Dashboard</h2>
                <p className="text-xs text-slate-400 font-medium mt-1">Selamat datang kembali di Portal Layanan Surat Mahasiswa.</p>
              </>
            )}
            {activeTab === "ajukan" && (
              <>
                <h2 className="text-xl md:text-2xl font-bold text-slate-900">Ajukan Surat Baru</h2>
                <p className="text-xs text-slate-400 font-medium mt-1">Lengkapi data di bawah ini untuk mengajukan permohonan surat baru.</p>
              </>
            )}
            {activeTab === "lacak" && (
              <>
                <h2 className="text-xl md:text-2xl font-bold text-slate-900">Lacak Status Surat</h2>
                <p className="text-xs text-slate-400 font-medium mt-1">Cek detail proses pengerjaan surat permohonan Anda secara real-time.</p>
              </>
            )}
          </div>

          <div className="bg-white border border-slate-200/80 px-4 py-2 rounded-full text-[11px] text-slate-500 font-semibold shadow-sm flex items-center gap-2 self-start sm:self-auto">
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
            onNewSubmission={handleNewSubmission}
            newlySubmitted={newlySubmitted}
            setNewlySubmitted={setNewlySubmitted}
            handleQuickTrack={handleQuickTrack}
            masterTemplates={masterTemplates}
          />
        )}

        {activeTab === "lacak" && (
          <LacakTab
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
          />
        )}
      </main>
    </div>
  );
}
