'use client';

import { useEffect, useState, FormEvent } from 'react';
import { Plus } from 'lucide-react';
import { api } from '@/lib/api';

interface Complex {
  id: string;
  name: string;
  mosque?: { name: string } | null;
}
interface Mosque {
  id: string;
  name: string;
  isIndependent: boolean;
}
interface Office {
  id: string;
  name: string;
  parentType: 'MOSQUE' | 'COMPLEX';
  mosque?: { name: string } | null;
  complex?: { name: string } | null;
}

type Tab = 'complexes' | 'mosques' | 'offices';

export default function OrganizationsPage() {
  const [tab, setTab] = useState<Tab>('mosques');
  const [complexes, setComplexes] = useState<Complex[]>([]);
  const [mosques, setMosques] = useState<Mosque[]>([]);
  const [offices, setOffices] = useState<Office[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  async function loadAll() {
    try {
      const [c, m, o] = await Promise.all([
        api.get('/organizations/complexes'),
        api.get('/organizations/mosques'),
        api.get('/organizations/offices'),
      ]);
      setComplexes(c.data);
      setMosques(m.data);
      setOffices(o.data);
    } catch {
      setError('تعذّر تحميل الهيكل التنظيمي');
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  return (
    <div className="max-w-4xl space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="font-bold text-lg">الهيكل التنظيمي</h1>
        <button onClick={() => setShowForm((v) => !v)} className="btn-primary h-9 px-4 text-sm flex items-center gap-2">
          <Plus size={16} /> إضافة {tab === 'complexes' ? 'مجمع' : tab === 'mosques' ? 'مسجد' : 'مكتب'}
        </button>
      </div>

      <div className="flex gap-2 border-b border-neutral-200 dark:border-neutral-800">
        {(['mosques', 'complexes', 'offices'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => {
              setTab(t);
              setShowForm(false);
            }}
            className={`px-4 py-2 text-sm border-b-2 -mb-px ${
              tab === t ? 'border-emerald text-emerald font-medium' : 'border-transparent text-neutral-500'
            }`}
          >
            {t === 'mosques' ? 'المساجد' : t === 'complexes' ? 'المجمعات' : 'المكاتب'}
          </button>
        ))}
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {showForm && tab === 'mosques' && (
        <MosqueForm complexes={complexes} onCreated={() => { setShowForm(false); loadAll(); }} />
      )}
      {showForm && tab === 'complexes' && (
        <ComplexForm onCreated={() => { setShowForm(false); loadAll(); }} />
      )}
      {showForm && tab === 'offices' && (
        <OfficeForm mosques={mosques} complexes={complexes} onCreated={() => { setShowForm(false); loadAll(); }} />
      )}

      <div className="card divide-y divide-neutral-100 dark:divide-neutral-800">
        {tab === 'mosques' &&
          mosques.map((m) => (
            <div key={m.id} className="px-4 py-3 text-sm flex items-center justify-between">
              <span>{m.name}</span>
              <span className="badge bg-neutral-100 text-neutral-500 dark:bg-neutral-800">
                {m.isIndependent ? 'مسجد مستقل' : 'ضمن مجمع'}
              </span>
            </div>
          ))}
        {tab === 'complexes' &&
          complexes.map((c) => (
            <div key={c.id} className="px-4 py-3 text-sm flex items-center justify-between">
              <span>{c.name}</span>
              <span className="text-neutral-400 text-xs">{c.mosque?.name ?? 'بلا مسجد بعد'}</span>
            </div>
          ))}
        {tab === 'offices' &&
          offices.map((o) => (
            <div key={o.id} className="px-4 py-3 text-sm flex items-center justify-between">
              <span>{o.name}</span>
              <span className="text-neutral-400 text-xs">{o.mosque?.name ?? o.complex?.name}</span>
            </div>
          ))}
      </div>
    </div>
  );
}

function ComplexForm({ onCreated }: { onCreated: () => void }) {
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    try {
      await api.post('/organizations/complexes', { name });
      onCreated();
    } catch {
      setError('تعذّر إنشاء المجمع (يتطلب صلاحية Admin)');
    }
  }

  return (
    <form onSubmit={submit} className="card p-4 flex gap-2 items-end">
      <div className="flex-1">
        <label className="block text-xs text-neutral-500 mb-1">اسم المجمع</label>
        <input required className="input-field" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <button className="btn-primary h-10 px-5 text-sm">حفظ</button>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </form>
  );
}

function MosqueForm({ complexes, onCreated }: { complexes: Complex[]; onCreated: () => void }) {
  const [name, setName] = useState('');
  const [complexId, setComplexId] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    try {
      await api.post('/organizations/mosques', { name, complexId: complexId || undefined });
      onCreated();
    } catch {
      setError('تعذّر إنشاء المسجد (يتطلب صلاحية Admin)');
    }
  }

  return (
    <form onSubmit={submit} className="card p-4 grid grid-cols-[1fr_1fr_auto] gap-2 items-end">
      <div>
        <label className="block text-xs text-neutral-500 mb-1">اسم المسجد</label>
        <input required className="input-field" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div>
        <label className="block text-xs text-neutral-500 mb-1">المجمع (اختياري)</label>
        <select className="input-field" value={complexId} onChange={(e) => setComplexId(e.target.value)}>
          <option value="">مسجد مستقل</option>
          {complexes.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>
      <button className="btn-primary h-10 px-5 text-sm">حفظ</button>
      {error && <p className="text-xs text-red-600 col-span-3">{error}</p>}
    </form>
  );
}

function OfficeForm({
  mosques,
  complexes,
  onCreated,
}: {
  mosques: Mosque[];
  complexes: Complex[];
  onCreated: () => void;
}) {
  const [name, setName] = useState('');
  const [parentType, setParentType] = useState<'MOSQUE' | 'COMPLEX'>('MOSQUE');
  const [parentId, setParentId] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    try {
      await api.post('/organizations/offices', { name, parentType, parentId });
      onCreated();
    } catch {
      setError('تعذّر إنشاء المكتب (يتطلب صلاحية Admin)');
    }
  }

  const options = parentType === 'MOSQUE' ? mosques : complexes;

  return (
    <form onSubmit={submit} className="card p-4 grid grid-cols-[1fr_0.7fr_1fr_auto] gap-2 items-end">
      <div>
        <label className="block text-xs text-neutral-500 mb-1">اسم المكتب</label>
        <input required className="input-field" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div>
        <label className="block text-xs text-neutral-500 mb-1">التبعية</label>
        <select
          className="input-field"
          value={parentType}
          onChange={(e) => { setParentType(e.target.value as 'MOSQUE' | 'COMPLEX'); setParentId(''); }}
        >
          <option value="MOSQUE">مسجد</option>
          <option value="COMPLEX">مجمع</option>
        </select>
      </div>
      <div>
        <label className="block text-xs text-neutral-500 mb-1">{parentType === 'MOSQUE' ? 'المسجد' : 'المجمع'}</label>
        <select required className="input-field" value={parentId} onChange={(e) => setParentId(e.target.value)}>
          <option value="">اختر...</option>
          {options.map((o) => (
            <option key={o.id} value={o.id}>{o.name}</option>
          ))}
        </select>
      </div>
      <button className="btn-primary h-10 px-5 text-sm">حفظ</button>
      {error && <p className="text-xs text-red-600 col-span-4">{error}</p>}
    </form>
  );
}
