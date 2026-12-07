'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api, money, shortDate } from '@/lib/api';
import type { Stats } from '@/lib/types';
import { ErrorNote, Loading } from '@/components/States';
import { StatusBadge } from '@/components/StatusBadge';
import { PageHeader } from '@/components/admin/PageHeader';
import { Table, Td } from '@/components/admin/Table';

export default function AdminOverview() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState('');

  useEffect(() => { api<Stats>('/stats').then(setStats).catch((e) => setError(e.message)); }, []);

  if (error) return <ErrorNote message={error} />;
  if (!stats) return <Loading />;

  const pending = stats.byStatus.find((s) => s.status === 'pending')?.count ?? 0;

  return (
    <>
      <PageHeader title="Overview" sub="How the store is doing right now." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Metric label="Revenue (excl. cancelled)" value={money(stats.revenue)} strong />
        <Metric label="Orders" value={stats.orders} note={pending ? `${pending} waiting to be processed` : 'Nothing waiting'} href="/admin/orders" />
        <Metric label="Products" value={stats.products} href="/admin/products" />
        <Metric label="Customers" value={stats.customers} href="/admin/users" />
      </div>

      <div className="mt-10 grid gap-8 xl:grid-cols-[1fr_320px]">
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xl font-bold">Latest orders</h2>
            <Link href="/admin/orders" className="text-sm font-semibold text-moss hover:underline">All orders</Link>
          </div>
          {stats.recent.length === 0 ? (
            <p className="panel p-6 text-sm text-muted">No orders yet. They&apos;ll show up here as soon as a customer checks out.</p>
          ) : (
            <Table head={['Order', 'Customer', 'Date', 'Status', 'Total']}>
              {stats.recent.map((o) => (
                <tr key={o.id} className="hover:bg-paper/50">
                  <Td><Link href={`/admin/orders/${o.id}`} className="font-semibold text-moss hover:underline">#{o.id}</Link></Td>
                  <Td>{o.shippingName}</Td>
                  <Td className="text-muted">{shortDate(o.createdAt)}</Td>
                  <Td><StatusBadge status={o.status} /></Td>
                  <Td className="font-semibold">{money(o.total)}</Td>
                </tr>
              ))}
            </Table>
          )}
        </section>
        <section>
          <h2 className="mb-3 text-xl font-bold">Running low</h2>
          <div className="panel divide-y divide-line">
            {stats.lowStock.length === 0 && <p className="p-5 text-sm text-muted">Every product has more than 5 in stock.</p>}
            {stats.lowStock.map((p) => (
              <Link key={p.id} href={`/admin/products/${p.id}`} className="flex items-center justify-between gap-3 px-5 py-3 text-sm hover:bg-paper/50">
                <span className="truncate">{p.name}</span>
                <span className={`shrink-0 font-semibold ${p.stock === 0 ? 'text-danger' : 'text-[#8A5A12]'}`}>
                  {p.stock === 0 ? 'Out of stock' : `${p.stock} left`}
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

function Metric({ label, value, note, href, strong }: { label: string; value: React.ReactNode; note?: string; href?: string; strong?: boolean }) {
  const body = (
    <div className={`h-full rounded-xl p-5 ${strong ? 'bg-moss text-white' : 'panel'}`}>
      <p className={`text-sm ${strong ? 'text-white/75' : 'text-muted'}`}>{label}</p>
      <p className="mt-2 font-display text-3xl font-extrabold">{value}</p>
      {note && <p className="mt-1 text-xs text-muted">{note}</p>}
    </div>
  );
  return href ? <Link href={href} className="block hover:opacity-90">{body}</Link> : body;
}
