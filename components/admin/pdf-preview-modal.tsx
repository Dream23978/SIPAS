"use client";

import { useEffect, useState } from "react";
import { X, FileText, Download, Loader2 } from "lucide-react";
import { generateLetterPdf } from "@/lib/pdf-utils";
import { Submission } from "../sipas/types";

interface PdfPreviewModalProps {
  submission: Submission | null;
  isOpen: boolean;
  onClose: () => void;
}

export function PdfPreviewModal({ submission, isOpen, onClose }: PdfPreviewModalProps) {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen || !submission) {
      if (pdfUrl) {
        URL.revokeObjectURL(pdfUrl);
        setPdfUrl(null);
      }
      return;
    }

    const generatePreview = async () => {
      setLoading(true);
      try {
        const bytes = await generateLetterPdf(submission);
        const blob = new Blob([bytes as any], { type: "application/pdf" });
        const url = URL.createObjectURL(blob);
        setPdfUrl(url);
      } catch (err) {
        console.error("Gagal men-generate preview PDF:", err);
      } finally {
        setLoading(false);
      }
    };

    generatePreview();

    return () => {
      if (pdfUrl) {
        URL.revokeObjectURL(pdfUrl);
      }
    };
  }, [isOpen, submission]);

  if (!isOpen || !submission) return null;

  const handleDownload = () => {
    if (!pdfUrl) return;
    const a = document.createElement("a");
    a.href = pdfUrl;
    const jenisSurat = submission.master_template?.nama_surat ?? submission.template_id;
    a.download = `Surat-${jenisSurat.replace(/\s+/g, "_")}-${submission.payload_data.nama.replace(/\s+/g, "_")}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl h-[90vh] flex flex-col overflow-hidden border border-slate-100 animate-in zoom-in-95 duration-200">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100">
              <FileText size={20} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800">Preview Dokumen Surat</h3>
              <p className="text-[10px] text-slate-400 font-semibold">{submission.id.substring(0, 8).toUpperCase()} • {submission.payload_data.nama} ({submission.nim_nip})</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={handleDownload}
              disabled={loading || !pdfUrl}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 text-white disabled:text-slate-400 font-semibold text-xs rounded-xl shadow-sm transition-all duration-200"
            >
              <Download size={14} />
              Download PDF
            </button>
            
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-all duration-150"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Modal Content */}
        <div className="flex-1 bg-slate-100 p-4 flex items-center justify-center relative">
          {loading ? (
            <div className="flex flex-col items-center gap-2 text-slate-500">
              <Loader2 className="animate-spin text-indigo-600" size={32} />
              <span className="text-xs font-semibold">Menyiapkan dokumen PDF...</span>
            </div>
          ) : pdfUrl ? (
            <iframe
              src={pdfUrl}
              className="w-full h-full rounded-xl border border-slate-200/80 shadow-inner bg-white"
              title="PDF Preview"
            />
          ) : (
            <div className="text-xs text-red-500 font-semibold bg-red-50 border border-red-100 p-4 rounded-xl">
              Gagal memuat preview PDF. Silakan coba lagi.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
