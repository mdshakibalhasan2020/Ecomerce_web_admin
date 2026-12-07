'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { api, uploadImage } from '@/lib/api';
import type { Category, Product } from '@/lib/types';
import { ErrorNote } from '../States';
import { ProductImage } from '../ProductImage';

export function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState({
    name: product?.name ?? '',
    description: product?.description ?? '',
    price: product?.price?.toString() ?? '',
    stock: product?.stock?.toString() ?? '0',
    image: product?.image ?? '',
    categoryId: product?.category?.id?.toString() ?? '',
    isActive: product?.isActive ?? true,
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => { api<Category[]>('/categories').then(setCategories).catch(() => {}); }, []);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm({ ...form, [k]: e.target.value });

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try { setForm((f) => ({ ...f, image: '' })); const url = await uploadImage(file); setForm((f) => ({ ...f, image: url })); }
    catch (err) { setError((err as Error).message); }
    finally { setUploading(false); if (fileRef.current) fileRef.current.value = ''; }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const payload = {
      name: form.name,
      description: form.description,
      price: Number(form.price),
      stock: Number(form.stock),
      image: form.image || undefined,
      categoryId: form.categoryId ? Number(form.categoryId) : null,
      isActive: form.isActive,
    };
    try {
      if (product) await api(`/products/${product.id}`, { method: 'PATCH', json: payload });
      else await api('/products', { method: 'POST', json: payload });
      router.push('/admin/products');
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[1fr_300px]">
      <div className="panel space-y-5 p-6">
        {error && <ErrorNote message={error} />}
        <div><label className="label" htmlFor="name">Name</label><input id="name" className="input" required minLength={2} value={form.name} onChange={set('name')} /></div>
        <div>
          <label className="label" htmlFor="desc">Description</label>
          <textarea id="desc" className="input min-h-40" required minLength={5} value={form.description} onChange={set('description')} />
        </div>
        <div className="grid gap-5 sm:grid-cols-3">
          <div><label className="label" htmlFor="price">Price (Tk)</label><input id="price" type="number" step="0.01" min="0.01" className="input" required value={form.price} onChange={set('price')} /></div>
          <div><label className="label" htmlFor="stock">Stock</label><input id="stock" type="number" min="0" step="1" className="input" required value={form.stock} onChange={set('stock')} /></div>
          <div>
            <label className="label" htmlFor="cat">Category</label>
            <select id="cat" className="input" value={form.categoryId} onChange={set('categoryId')}>
              <option value="">No category</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>
        <label className="flex items-center gap-3 text-sm">
          <input type="checkbox" className="h-4 w-4 accent-moss" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
          Show this product in the store
        </label>
      </div>

      <div className="space-y-4">
        <div className="panel p-5">
          <p className="label">Image</p>
          <ProductImage src={form.image} alt="Product preview" className="aspect-square w-full rounded-lg" />
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFile} />
          <button type="button" className="btn-ghost mt-3 w-full" onClick={() => fileRef.current?.click()} disabled={uploading}>
            {uploading ? 'Uploading…' : form.image ? 'Replace image' : 'Upload image'}
          </button>
          <label className="label mt-4 text-xs text-muted" htmlFor="imgurl">Or paste an image URL</label>
          <input id="imgurl" className="input" value={form.image} onChange={set('image')} placeholder="https://…" />
        </div>
        <div className="flex gap-3">
          <button className="btn-primary flex-1" disabled={busy || uploading}>{busy ? 'Saving…' : product ? 'Save changes' : 'Create product'}</button>
          <button type="button" className="btn-ghost" onClick={() => router.push('/admin/products')}>Cancel</button>
        </div>
      </div>
    </form>
  );
}
