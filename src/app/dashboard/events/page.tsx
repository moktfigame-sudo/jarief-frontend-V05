'use client';

import { useEffect, useState, FormEvent } from 'react';
import { Plus, Users } from 'lucide-react';
import { api } from '@/lib/api';

interface EventRow {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  maxSeats: number | null;
  _count: { registrations: number };
}

export default function EventsPage() {
  const [events, setEvents] = useState<EventRow[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function load() {
    try {
      const { data } = await api.get('/events');
      setEvents(data);
    } catch {
      setError('تعذّر تحميل الفعاليات');
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function register(id: string) {
    try {
      await api.post(`/events/${id}/register`);
      setMessage('تم تسجيلك في الفعالية بنجاح');
      load();
    } catch {
      setError('تعذّر التسجيل (تحقق أن لديك ملف عضوية أو أن المقاعد لم تكتمل)');
    }
  }

  return (
    <div className="max-w-4xl space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="font-bold text-lg">الفعاليات والدورات</h1>
        <button onClick={() => setShowForm((v) => !v)} className="btn-primary h-9 px-4 text-sm flex items-center gap-2">
          <Plus size={16} /> فعالية جديدة
        </button>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}
      {message && <p className="text-sm text-emerald">{message}</p>}

      {showForm && <CreateEventForm onCreated={() => { setShowForm(false); load(); }} />}

      <div className="grid md:grid-cols-2 gap-3">
        {events.map((ev) => (
          <div key={ev.id} className="card p-4">
            <p className="font-medium text-sm">{ev.title}</p>
            <p className="text-xs text-neutral-500 mt-1">
              {new Date(ev.startDate).toLocaleDateString('ar-EG')} —{' '}
              {new Date(ev.endDate).toLocaleDateString('ar-EG')}
            </p>
            <div className="flex items-center justify-between mt-3">
              <span className="text-xs text-neutral-400 flex items-center gap-1">
                <Users size={14} /> {ev._count?.registrations ?? 0}
                {ev.maxSeats ? ` / ${ev.maxSeats}` : ''}
              </span>
              <button
                onClick={() => register(ev.id)}
                className="text-xs text-emerald border border-emerald rounded-lg px-3 py-1.5 hover:bg-emerald-light"
              >
                سجّل الآن
              </button>
            </div>
          </div>
        ))}
        {events.length === 0 && <p className="text-sm text-neutral-400">لا توجد فعاليات بعد</p>}
      </div>
    </div>
  );
}

function CreateEventForm({ onCreated }: { onCreated: () => void }) {
  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [maxSeats, setMaxSeats] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    try {
      await api.post('/events', {
        title,
        startDate,
        endDate,
        maxSeats: maxSeats ? Number(maxSeats) : undefined,
      });
      onCreated();
    } catch {
      setError('تعذّر إنشاء الفعالية');
    }
  }

  return (
    <form onSubmit={submit} className="card p-4 grid grid-cols-2 gap-3">
      <div className="col-span-2">
        <label className="block text-xs text-neutral-500 mb-1">عنوان الفعالية</label>
        <input required className="input-field" value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>
      <div>
        <label className="block text-xs text-neutral-500 mb-1">تاريخ البداية</label>
        <input required type="date" className="input-field" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
      </div>
      <div>
        <label className="block text-xs text-neutral-500 mb-1">تاريخ النهاية</label>
        <input required type="date" className="input-field" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
      </div>
      <div>
        <label className="block text-xs text-neutral-500 mb-1">الحد الأقصى للمقاعد (اختياري)</label>
        <input type="number" min={1} className="input-field" value={maxSeats} onChange={(e) => setMaxSeats(e.target.value)} />
      </div>
      <button className="btn-primary h-10 px-5 text-sm self-end">إنشاء الفعالية</button>
      {error && <p className="text-xs text-red-600 col-span-2">{error}</p>}
    </form>
  );
}
