'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api, money } from '@/lib/api';
import type { Product } from '@/lib/types';
import { Empty, ErrorNote, Loading } from '@/components/States';
import { PageHeader } from '@/components/admin/PageHeader';
import { Table, Td } from '@/components/admin/Table';
import { ProductImage } from '@/components/ProductImage';
import { PencilIcon, PlusIcon, TrashIcon } from '@/components/Icons';

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  const load = () => {
    const q = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
    api<Product[]>(`/products/admin/all${q}`).then(setProducts).catch((e) => setError(e.message));
  };

  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [search]); // eslint-disable-line react-hooks/exhaustive-deps

  const remove = async (p: Product) => {
    if (!confirm(`Delete "${p.name}"? This can't be undone. Past orders keep their copy of the name and price.`)) return;
    try { await api(`/products/${p.id}`, { method: 'DELETE' }); load(); }
    catch (e) { setError((e as Error).message); }
  };

  return (
    <>
      <PageHeader
        title="Products"
        sub={products ? `${products.length} product${products.length === 1 ? '' : 's'}` : undefined}
        action={<Link href="/admin/products/new" className="btn-primary"><PlusIcon /> Add product</Link>}
      />
      <input className="input mb-4 max-w-sm" placeholder="Search by name or description" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search products" />
      {error && <div className="mb-4"><ErrorNote message={error} /></div>}
      {!products && !error && <Loading />}
      {products?.length === 0 && <Empty title="No products found">Add your first product to start selling.</Empty>}
      {products && products.length > 0 && (
        <Table head={['Product', 'Category', 'Price', 'Stock', 'Visibility', '']}>
          {products.map((p) => (
            <tr key={p.id} className="hover:bg-paper/50">
              <Td>
                <div className="flex items-center gap-3">
                  <ProductImage src={p.image} alt="" className="h-11 w-11 shrink-0 rounded-lg" />
                  <Link href={`/admin/products/${p.id}`} className="font-semibold hover:text-moss">{p.name}</Link>
                </div>
              </Td>
              <Td className="text-muted">{p.category?.name ?? 'None'}</Td>
              <Td className="font-semibold">{money(p.price)}</Td>
              <Td className={p.stock === 0 ? 'font-semibold text-danger' : p.stock <= 5 ? 'font-semibold text-[#8A5A12]' : ''}>{p.stock}</Td>
              <Td>{p.isActive ? <span className="text-moss">Visible</span> : <span className="text-muted">Hidden</span>}</Td>
              <Td>
                <div className="flex justify-end gap-1">
                  <Link href={`/admin/products/${p.id}`} className="rounded-lg p-2 text-muted hover:bg-paper hover:text-ink" aria-label={`Edit ${p.name}`}><PencilIcon /></Link>
                  <button onClick={() => remove(p)} className="rounded-lg p-2 text-muted hover:bg-red-50 hover:text-danger" aria-label={`Delete ${p.name}`}><TrashIcon /></button>
                </div>
              </Td>
            </tr>
          ))}
        </Table>
      )}
    </>
  );
}
