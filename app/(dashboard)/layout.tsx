import Navbar from '@/components/layout/Navbar';
import AuthGuard from '@/components/auth/AuthGuard';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <div className="flex min-h-dvh flex-col bg-slate-950 text-slate-200">
        <Navbar />
        <main className="w-full flex-1">{children}</main>
      </div>
    </AuthGuard>
  );
}
