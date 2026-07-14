import { LoginForm } from "@/components/login-form";

export default function Home() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-sm px-4">
        <LoginForm />
      </div>
    </main>
  );
}
