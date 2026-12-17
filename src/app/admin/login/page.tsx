import LoginForm from "@/components/admin/LoginForm";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export default function LoginPage() {
  return (
    <main className="flex-1 flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-card border border-border rounded-xl p-8 flex flex-col gap-6">
        <h1 className="text-3xl font-black font-syne tracking-tighter text-white">FEGE <span className="text-primary">Admin</span></h1>
        {isSupabaseConfigured
          ? <LoginForm />
          : <p className="text-base text-muted">The database isn&apos;t connected yet. Follow <strong className="text-white">supabase/README.md</strong> in the project to finish the setup.</p>}
      </div>
    </main>
  );
}
