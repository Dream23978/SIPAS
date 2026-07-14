"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { Loader2 } from "lucide-react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    // Temporary bypass for frontend development
    setAuthorized(true);
    setLoading(false);
  }, []);

  if (loading || !authorized) {
    return (
      <div className="flex min-h-screen bg-slate-50 items-center justify-center text-slate-500 gap-2">
        <Loader2 className="animate-spin text-indigo-600" size={24} />
        <span className="text-xs font-semibold">Memverifikasi hak akses admin...</span>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-800 antialiased font-sans">
      <AdminSidebar />
      <main className="flex-1 p-10 flex flex-col gap-6 max-w-5xl mx-auto overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
