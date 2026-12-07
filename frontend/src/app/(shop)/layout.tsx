import { ShopHeader } from '@/components/ShopHeader';
import { Logo } from '@/components/Logo';

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <ShopHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-20 sm:px-6">{children}</main>
      <footer className="bg-moss-dark text-white/80">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-12 sm:flex-row sm:items-end sm:justify-between sm:px-6">
          <div>
            <Logo light size="lg" />
            <p className="mt-4 text-sm tracking-wide text-white/75">Precision. Form. Innovation.</p>
          </div>
          <p className="text-sm text-white/60">© {new Date().getFullYear()} ContourLab</p>
        </div>
      </footer>
    </div>
  );
}
