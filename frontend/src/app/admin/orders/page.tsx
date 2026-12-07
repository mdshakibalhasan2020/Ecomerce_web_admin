'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api, money, shortDate } from '@/lib/api';
import type { Order, OrderStatus } from '@/lib/types';
import { Empty, ErrorNote, Loading } from '@/components/States';
import { StatusBadge } from '@/components/StatusBadge';
import { PageHeader } from '@/components/admin/PageHeader';
import { Table, Td } from '@/components/admin/Table';
import { TrashIcon } from '@/components/Icons';

const STATUSES: OrderStatus[] = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [filter, setFilter] = useState<OrderStatus | ''>('');
  const [error, setError] = useState('');

  const load = () => api<Order[]>(`/orders${filter ? `?status=${filter}` : ''}`).then(setOrders).catch((e) => setError(e.message));
  useEffect(() => { setOrders(null); load(); }, [filter]); // eslint-disable-line react-hooks/exhaustive-deps

  const setStatus = async (o: Order, status: OrderStatus) => {
    if (status === 'cancelled' && !confirm(`Cancel order #${o.id}? Its items go back into stock.`)) return;
    try { await api(`/orders/${o.id}`, { method: 'PATCH', json: { status } }); load(); }
    catch (e) { setError((e as Error).message); }
  };

  const remove = async (o: Order) => {
    if (!confirm(`Delete order #${o.id} permanently? Stock is not returned; cancel it first if you want that.`)) return;
    try { await api(`/orders/${o.id}`, { method: 'DELETE' }); load(); }
    catch (e) { setError((e as Error).message); }
  };

  return (
    <>
      <PageHeader title="Orders" sub="Update an order's status as it moves from packing to delivery." />
      <div className="mb-4 flex flex-wrap gap-2">
        {(['', ...STATUSES] as const).map((s) => (
          <button
            key={s || 'all'}
            onClick={() => setFilter(s)}
            aria-pressed={filter === s}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium capitalize ${filter === s ? 'bg-ink text-white' : 'border border-line bg-white hover:border-ink'}`}
          >
            {s || 'All'}
          </button>
        ))}
      </div>
      {error && <div className="mb-4"><ErrorNote message={error} /></div>}
      {!orders && !error && <Loading />}
      {orders?.length === 0 && <Empty title={filter ? `No ${filter} orders` : 'No orders yet'} />}
      {orders && orders.length > 0 && (
        <Table head={['Order', 'Customer', 'Date', 'Items', 'Total', 'Status', '']}>
          {orders.map((o) => (
            <tr key={o.id} className="hover:bg-paper/50">
              <Td><Link href={`/admin/orders/${o.id}`} className="font-semibold text-moss hover:underline">#{o.id}</Link></Td>
              <Td>
                <p>{o.shippingName}</p>
                <p className="text-xs text-muted">{o.user?.email ?? 'Deleted account'}</p>
              </Td>
              <Td className="text-muted">{shortDate(o.createdAt)}</Td>
              <Td>{o.items.reduce((n, i) => n + i.quantity, 0)}</Td>
              <Td className="font-semibold">{money(o.total)}</Td>
              <Td>
                {o.status === 'cancelled' ? <StatusBadge status="cancelled" /> : (
                  <select
                    className="rounded-full border border-line bg-white px-3 py-1 text-sm capitalize"
                    value={o.status}
                    onChange={(e) => setStatus(o, e.target.value as OrderStatus)}
                    aria-label={`Status for order ${o.id}`}
                  >
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                )}
              </Td>
              <Td>
                <button onClick={() => remove(o)} className="rounded-lg p-2 text-muted hover:bg-red-50 hover:text-danger" aria-label={`Delete order ${o.id}`}><TrashIcon /></button>
              </Td>
            </tr>
          ))}
        </Table>
      )}
    </>
  );
}
