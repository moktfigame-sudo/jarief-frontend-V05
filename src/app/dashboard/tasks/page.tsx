'use client';

import { useEffect, useState, FormEvent } from 'react';
import { Plus } from 'lucide-react';
import { api } from '@/lib/api';

interface TaskRow {
  id: string;
  title: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  progress: number;
  endDate: string;
  officeId: string;
}
interface Office {
  id: string;
  name: string;
}

const STATUS_LABEL: Record<string, string> = {
  PENDING: 'قيد الانتظار',
  IN_PROGRESS: 'قيد التنفيذ',
  COMPLETED: 'مكتملة',
  CANCELLED: 'ملغاة',
};

export default function TasksPage() {
  const [tasks, setTasks] = useState<TaskRow[]>([]);
  const [offices, setOffices] = useState<Office[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    try {
      const [t, o] = await Promise.all([api.get('/tasks'), api.get('/organizations/offices')]);
      setTasks(t.data);
      setOffices(o.data);
    } catch {
      setError('تعذّر تحميل المهام');
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function updateProgress(taskId: string, progress: number) {
    try {
      await api.patch(`/tasks/${taskId}/progress`, { progress });
      load();
    } catch {
      setError('تعذّر تحديث نسبة الإنجاز');
    }
  }

  return (
    <div className="max-w-4xl space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="font-bold text-lg">المهام</h1>
        <button onClick={() => setShowForm((v) => !v)} className="btn-primary h-9 px-4 text-sm flex items-center gap-2">
          <Plus size={16} /> مهمة جديدة
        </button>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {showForm && <CreateTaskForm offices={offices} onCreated={() => { setShowForm(false); load(); }} />}

      <div className="space-y-2">
        {tasks.map((t) => (
          <div key={t.id} className="card p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="font-medium text-sm">{t.title}</p>
              <span className="badge bg-emerald-light text-emerald">{STATUS_LABEL[t.status]}</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex-1 h-2 rounded-full bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
                <div className="h-full bg-emerald" style={{ width: `${t.progress}%` }} />
              </div>
              <span className="text-xs text-neutral-500 w-10">{t.progress}%</span>
            </div>
            <div className="flex items-center justify-between mt-2">
              <span className="text-xs text-neutral-400">
                الاستحقاق: {new Date(t.endDate).toLocaleDateString('ar-EG')}
              </span>
              <input
                type="range"
                min={0}
                max={100}
                step={10}
                defaultValue={t.progress}
                onMouseUp={(e) => updateProgress(t.id, Number((e.target as HTMLInputElement).value))}
                className="w-28 accent-emerald"
              />
            </div>
          </div>
        ))}
        {tasks.length === 0 && <p className="text-sm text-neutral-400">لا توجد مهام بعد</p>}
      </div>
    </div>
  );
}

function CreateTaskForm({ offices, onCreated }: { offices: Office[]; onCreated: () => void }) {
  const [title, setTitle] = useState('');
  const [officeId, setOfficeId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    try {
      await api.post('/tasks', { title, officeId, startDate, endDate });
      onCreated();
    } catch {
      setError('تعذّر إنشاء المهمة');
    }
  }

  return (
    <form onSubmit={submit} className="card p-4 grid grid-cols-2 gap-3">
      <div className="col-span-2">
        <label className="block text-xs text-neutral-500 mb-1">اسم المهمة</label>
        <input required className="input-field" value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>
      <div>
        <label className="block text-xs text-neutral-500 mb-1">المكتب المسؤول</label>
        <select required className="input-field" value={officeId} onChange={(e) => setOfficeId(e.target.value)}>
          <option value="">اختر...</option>
          {offices.map((o) => (
            <option key={o.id} value={o.id}>{o.name}</option>
          ))}
        </select>
      </div>
      <div />
      <div>
        <label className="block text-xs text-neutral-500 mb-1">تاريخ البداية</label>
        <input required type="date" className="input-field" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
      </div>
      <div>
        <label className="block text-xs text-neutral-500 mb-1">تاريخ الاستحقاق</label>
        <input required type="date" className="input-field" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
      </div>
      <button className="btn-primary h-10 px-5 text-sm col-span-2">إنشاء المهمة</button>
      {error && <p className="text-xs text-red-600 col-span-2">{error}</p>}
    </form>
  );
}
