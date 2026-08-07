'use client';

import { useEffect, useState } from 'react';
import { Check, X, Search } from 'lucide-react';
import { api } from '@/lib/api';

interface MemberRow {
  id: string;
  user: { name: string; phone: string; status: string; avatarUrl: string | null };
  memberMosques: { mosque: { name: string } }[];
  memberOffices: { id: string; status: string; office: { name: string } }[];
}

export default function MembersPage() {
  const [members, setMembers] = useState<MemberRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  async function load() {
    try {
      const { data } = await api.get<MemberRow[]>('/members');
      setMembers(data);
    } catch {
      setError('تعذّر تحميل قائمة الأعضاء');
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function decide(memberOfficeId: string, decision: 'APPROVED' | 'REJECTED') {
    setActionLoadingId(memberOfficeId);
    try {
      await api.patch(`/members/${memberOfficeId}/decision`, { decision });
      await load();
    } catch {
      setError('تعذّر تنفيذ الإجراء');
    } finally {
      setActionLoadingId(null);
    }
  }

  const filtered = (members ?? []).filter(
    (m) => !query || m.user.name.includes(query) || m.user.phone.includes(query),
  );

  return (
    <div className="max-w-5xl space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="font-bold text-lg">الأعضاء</h1>
      </div>

      <div className="relative">
        <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400" />
        <input
          className="input-field pr-9"
          placeholder="بحث بالاسم أو الهاتف..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="card overflow-hidden">
        <div className="grid grid-cols-[1.6fr_1.4fr_1fr_auto] gap-2 px-4 py-3 text-xs text-neutral-500 border-b border-neutral-100 dark:border-neutral-800">
          <span>العضو</span>
          <span>المسجد / المكتب</span>
          <span>الحالة</span>
          <span></span>
        </div>

        {members === null && <p className="p-4 text-sm text-neutral-400">جارٍ التحميل...</p>}
        {members !== null && filtered.length === 0 && (
          <p className="p-4 text-sm text-neutral-400">لا يوجد أعضاء مطابقون</p>
        )}

        {filtered.map((m) => {
          const pending = m.memberOffices.find((mo) => mo.status === 'PENDING');
          return (
            <div
              key={m.id}
              className="grid grid-cols-[1.6fr_1.4fr_1fr_auto] gap-2 px-4 py-3 items-center border-b border-neutral-100 dark:border-neutral-800 last:border-0 text-sm"
            >
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-gold-light text-gold text-xs font-bold flex items-center justify-center shrink-0">
                  {m.user.name.slice(0, 2)}
                </div>
                {m.user.name}
              </div>
              <div className="text-neutral-500 truncate">
                {m.memberMosques.map((mm) => mm.mosque.name).join('، ') || '-'} —{' '}
                {m.memberOffices.map((mo) => mo.office.name).join('، ') || '-'}
              </div>
              <div>
                <span
                  className={`badge ${
                    m.user.status === 'ACTIVE'
                      ? 'bg-emerald-light text-emerald'
                      : 'bg-gold-light text-gold'
                  }`}
                >
                  {m.user.status === 'ACTIVE' ? 'نشط' : 'بانتظار الاعتماد'}
                </span>
              </div>
              <div className="flex gap-1 justify-end">
                {pending && (
                  <>
                    <button
                      onClick={() => decide(pending.id, 'APPROVED')}
                      disabled={actionLoadingId === pending.id}
                      title="اعتماد"
                      className="p-1.5 rounded-lg bg-emerald-light text-emerald hover:opacity-80"
                    >
                      <Check size={16} />
                    </button>
                    <button
                      onClick={() => decide(pending.id, 'REJECTED')}
                      disabled={actionLoadingId === pending.id}
                      title="رفض"
                      className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:opacity-80"
                    >
                      <X size={16} />
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
