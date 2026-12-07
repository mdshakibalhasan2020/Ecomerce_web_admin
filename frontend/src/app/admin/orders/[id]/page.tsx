'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api, money, shortDate } from '@/lib/api';
import type { Order, OrderStatus } from '@/lib/types';
import { ErrorNote, Loading } from '@/components/States';
import { StatusBadge } from '@/components/StatusBadge';
import { ProductImage } from '@/components/ProductImage';
import { PageHeader } from '@/components/admin/PageHeader';

const STATUSES: OrderStatus[] = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

export default function AdminOrderDetail({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [form, setForm] = useState({ shippingName: '', phone: '', address: '', note: '' });
  const [error, setError] = useState('');
  const [saved, setSaved] = useState('');

  const apply = (o: Order) => {
    setOrder(o);
    setForm({ shippingName: o.shippingName, phone: o.phone, address: o.address, note: o.note ?? '' });
  };

  useEffect(() => { api<Order>(`/orders/${params.id}`).then(apply).catch((e) => setError(e.message)); }, [params.id]);

  const patch = async (json: object, message: string) => {
    setError(''); setSaved('');
    try { apply(await api<Order>(`/orders/${params.id}`, { method: 'PATCH', json })); setSaved(message); }
    catch (e) { setError((e as Error).message); }
  };

  const setStatus = (status: OrderStatus) => {
    if (status === 'cancelled' && !confirm('Cancel this order? Its items go back into stock.')) return;
    patch({ status }, `Status changed to ${status}.`);
  };

  const remove = async () => {
    if (!confirm(`Delete order #${params.id} permanently?`)) return;
    try { await api(`/orders/${params.id}`, { method: 'DELETE' }); router.push('/admin/orders'); }
    catch (e) { setError((e as Error).message); }
  };

  if (!order) return error ? <ErrorNote message={error} /> : <Loading />;

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value });

  return (
    <>
      <Link href="/admin/orders" className="text-sm text-muted hover:text-ink">Back to orders</Link>
      <div className="mt-2">
        <PageHeader
          title={`Order #${order.id}`}
          sub={`Placed ${shortDate(order.createdAt)} by ${order.user ? `${order.user.name} (${order.user.email})` : 'a deleted account'}`}
          action={<button onClick={remove} className="btn-danger">Delete order</button>}
        />
      </div>
      {error && <div className="mb-4"><ErrorNote message={error} /></div>}
      {saved && <p className="mb-4 rounded-lg bg-moss-light px-4 py-3 text-sm text-moss-dark" role="status">{saved}</p>}

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <section className="panel p-6">
          <h2 className="text-lg font-bold">Items</h2>
          <ul className="mt-4 divide-y divide-line">
            {order.items.map((i) => (
              <li key={i.id} className="flex items-center gap-4 py-3 text-sm">
                <ProductImage src={i.productImage} alt="" className="h-14 w-14 rounded-lg" />
                <div className="flex-1">
                  <p className="font-semibold">{i.productName}</p>
                  <p className="text-muted">{money(i.unitPrice)} × {i.quantity}</p>
                </div>
                <p className="font-semibold">{money(i.unitPrice * i.quantity)}</p>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex justify-between border-t border-line pt-4 font-display text-xl font-bold">
            <span>Total</span><span>{money(order.total)}</span>
          </div>
        </section>

        <div className="space-y-6">
          <section className="panel p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Status</h2>
              <StatusBadge status={order.status} />
            </div>
            {order.status === 'cancelled' ? (
              <p className="mt-3 text-sm text-muted">This order was cancelled and its stock returned.</p>
            ) : (
              <div className="mt-4 grid grid-cols-2 gap-2">
                {STATUSES.map((s) => (
                  <button
                    key={s}
                    disabled={s === order.status}
                    onClick={() => setStatus(s)}
                    className={`rounded-lg border px-3 py-2 text-sm font-medium capitalize ${s === order.status ? 'border-moss bg-moss text-white' : s === 'cancelled' ? 'border-line bg-white text-danger hover:border-danger' : 'border-line bg-white hover:border-ink'}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </section>

          <form className="panel space-y-4 p-6" onSubmit={(e) => { e.preventDefault(); patch({ ...form, note: form.note }, 'Delivery details saved.'); }}>
            <h2 className="text-lg font-bold">Delivery details</h2>
            <div><label className="label" htmlFor="sn">Name</label><input id="sn" className="input" required minLength={2} value={form.shippingName} onChange={set('shippingName')} /></div>
            <div><label className="label" htmlFor="ph">Phone</label><input id="ph" className="input" required minLength={5} value={form.phone} onChange={set('phone')} /></div>
            <div><label className="label" htmlFor="ad">Address</label><textarea id="ad" className="input min-h-20" required minLength={5} value={form.address} onChange={set('address')} /></div>
            <div><label className="label" htmlFor="nt">Note</label><input id="nt" className="input" value={form.note} onChange={set('note')} /></div>
            <button className="btn-ghost w-full">Save delivery details</button>
          </form>
        </div>
      </div>
    </>
  );
}
