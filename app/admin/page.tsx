import { 
  FileText, 
  Clock, 
  CheckCircle2, 
  ArrowRight, 
  Activity, 
  Calendar,
  AlertCircle
} from "lucide-react";
import Link from "next/link";
import type { Submission } from "@/components/sipas/types";
import { getAllPengajuan } from "@/app/actions";

export default async function AdminDashboardPage() {
  const submissions: Submission[] = await getAllPengajuan();

  const getFormattedDate = () => {
    const options: Intl.DateTimeFormatOptions = {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    };
    return new Date().toLocaleDateString("id-ID", options);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Compute Statistics
  const totalSubmissions = submissions.length;
  const pendingCount = submissions.filter(s => s.status === "DIKIRIM").length;
  const inProgressCount = submissions.filter(s => s.status === "DIKERJAKAN").length;
  const completedCount = submissions.filter(s => s.status === "SELESAI").length;

  // Get last 3 recent submissions
  const recentSubmissions = submissions.slice(0, 3);

  const stats = [
    {
      label: "Total Surat Masuk",
      value: totalSubmissions,
      icon: FileText,
      colorClass: "text-indigo-600 bg-indigo-50 border-indigo-100",
      description: "Semua pengajuan mahasiswa"
    },
    {
      label: "Status Pending (Dikirim)",
      value: pendingCount,
      icon: Clock,
      colorClass: "text-amber-600 bg-amber-50 border-amber-100",
      description: "Menunggu tindakan admin"
    },
    {
      label: "Sedang Dikerjakan",
      value: inProgressCount,
      icon: Activity,
      colorClass: "text-blue-600 bg-blue-50 border-blue-100",
      description: "Sedang diproses prodi"
    },
    {
      label: "Selesai",
      value: completedCount,
      icon: CheckCircle2,
      colorClass: "text-emerald-600 bg-emerald-50 border-emerald-100",
      description: "Surat siap diambil"
    }
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Welcome Header */}
      <div className="flex justify-between items-center w-full">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Dashboard Admin</h2>
          <p className="text-xs text-slate-400 font-medium mt-1">
            Pantau dan kelola seluruh pengajuan surat mahasiswa Universitas Muhammadiyah Pontianak.
          </p>
        </div>

        <div className="bg-white border border-slate-200/80 px-4 py-2 rounded-full text-[11px] text-slate-500 font-semibold shadow-sm flex items-center gap-2">
          <Calendar size={13} className="text-slate-400" />
          {getFormattedDate()}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        {stats.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div 
              key={idx} 
              className="bg-white border border-slate-200/60 rounded-2xl p-5 flex flex-col justify-between shadow-sm relative overflow-hidden group hover:border-slate-300 transition-all duration-200"
            >
              <div className="flex justify-between items-start">
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{item.label}</span>
                  <span className="text-2xl font-black text-slate-800 mt-1.5">{item.value}</span>
                </div>
                <div className={`p-2.5 rounded-xl border ${item.colorClass}`}>
                  <Icon size={18} className="stroke-[2.5]" />
                </div>
              </div>
              <div className="text-[10px] text-slate-400 font-semibold mt-4">
                {item.description}
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Content Layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Recent Submissions List (Col Span 2) */}
        <div className="md:col-span-2 bg-white border border-slate-200/60 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-50 pb-4 mb-4">
              <h3 className="text-sm font-bold text-slate-800">Pengajuan Terbaru</h3>
              <Link 
                href="/admin/pengajuan" 
                className="text-[11px] text-indigo-600 hover:text-indigo-700 font-bold flex items-center gap-1 group"
              >
                Lihat Semua
                <ArrowRight size={12} className="transform group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>

            {recentSubmissions.length > 0 ? (
              <div className="space-y-3.5">
                {recentSubmissions.map((sub) => (
                  <div 
                    key={sub.id} 
                    className="flex justify-between items-center p-3.5 rounded-xl bg-slate-50/70 border border-slate-100 hover:bg-slate-50 hover:border-slate-200/60 transition-all duration-150"
                  >
                    <div className="flex flex-col gap-1 max-w-[70%]">
                      <span className="text-xs font-bold text-slate-800 truncate">
                        {sub.master_template?.nama_surat ?? sub.template_id}
                      </span>
                      <span className="text-[10px] text-slate-400 font-semibold">
                        {sub.payload_data.nama} ({sub.nim_nip}) • {formatDate(sub.created_at)}
                      </span>
                    </div>

                    <span 
                      className={`text-[9px] font-bold px-2 py-1 rounded-full border ${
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
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-10 text-slate-400 gap-2">
                <AlertCircle size={24} className="stroke-[1.5]" />
                <span className="text-xs font-semibold">Belum ada pengajuan surat masuk.</span>
              </div>
            )}
          </div>
        </div>

        {/* Info & Admin Quick Guide (Col Span 1) */}
        <div className="bg-white border border-slate-200/60 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 border-b border-slate-50 pb-4 mb-4">
              Petunjuk Admin
            </h3>
            
            <ul className="space-y-4 text-xs font-medium text-slate-600">
              <li className="flex gap-2">
                <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-500 font-bold flex items-center justify-center shrink-0">1</span>
                <span>Cek pengajuan terbaru di menu <b>Kelola Pengajuan</b>.</span>
              </li>
              <li className="flex gap-2">
                <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-500 font-bold flex items-center justify-center shrink-0">2</span>
                <span>Klik tombol <b>PDF Preview</b> untuk meninjau draf surat sebelum dicetak.</span>
              </li>
              <li className="flex gap-2">
                <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-500 font-bold flex items-center justify-center shrink-0">3</span>
                <span>Update status menjadi <b>DIKERJAKAN</b> lalu <b>SELESAI</b> agar mahasiswa mendapatkan update secara instan.</span>
              </li>
            </ul>
          </div>
          
          <div className="mt-6 pt-4 border-t border-slate-100 text-[10px] text-slate-400 font-semibold leading-relaxed">
            Sistem terintegrasi penuh dengan database Supabase.
          </div>
        </div>

      </div>
    </div>
  );
}
