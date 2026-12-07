'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api, money } from '@/lib/api';
import type { Order } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { Empty, ErrorNote, Loading } from '@/components/States';

export default function CheckoutPage() {
  const { user, loading } = useAuth();
  const { lines, subtotal, clear } = useCart();
  const router = useRouter();
  const [form, setForm] = useState({ shippingName: '', phone: '', address: '', note: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [placed, setPlaced] = useState<Order | null>(null);

  useEffect(() => {
    if (!loading && !user) router.replace('/login?next=/checkout');
    if (user) setForm((f) => ({ ...f, shippingName: f.shippingName || user.name }));
  }, [user, loading, router]);

  if (loading || !user) return <Loading />;

  if (placed) {
    return (
      <div className="mx-auto max-w-lg pt-20 text-center">
        <h1 className="text-4xl font-extrabold">Order #{placed.id} placed</h1>
        <p className="mt-4 text-muted">
          We&apos;ve received your order for {money(placed.total)}. You can follow its status from your orders page.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/account/orders" className="btn-primary">View my orders</Link>
          <Link href="/" className="btn-ghost">Keep shopping</Link>
        </div>
      </div>
    );
  }

  if (lines.length === 0) {
    return <div className="pt-10"><Empty title="Nothing to check out"><Link href="/" className="font-semibold text-moss underline">Browse products</Link></Empty></div>;
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const order = await api<Order>('/orders', {
        method: 'POST',
        json: { ...form, note: form.note || undefined, items: lines.map((l) => ({ productId: l.productId, quantity: l.quantity })) },
      });
      clear();
      setPlaced(order);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [k]: e.target.value });

  return (
    <div className="pt-10">
      <h1 className="text-4xl font-extrabold">Checkout</h1>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
        <form onSubmit={submit} className="panel space-y-5 p-6">
          <h2 className="text-xl font-bold">Delivery details</h2>
          {error && <ErrorNote message={error} />}
          <div className="grid gap-5 sm:grid-cols-2">
            <div><label className="label" htmlFor="name">Full name</label><input id="name" className="input" required value={form.shippingName} onChange={set('shippingName')} /></div>
            <div><label className="label" htmlFor="phone">Phone</label><input id="phone" className="input" required minLength={5} value={form.phone} onChange={set('phone')} /></div>
          </div>
          <div><label className="label" htmlFor="address">Address</label><textarea id="address" className="input min-h-24" required minLength={5} value={form.address} onChange={set('address')} /></div>
          <div><label className="label" htmlFor="note">Delivery note (optional)</label><input id="note" className="input" value={form.note} onChange={set('note')} placeholder="e.g. Leave at the front desk" /></div>
          <p className="text-sm text-muted">Payment is collected on delivery.</p>
          <button className="btn-primary w-full sm:w-auto" disabled={busy}>{busy ? 'Placing order…' : `Place order (${money(subtotal)})`}</button>
        </form>
        <aside className="panel h-fit p-6">
          <h2 className="text-lg font-bold">Order summary</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {lines.map((l) => (
              <li key={l.productId} className="flex justify-between gap-3">
                <span>{l.name} <span className="text-muted">× {l.quantity}</span></span>
                <span>{money(l.price * l.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-between border-t border-line pt-4 font-display text-xl font-bold">
            <span>Total</span><span>{money(subtotal)}</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
