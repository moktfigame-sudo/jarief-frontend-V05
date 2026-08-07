'use client';

import { useEffect, useState, FormEvent } from 'react';
import { Sparkles } from 'lucide-react';
import { api } from '@/lib/api';

interface SummaryRecord {
  id: string;
  periodMonth: number;
  periodYear: number;
  summaryText: string;
  createdAt: string;
}

const MONTHS = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
];

export default function AiSummaryPage() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [history, setHistory] = useState<SummaryRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadHistory() {
    try {
      const { data } = await api.get('/ai-summary/history');
      setHistory(data);
    } catch {
      // صامت — لا داعي لإزعاج المستخدم إن لم يوجد سجل بعد
    }
  }

  useEffect(() => {
    loadHistory();
  }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      await api.post('/ai-summary', { month, year });
      await loadHistory();
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'تعذّر توليد التلخيص');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="max-w-3xl space-y-5">
      <div className="flex items-center gap-2">
        <Sparkles className="text-emerald" size={20} />
        <h1 className="font-bold text-lg">التلخيص الذكي (Claude)</h1>
      </div>
      <p className="text-sm text-neutral-500">
        يُنشئ تلخيصًا نصيًا لنشاط الرابطة خلال شهر معيّن (اجتماعات، مهام، أعضاء جدد) — عند الطلب فقط.
      </p>

      <form onSubmit={submit} className="card p-4 flex items-end gap-3">
        <div>
          <label className="block text-xs text-neutral-500 mb-1">الشهر</label>
          <select className="input-field" value={month} onChange={(e) => setMonth(Number(e.target.value))}>
            {MONTHS.map((m, i) => (
              <option key={m} value={i + 1}>{m}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-neutral-500 mb-1">السنة</label>
          <input
            type="number"
            className="input-field w-24"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
          />
        </div>
        <button disabled={isLoading} className="btn-primary h-10 px-5 text-sm">
          {isLoading ? 'جارٍ التلخيص...' : 'توليد التلخيص'}
        </button>
      </form>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="space-y-3">
        {history.map((h) => (
          <div key={h.id} className="card p-4">
            <p className="text-xs text-gold font-medium mb-1">
              {MONTHS[h.periodMonth - 1]} {h.periodYear}
            </p>
            <p className="text-sm leading-relaxed whitespace-pre-line">{h.summaryText}</p>
          </div>
        ))}
        {history.length === 0 && (
          <p className="text-sm text-neutral-400">لا توجد تلخيصات سابقة بعد</p>
        )}
      </div>
    </div>
  );
}
