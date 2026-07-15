"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, FileSpreadsheet, LogOut, ShieldCheck, Mail, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";

interface AdminSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AdminSidebar({ isOpen, onClose }: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/admin/login");
  };

  const navItems = [
    {
      label: "Dashboard Overview",
      href: "/admin",
      icon: LayoutDashboard,
    },
    {
      label: "Kelola Pengajuan",
      href: "/admin/pengajuan",
      icon: FileSpreadsheet,
    },
    {
      label: "Broadcast Email",
      href: "/admin/broadcast",
      icon: Mail,
    },
  ];

  return (
    <>
      {/* Mobile Sidebar Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 md:hidden transition-opacity duration-350"
          onClick={onClose}
        />
      )}

      <aside className={cn(
        "fixed inset-y-0 left-0 w-64 bg-white border-r border-slate-100 flex flex-col justify-between p-6 z-50 shadow-xl transform transition-transform duration-300 ease-in-out shrink-0",
        "md:relative md:translate-x-0 md:shadow-sm md:z-auto",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex flex-col gap-8">
          
          {/* Brand/Logo Section */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-md shadow-indigo-200">
                A
              </div>
              <div>
                <h1 className="text-base font-bold text-slate-900 leading-tight flex items-center gap-1.5">
                  SIPAS <span className="text-[9px] bg-indigo-50 text-indigo-600 font-bold px-1.5 py-0.5 rounded-md border border-indigo-100">Admin</span>
                </h1>
                <p className="text-[10px] text-slate-400 font-medium tracking-wide">Sistem Informasi Surat</p>
              </div>
            </div>
            
            {/* Close Button for mobile */}
            <button 
              onClick={onClose}
              className="md:hidden p-1.5 hover:bg-slate-50 text-slate-400 hover:text-slate-700 rounded-xl transition"
            >
              <X size={18} />
            </button>
          </div>

          {/* Navigation Items */}
          <nav className="flex flex-col gap-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 text-left w-full",
                    isActive
                      ? "bg-indigo-50/70 text-indigo-600 font-semibold"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                  )}
                >
                  <Icon size={18} className={isActive ? "text-indigo-600" : "text-slate-400"} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Admin Profile Details & Logout */}
        <div className="border-t border-slate-100 pt-4 flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-sm border border-indigo-100 shrink-0">
              <ShieldCheck size={18} />
            </div>
            <div className="overflow-hidden">
              <h4 className="text-xs font-semibold text-slate-800 truncate">Administrator</h4>
              <p className="text-[10px] text-slate-400 font-medium">BAAK / Prodi</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 w-full mt-2 px-4 py-2.5 bg-slate-50 hover:bg-red-50 text-slate-500 hover:text-red-600 font-bold text-xs rounded-xl transition-all duration-200 border border-slate-100"
          >
            <LogOut size={13} />
            Keluar (Sign Out)
          </button>
        </div>
      </aside>
    </>
  );
}
