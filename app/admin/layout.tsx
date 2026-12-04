import AuthGuard from '@/components/auth/AuthGuard';
import Navbar from '@/components/layout/Navbar';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard requireAdmin>
      <div className="flex min-h-dvh flex-col bg-slate-950 text-slate-200">
        <Navbar />
        <main className="w-full flex-1">{children}</main>
      </div>
    </AuthGuard>
  );
}
