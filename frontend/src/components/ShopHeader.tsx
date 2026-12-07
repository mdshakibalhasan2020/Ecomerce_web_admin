'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Logo } from './Logo';
import { BagIcon, UserIcon } from './Icons';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';

export function ShopHeader() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />
        <nav className="flex items-center gap-1 sm:gap-2">
          <Link href="/" className="hidden rounded-full px-3 py-2 text-sm font-medium hover:bg-white sm:block">Shop</Link>
          <div className="relative">
            <button
              onClick={() => (user ? setOpen((o) => !o) : router.push('/login'))}
              className="flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium hover:bg-white"
              aria-expanded={user ? open : undefined}
            >
              <UserIcon />
              <span className="hidden sm:inline">{user ? user.name.split(' ')[0] : 'Sign in'}</span>
            </button>
            {user && open && (
              <div className="absolute right-0 mt-2 w-48 overflow-hidden rounded-xl border border-line bg-white py-1 text-sm shadow-lg" onMouseLeave={() => setOpen(false)}>
                <Link href="/account/orders" className="block px-4 py-2 hover:bg-paper" onClick={() => setOpen(false)}>My orders</Link>
                <button className="block w-full px-4 py-2 text-left hover:bg-paper" onClick={() => { logout(); setOpen(false); router.push('/'); }}>
                  Sign out
                </button>
              </div>
            )}
          </div>
          <Link href="/cart" className="relative flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white hover:bg-moss-dark">
            <BagIcon className="h-4 w-4" />
            <span>Cart</span>
            {count > 0 && (
              <span className="ml-0.5 rounded-full bg-marigold px-1.5 text-xs font-bold text-ink">{count}</span>
            )}
          </Link>
        </nav>
      </div>
    </header>
  );
}
