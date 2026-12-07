'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Logo } from '@/components/Logo';
import { Loading } from '@/components/States';

const NAV = [
  { href: '/admin', label: 'Overview' },
  { href: '/admin/products', label: 'Products' },
  { href: '/admin/categories', label: 'Categories' },
  { href: '/admin/orders', label: 'Orders' },
  { href: '/admin/users', label: 'Users' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const path = usePathname();
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace('/login?next=/admin');
    else if (user.role !== 'admin') router.replace('/');
  }, [user, loading, router]);

  useEffect(() => setMenu(false), [path]);

  if (loading || user?.role !== 'admin') return <div className="px-6"><Loading label="Checking access…" /></div>;

  const isActive = (href: string) => (href === '/admin' ? path === href : path.startsWith(href));

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[232px_1fr]">
      <aside className={`${menu ? 'block' : 'hidden'} fixed inset-0 z-40 bg-moss-dark p-5 text-white lg:sticky lg:top-0 lg:block lg:h-screen`}>
        <div className="flex items-center justify-between">
          <Logo href="/admin" light />
          <button className="text-sm text-white/70 lg:hidden" onClick={() => setMenu(false)}>Close</button>
        </div>
        <p className="mt-1 text-xs text-white/50">Store admin</p>
        <nav className="mt-8 space-y-1">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`block rounded-lg px-3 py-2 text-sm font-medium ${isActive(n.href) ? 'bg-white text-moss-dark' : 'text-white/80 hover:bg-white/10'}`}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="absolute bottom-5 left-5 right-5 space-y-1 border-t border-white/15 pt-4 text-sm">
          <p className="truncate text-white/60">{user.email}</p>
          <Link href="/" className="block text-white/80 hover:text-white">View store</Link>
          <button onClick={() => { logout(); router.push('/'); }} className="text-white/80 hover:text-white">Sign out</button>
        </div>
      </aside>
      <div className="min-w-0">
        <div className="flex items-center justify-between border-b border-line bg-white px-4 py-3 lg:hidden">
          <Logo href="/admin" />
          <button className="btn-ghost px-4 py-1.5" onClick={() => setMenu(true)}>Menu</button>
        </div>
        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8">{children}</main>
      </div>
    </div>
  );
}
