import { LayoutDashboard, FileEdit, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Submission } from "./types";

interface SidebarProps {
  activeTab: "dashboard" | "ajukan" | "lacak";
  setActiveTab: (tab: "dashboard" | "ajukan" | "lacak") => void;
  setNewlySubmitted: (sub: Submission | null) => void;
  isOpen: boolean;
  onClose: () => void;
  email: string | null;
}

export function Sidebar({ activeTab, setActiveTab, setNewlySubmitted, isOpen, onClose, email }: SidebarProps) {
  const shortName = email ? email.split("@")[0].toUpperCase() : "STUDENT";
  const initial = shortName.charAt(0);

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
          {/* Logo Area */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-md shadow-blue-200">
                S
              </div>
              <div>
                <h1 className="text-base font-bold text-slate-900 leading-tight">SIPAS</h1>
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

          {/* Navigation Links */}
          <nav className="flex flex-col gap-1.5">
            <button
              onClick={() => {
                setActiveTab("dashboard");
                setNewlySubmitted(null);
                onClose();
              }}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 text-left w-full",
                activeTab === "dashboard"
                  ? "bg-blue-50/70 text-blue-600 font-semibold"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
              )}
            >
              <LayoutDashboard size={18} className={activeTab === "dashboard" ? "text-blue-600" : "text-slate-400"} />
              Dashboard
            </button>

            <button
              onClick={() => {
                setActiveTab("ajukan");
                setNewlySubmitted(null);
                onClose();
              }}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 text-left w-full",
                activeTab === "ajukan"
                  ? "bg-blue-50/70 text-blue-600 font-semibold"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
              )}
            >
              <FileEdit size={18} className={activeTab === "ajukan" ? "text-blue-600" : "text-slate-400"} />
              Ajukan Surat
            </button>

            <button
              onClick={() => {
                setActiveTab("lacak");
                setNewlySubmitted(null);
                onClose();
              }}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 text-left w-full",
                activeTab === "lacak"
                  ? "bg-blue-50/70 text-blue-600 font-semibold"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
              )}
            >
              <Search size={18} className={activeTab === "lacak" ? "text-blue-600" : "text-slate-400"} />
              Lacak Surat
            </button>
          </nav>
        </div>

        {/* Profile Card Bottom */}
        <div className="border-t border-slate-100 pt-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-sm border border-blue-100 shrink-0">
            {initial}
          </div>
          <div className="overflow-hidden">
            <h4 className="text-xs font-semibold text-slate-800 truncate">{shortName}</h4>
            <p className="text-[10px] text-slate-400 font-medium truncate">{email || "Belum Login"}</p>
          </div>
        </div>
      </aside>
    </>
  );
}
