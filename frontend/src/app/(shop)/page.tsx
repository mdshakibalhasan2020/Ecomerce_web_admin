'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import type { Category, Product } from '@/lib/types';
import { ProductCard } from '@/components/ProductCard';
import { Empty, ErrorNote, Loading } from '@/components/States';
import { SearchIcon } from '@/components/Icons';

export default function HomePage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState('');
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');

  useEffect(() => {
    api<Category[]>('/categories').then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    const params = new URLSearchParams({ sort });
    if (categoryId) params.set('categoryId', String(categoryId));
    if (search.trim()) params.set('search', search.trim());
    const t = setTimeout(() => {
      api<Product[]>(`/products?${params}`)
        .then((p) => { setProducts(p); setError(''); })
        .catch((e) => setError(e.message));
    }, 250);
    return () => clearTimeout(t);
  }, [categoryId, search, sort]);

  const shown = categories.filter((c) => (c.productCount ?? 0) > 0);
  const active = categories.find((c) => c.id === categoryId);

  return (
    <>
      <section className="pb-10 pt-14 sm:pt-20">
        <h1 className="max-w-4xl text-[2.6rem] font-extrabold leading-[1.02] sm:text-6xl lg:text-7xl">
          Everyday objects, made to be used for years.
        </h1>
        <p className="mt-5 max-w-xl text-lg text-muted">
          A small catalog of kitchen, home and desk goods. Every item ships within two days.
        </p>
      </section>

      <section aria-label="Filter products" className="sticky top-16 z-20 -mx-4 border-y border-line bg-paper/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex gap-2 overflow-x-auto pb-1 md:pb-0">
            <Chip on={categoryId === null} onClick={() => setCategoryId(null)}>Everything</Chip>
            {shown.map((c) => (
              <Chip key={c.id} on={categoryId === c.id} onClick={() => setCategoryId(c.id)}>
                {c.name}
              </Chip>
            ))}
          </div>
          <div className="flex gap-2">
            <label className="relative flex-1 md:w-64">
              <span className="sr-only">Search products</span>
              <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input className="input rounded-full pl-9" placeholder="Search" value={search} onChange={(e) => setSearch(e.target.value)} />
            </label>
            <label>
              <span className="sr-only">Sort by</span>
              <select className="input rounded-full pr-8" value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="newest">Newest</option>
                <option value="price_asc">Price: low to high</option>
                <option value="price_desc">Price: high to low</option>
              </select>
            </label>
          </div>
        </div>
      </section>

      <section className="pt-8">
        {active?.description && <p className="mb-6 max-w-2xl text-muted">{active.description}</p>}
        {error && <ErrorNote message={`Couldn't load products. ${error}`} />}
        {!products && !error && <Loading label="Loading products…" />}
        {products && products.length === 0 && (
          <Empty title="No products match">Try a different search or pick another category.</Empty>
        )}
        {products && products.length > 0 && (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-3">
            {products.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </section>
    </>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={on}
      className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
        on ? 'bg-moss text-white' : 'border border-line bg-white text-ink hover:border-ink'
      }`}
    >
      {children}
    </button>
  );
}
