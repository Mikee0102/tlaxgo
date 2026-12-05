import Navbar from '@/components/layout/Navbar';

/** Páginas abiertas sin iniciar sesión (el mapa). Guardar favoritos sí pide cuenta. */
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-slate-950 text-slate-200">
      <Navbar />
      <main className="w-full flex-1">{children}</main>
    </div>
  );
}
