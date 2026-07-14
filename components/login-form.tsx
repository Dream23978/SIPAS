"use client";

import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function LoginForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    setIsLoading(true);
    setError(null);

    try {
      const { error, data } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/confirm?next=/pengajuan`,
        },
      });

      console.log("Supabase OTP response:", { error, data });

      if (error) {
        throw error;
      }

      setEmailSent(true);
    } catch (err: unknown) {

      if (err instanceof Error) {
        const msg = err.message;
        const name = err.name;

        if (name === "AuthRetryableFetchError" || msg === "{}") {
          setError("Tidak bisa terhubung ke server!");
        } else if (msg.includes("rate limit") || msg.includes("too many requests")) {
          setError("Terlalu banyak percobaan. Coba lagi beberapa menit lagi!");
        } else if (msg.includes("invalid email") || msg.includes("unable to validate")) {
          setError("Format email tidak valid!");
        } else if (msg.includes("not authorized") || msg.includes("Signups not allowed")) {
          setError("Email ini tidak terdaftar. Hubungi BAAK.");
        } else {
          setError(msg || "Terjadi kesalahan. Coba lagi.");
        }
      } else {
        setError("Terjadi kesalahan. Coba lagi.");
      }
    } finally {
      setIsLoading(false);
    }
  };



  if (emailSent) {
    return (
      <div className={cn("flex flex-col gap-6", className)} {...props}>
        <Card>
          <CardHeader className="items-center text-center">
            <div className="mb-2">
              <Image
                src="/logo-um.png"
                alt="Logo Universitas Muhammadiyah Pontianak"
                width={220}
                height={70}
                priority
                className="object-contain"
              />
            </div>
            <CardTitle className="text-xl">Cek Email Kamu !</CardTitle>
            <CardDescription>
              Link masuk sudah dikirim ke <strong>{email}</strong>. Klik link di
              email untuk melanjutkan.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-3">
              <p className="text-xs text-center text-muted-foreground">
                Tidak menerima email?{" "}
                <button
                  type="button"
                  onClick={() => setEmailSent(false)}
                  className="underline text-blue-600 hover:text-blue-800"
                >
                  Kirim ulang
                </button>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card>
        <CardHeader className="items-center text-center">
          <div className="mb-2">
            <Image
              src="/logo-um.png"
              alt="Logo Universitas Muhammadiyah Pontianak"
              width={220}
              height={70}
              priority
              className="object-contain"
            />
          </div>
          <CardTitle className="text-xl">Mailman v.1.0.0</CardTitle>
          <CardDescription>
            Masukan Email institusi yang telah terdaftar
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin}>
            <div className="flex flex-col gap-6">
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="m@example.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              {error && <p className="text-sm text-red-500">{error}</p>}
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? "Mengirim link..." : "Kirim Link Masuk"}
              </Button>
            </div>
            <div className="mt-4 text-center text-sm">
              Belum punya email institusi?, Hubungi <u>Admin Prodi anda</u>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
