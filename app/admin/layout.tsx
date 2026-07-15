"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { Loader2, Menu } from "lucide-react";
import { checkIsAdmin } from "@/app/actions";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    if (isLoginPage) {
      setLoading(false);
      return;
    }

    const verifyAdmin = async () => {
      setLoading(true);
      try {
        const isOk = await checkIsAdmin();
        if (!isOk) {
          router.replace("/admin/login");
        } else {
          setAuthorized(true);
        }
      } catch (err) {
        console.error("Admin Auth Check failed:", err);
        router.replace("/admin/login");
      } finally {
        setLoading(false);
      }
    };

    verifyAdmin();
  }, [isLoginPage, router]);

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (loading || !authorized) {
    return (
      <div className="flex min-h-screen bg-slate-50 items-center justify-center text-slate-500 gap-2">
        <Loader2 className="animate-spin text-indigo-600" size={24} />
        <span className="text-xs font-semibold">Memverifikasi hak akses admin...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-50 text-slate-800 antialiased font-sans">
      {/* Mobile Top Header */}
      <header className="md:hidden flex items-center justify-between bg-white border-b border-slate-100 px-6 py-4 sticky top-0 z-30 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-black text-lg">
            A
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-900 leading-tight">SIPAS</h1>
            <p className="text-[9px] text-slate-400 font-medium">Panel Admin</p>
          </div>
        </div>
        <button 
          onClick={() => setIsSidebarOpen(true)}
          className="p-2 hover:bg-slate-50 text-slate-600 rounded-xl border border-slate-100"
        >
          <Menu size={20} />
        </button>
      </header>

      <AdminSidebar 
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
      <main className="flex-1 p-6 md:p-10 flex flex-col gap-6 max-w-5xl mx-auto overflow-y-auto w-full">
        {children}
      </main>
    </div>
  );
}
