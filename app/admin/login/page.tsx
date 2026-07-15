"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ShieldAlert, Loader2, KeyRound } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { checkEmailIsAdmin } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      // 1. Verify if email exists in Admin table
      const isAdmin = await checkEmailIsAdmin(email);
      if (!isAdmin) {
        setError("Email Anda tidak terdaftar sebagai Administrator!");
        setIsLoading(false);
        return;
      }

      // 2. Request OTP
      const { error: otpError } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/confirm?next=/admin`,
        },
      });

      if (otpError) {
        throw otpError;
      }

      setEmailSent(true);
    } catch (err: any) {
      console.error("Admin Login Error:", err);
      setError(err?.message || "Terjadi kesalahan. Silakan coba lagi.");
    } finally {
      setIsLoading(false);
    }
  };

  if (emailSent) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-slate-950 px-4 py-12 antialiased font-sans">
        <div className="w-full max-w-md">
          <Card className="border-slate-800 bg-slate-900/50 backdrop-blur-xl text-slate-100 shadow-2xl">
            <CardHeader className="items-center text-center pb-4">
              <div className="w-12 h-12 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-full flex items-center justify-center mb-4 shadow-inner">
                <KeyRound size={22} />
              </div>
              <CardTitle className="text-xl font-bold tracking-tight text-white">Kode OTP Dikirim!</CardTitle>
              <CardDescription className="text-slate-400 text-xs mt-1">
                Link masuk sudah dikirim ke <strong>{email}</strong>. Silakan cek kotak masuk atau spam email Anda.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center pt-2">
              <button
                type="button"
                onClick={() => setEmailSent(false)}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-bold underline transition"
              >
                Gunakan email lain
              </button>
            </CardContent>
          </Card>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-950 px-4 py-12 antialiased font-sans relative overflow-hidden">
      {/* Decorative premium gradients */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full bg-indigo-600/10 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-80 h-80 rounded-full bg-blue-600/10 blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        <Card className="border-slate-800 bg-slate-900/40 backdrop-blur-xl text-slate-100 shadow-2xl">
          <CardHeader className="items-center text-center pb-6">
            <div className="mb-4">
              <Image
                src="/logo-um.png"
                alt="Logo Universitas Muhammadiyah Pontianak"
                width={200}
                height={64}
                priority
                className="object-contain brightness-110 contrast-125"
              />
            </div>
            <CardTitle className="text-lg font-black tracking-wider uppercase text-white flex items-center gap-2 justify-center">
              SIPAS <span className="text-[10px] bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 font-black px-2 py-0.5 rounded-lg">ADMIN</span>
            </CardTitle>
            <CardDescription className="text-slate-400 text-xs mt-1">
              Portal Verifikasi Keamanan Staff & Administrator BAAK
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-slate-300 text-xs font-bold uppercase tracking-wider">Email Administrator</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="admin@unmuhpnk.ac.id"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-slate-950/80 border-slate-800 text-white placeholder-slate-600 focus-visible:ring-indigo-500 focus-visible:border-indigo-500 text-sm h-11 px-4 rounded-xl"
                />
              </div>

              {error && (
                <div className="flex gap-2 p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs font-semibold">
                  <ShieldAlert size={16} className="shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <Button 
                type="submit" 
                disabled={isLoading}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold h-11 text-sm rounded-xl shadow-md transition-all"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="animate-spin mr-2" size={16} />
                    Memverifikasi...
                  </>
                ) : (
                  "Kirim Link Akses Masuk"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
