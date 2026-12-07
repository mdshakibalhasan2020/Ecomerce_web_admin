'use client';
import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/api';
import type { Category } from '@/lib/types';
import { Empty, ErrorNote, Loading } from '@/components/States';
import { PageHeader } from '@/components/admin/PageHeader';
import { Table, Td } from '@/components/admin/Table';
import { Drawer } from '@/components/admin/Drawer';
import { PencilIcon, PlusIcon, TrashIcon } from '@/components/Icons';

export default function AdminCategories() {
  const [items, setItems] = useState<Category[] | null>(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<Category | 'new' | null>(null);

  const load = useCallback(() => api<Category[]>('/categories').then(setItems).catch((e) => setError(e.message)), []);
  useEffect(() => { load(); }, [load]);

  const remove = async (c: Category) => {
    const n = c.productCount ?? 0;
    if (!confirm(`Delete "${c.name}"?${n ? ` Its ${n} product${n === 1 ? '' : 's'} will stay in the store without a category.` : ''}`)) return;
    try { await api(`/categories/${c.id}`, { method: 'DELETE' }); load(); }
    catch (e) { setError((e as Error).message); }
  };

  const close = useCallback(() => setEditing(null), []);

  return (
    <>
      <PageHeader title="Categories" sub="Group products so shoppers can filter the catalog." action={<button className="btn-primary" onClick={() => setEditing('new')}><PlusIcon /> Add category</button>} />
      {error && <div className="mb-4"><ErrorNote message={error} /></div>}
      {!items && !error && <Loading />}
      {items?.length === 0 && <Empty title="No categories yet">Create one, then assign products to it.</Empty>}
      {items && items.length > 0 && (
        <Table head={['Name', 'Description', 'Products', '']}>
          {items.map((c) => (
            <tr key={c.id} className="hover:bg-paper/50">
              <Td className="font-semibold">{c.name}</Td>
              <Td className="max-w-sm truncate text-muted">{c.description || 'None'}</Td>
              <Td>{c.productCount ?? 0}</Td>
              <Td>
                <div className="flex justify-end gap-1">
                  <button onClick={() => setEditing(c)} className="rounded-lg p-2 text-muted hover:bg-paper hover:text-ink" aria-label={`Edit ${c.name}`}><PencilIcon /></button>
                  <button onClick={() => remove(c)} className="rounded-lg p-2 text-muted hover:bg-red-50 hover:text-danger" aria-label={`Delete ${c.name}`}><TrashIcon /></button>
                </div>
              </Td>
            </tr>
          ))}
        </Table>
      )}
      <Drawer title={editing === 'new' ? 'Add category' : 'Edit category'} open={editing !== null} onClose={close}>
        {editing && <CategoryForm key={editing === 'new' ? 'new' : editing.id} category={editing === 'new' ? undefined : editing} onDone={() => { close(); load(); }} />}
      </Drawer>
    </>
  );
}

function CategoryForm({ category, onDone }: { category?: Category; onDone: () => void }) {
  const [name, setName] = useState(category?.name ?? '');
  const [description, setDescription] = useState(category?.description ?? '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const json = { name, description: description || undefined };
      if (category) await api(`/categories/${category.id}`, { method: 'PATCH', json });
      else await api('/categories', { method: 'POST', json });
      onDone();
    } catch (err) { setError((err as Error).message); setBusy(false); }
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      {error && <ErrorNote message={error} />}
      <div><label className="label" htmlFor="cname">Name</label><input id="cname" className="input" required minLength={2} value={name} onChange={(e) => setName(e.target.value)} autoFocus /></div>
      <div><label className="label" htmlFor="cdesc">Description (optional)</label><textarea id="cdesc" className="input min-h-28" value={description} onChange={(e) => setDescription(e.target.value)} /></div>
      <button className="btn-primary w-full" disabled={busy}>{busy ? 'Saving…' : category ? 'Save changes' : 'Create category'}</button>
    </form>
  );
}
