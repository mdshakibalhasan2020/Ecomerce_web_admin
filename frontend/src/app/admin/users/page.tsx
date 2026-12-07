'use client';
import { useCallback, useEffect, useState } from 'react';
import { api, shortDate } from '@/lib/api';
import type { Role, User } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';
import { ErrorNote, Loading } from '@/components/States';
import { PageHeader } from '@/components/admin/PageHeader';
import { Table, Td } from '@/components/admin/Table';
import { Drawer } from '@/components/admin/Drawer';
import { PencilIcon, PlusIcon, TrashIcon } from '@/components/Icons';

export default function AdminUsers() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState<User[] | null>(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<User | 'new' | null>(null);

  const load = useCallback(() => api<User[]>('/users').then(setUsers).catch((e) => setError(e.message)), []);
  useEffect(() => { load(); }, [load]);
  const close = useCallback(() => setEditing(null), []);

  const remove = async (u: User) => {
    if (!confirm(`Delete ${u.name} (${u.email})? Their past orders are kept.`)) return;
    try { await api(`/users/${u.id}`, { method: 'DELETE' }); load(); }
    catch (e) { setError((e as Error).message); }
  };

  return (
    <>
      <PageHeader title="Users" sub="Customers and admins who can sign in." action={<button className="btn-primary" onClick={() => setEditing('new')}><PlusIcon /> Add user</button>} />
      {error && <div className="mb-4"><ErrorNote message={error} /></div>}
      {!users && !error && <Loading />}
      {users && (
        <Table head={['Name', 'Email', 'Role', 'Joined', '']}>
          {users.map((u) => (
            <tr key={u.id} className="hover:bg-paper/50">
              <Td className="font-semibold">{u.name}{u.id === me?.id && <span className="ml-2 text-xs font-normal text-muted">(you)</span>}</Td>
              <Td>{u.email}</Td>
              <Td>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${u.role === 'admin' ? 'bg-ink text-white' : 'bg-moss-light text-moss-dark'}`}>{u.role}</span>
              </Td>
              <Td className="text-muted">{shortDate(u.createdAt)}</Td>
              <Td>
                <div className="flex justify-end gap-1">
                  <button onClick={() => setEditing(u)} className="rounded-lg p-2 text-muted hover:bg-paper hover:text-ink" aria-label={`Edit ${u.name}`}><PencilIcon /></button>
                  {u.id !== me?.id && (
                    <button onClick={() => remove(u)} className="rounded-lg p-2 text-muted hover:bg-red-50 hover:text-danger" aria-label={`Delete ${u.name}`}><TrashIcon /></button>
                  )}
                </div>
              </Td>
            </tr>
          ))}
        </Table>
      )}
      <Drawer title={editing === 'new' ? 'Add user' : 'Edit user'} open={editing !== null} onClose={close}>
        {editing && (
          <UserForm key={editing === 'new' ? 'new' : editing.id} user={editing === 'new' ? undefined : editing} isSelf={editing !== 'new' && editing.id === me?.id} onDone={() => { close(); load(); }} />
        )}
      </Drawer>
    </>
  );
}

function UserForm({ user, isSelf, onDone }: { user?: User; isSelf: boolean; onDone: () => void }) {
  const [form, setForm] = useState({ name: user?.name ?? '', email: user?.email ?? '', password: '', role: (user?.role ?? 'customer') as Role });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const json = { ...form, password: form.password || undefined };
      if (user) await api(`/users/${user.id}`, { method: 'PATCH', json });
      else await api('/users', { method: 'POST', json });
      onDone();
    } catch (err) { setError((err as Error).message); setBusy(false); }
  };

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm({ ...form, [k]: e.target.value });

  return (
    <form onSubmit={submit} className="space-y-5">
      {error && <ErrorNote message={error} />}
      <div><label className="label" htmlFor="un">Name</label><input id="un" className="input" required minLength={2} value={form.name} onChange={set('name')} /></div>
      <div><label className="label" htmlFor="ue">Email</label><input id="ue" type="email" className="input" required value={form.email} onChange={set('email')} /></div>
      <div>
        <label className="label" htmlFor="up">{user ? 'New password (leave blank to keep)' : 'Password'}</label>
        <input id="up" type="password" className="input" required={!user} minLength={6} value={form.password} onChange={set('password')} autoComplete="new-password" />
      </div>
      <div>
        <label className="label" htmlFor="ur">Role</label>
        <select id="ur" className="input" value={form.role} onChange={set('role')} disabled={isSelf}>
          <option value="customer">Customer</option>
          <option value="admin">Admin</option>
        </select>
        {isSelf && <p className="mt-1.5 text-xs text-muted">You can&apos;t change your own role.</p>}
      </div>
      <button className="btn-primary w-full" disabled={busy}>{busy ? 'Saving…' : user ? 'Save changes' : 'Create user'}</button>
    </form>
  );
}
