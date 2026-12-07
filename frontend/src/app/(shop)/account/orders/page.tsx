'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api, money, shortDate } from '@/lib/api';
import type { Order } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';
import { Empty, ErrorNote, Loading } from '@/components/States';
import { StatusBadge } from '@/components/StatusBadge';
import { ProductImage } from '@/components/ProductImage';

export default function MyOrdersPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState('');

  const load = () => api<Order[]>('/orders/mine').then(setOrders).catch((e) => setError(e.message));

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace('/login?next=/account/orders');
    else load();
  }, [user, loading, router]);

  const cancel = async (id: number) => {
    if (!confirm(`Cancel order #${id}?`)) return;
    try { await api(`/orders/${id}/cancel`, { method: 'POST' }); load(); }
    catch (e) { setError((e as Error).message); }
  };

  return (
    <div className="pt-10">
      <h1 className="text-4xl font-extrabold">My orders</h1>
      <div className="mt-8 space-y-5">
        {error && <ErrorNote message={error} />}
        {!orders && !error && <Loading />}
        {orders?.length === 0 && (
          <Empty title="No orders yet"><Link href="/" className="font-semibold text-moss underline">Start shopping</Link></Empty>
        )}
        {orders?.map((o) => (
          <article key={o.id} className="panel p-5">
            <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
              <div>
                <h2 className="text-lg font-bold">Order #{o.id}</h2>
                <p className="text-sm text-muted">Placed {shortDate(o.createdAt)}</p>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status={o.status} />
                <span className="font-display text-lg font-bold">{money(o.total)}</span>
              </div>
            </header>
            <ul className="mt-4 space-y-3">
              {o.items.map((i) => (
                <li key={i.id} className="flex items-center gap-3 text-sm">
                  <ProductImage src={i.productImage} alt={i.productName} className="h-12 w-12 rounded-lg" />
                  <span className="flex-1">{i.productName} <span className="text-muted">× {i.quantity}</span></span>
                  <span>{money(i.unitPrice * i.quantity)}</span>
                </li>
              ))}
            </ul>
            <footer className="mt-4 flex flex-wrap items-end justify-between gap-3 text-sm text-muted">
              <p>Delivering to {o.shippingName}, {o.address}</p>
              {o.status === 'pending' && (
                <button onClick={() => cancel(o.id)} className="font-semibold text-danger hover:underline">Cancel order</button>
              )}
            </footer>
          </article>
        ))}
      </div>
    </div>
  );
}
