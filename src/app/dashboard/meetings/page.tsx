'use client';

import { useEffect, useState, FormEvent } from 'react';
import { Plus, FileDown } from 'lucide-react';
import { api } from '@/lib/api';

interface Meeting {
  id: string;
  title: string;
  meetingDate: string;
  meetingTime: string;
  location: string | null;
  offices: { office: { id: string; name: string } }[];
}
interface Office {
  id: string;
  name: string;
}

export default function MeetingsPage() {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [offices, setOffices] = useState<Office[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    try {
      const [m, o] = await Promise.all([api.get('/meetings'), api.get('/organizations/offices')]);
      setMeetings(m.data);
      setOffices(o.data);
    } catch {
      setError('تعذّر تحميل الاجتماعات');
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function downloadAttendance(meetingId: string, format: 'excel' | 'pdf') {
    const res = await api.get(`/reports/meetings/${meetingId}/attendance`, {
      params: { format },
      responseType: 'blob',
    });
    const url = URL.createObjectURL(res.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance.${format === 'excel' ? 'xlsx' : 'pdf'}`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="max-w-4xl space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="font-bold text-lg">الاجتماعات</h1>
        <button onClick={() => setShowForm((v) => !v)} className="btn-primary h-9 px-4 text-sm flex items-center gap-2">
          <Plus size={16} /> اجتماع جديد
        </button>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {showForm && (
        <CreateMeetingForm offices={offices} onCreated={() => { setShowForm(false); load(); }} />
      )}

      <div className="space-y-2">
        {meetings.map((m) => (
          <div key={m.id} className="card p-4 flex items-center justify-between">
            <div>
              <p className="font-medium text-sm">{m.title}</p>
              <p className="text-xs text-neutral-500 mt-0.5">
                {new Date(m.meetingDate).toLocaleDateString('ar-EG')} — {m.meetingTime} —{' '}
                {m.offices.map((o) => o.office.name).join('، ')}
              </p>
            </div>
            <div className="flex gap-1">
              <button
                onClick={() => downloadAttendance(m.id, 'excel')}
                className="p-2 rounded-lg text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                title="تصدير Excel"
              >
                <FileDown size={16} />
              </button>
            </div>
          </div>
        ))}
        {meetings.length === 0 && <p className="text-sm text-neutral-400">لا توجد اجتماعات بعد</p>}
      </div>
    </div>
  );
}

function CreateMeetingForm({ offices, onCreated }: { offices: Office[]; onCreated: () => void }) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [officeIds, setOfficeIds] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    try {
      await api.post('/meetings', {
        title,
        meetingDate: date,
        meetingTime: time,
        scopeType: officeIds.length > 1 ? 'MULTI_OFFICE' : 'SINGLE_OFFICE',
        officeIds,
      });
      onCreated();
    } catch {
      setError('تعذّر إنشاء الاجتماع');
    }
  }

  return (
    <form onSubmit={submit} className="card p-4 space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-neutral-500 mb-1">عنوان الاجتماع</label>
          <input required className="input-field" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div>
          <label className="block text-xs text-neutral-500 mb-1">المكاتب المشاركة</label>
          <select
            multiple
            className="input-field h-20"
            value={officeIds}
            onChange={(e) => setOfficeIds(Array.from(e.target.selectedOptions, (o) => o.value))}
          >
            {offices.map((o) => (
              <option key={o.id} value={o.id}>{o.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-neutral-500 mb-1">التاريخ</label>
          <input required type="date" className="input-field" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div>
          <label className="block text-xs text-neutral-500 mb-1">الوقت</label>
          <input required type="time" className="input-field" value={time} onChange={(e) => setTime(e.target.value)} />
        </div>
      </div>
      <button className="btn-primary h-10 px-5 text-sm">إنشاء الاجتماع</button>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </form>
  );
}
