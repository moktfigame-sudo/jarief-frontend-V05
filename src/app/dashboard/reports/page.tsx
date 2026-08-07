'use client';

import { useState } from 'react';
import { FileSpreadsheet, FileText } from 'lucide-react';
import { api } from '@/lib/api';

const REPORTS = [
  { key: 'members', label: 'تقرير الأعضاء', endpoint: '/reports/members' },
  { key: 'meetings', label: 'تقرير الاجتماعات', endpoint: '/reports/meetings' },
  { key: 'tasks', label: 'تقرير المهام والإنجازات', endpoint: '/reports/tasks' },
];

export default function ReportsPage() {
  const [loadingKey, setLoadingKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function download(endpoint: string, key: string, format: 'excel' | 'pdf') {
    setLoadingKey(`${key}-${format}`);
    setError(null);
    try {
      const res = await api.get(endpoint, { params: { format }, responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${key}.${format === 'excel' ? 'xlsx' : 'pdf'}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setError('تعذّر توليد التقرير. تحقق من صلاحياتك.');
    } finally {
      setLoadingKey(null);
    }
  }

  return (
    <div className="max-w-3xl space-y-4">
      <h1 className="font-bold text-lg">التقارير</h1>
      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="space-y-2">
        {REPORTS.map((r) => (
          <div key={r.key} className="card p-4 flex items-center justify-between">
            <span className="text-sm font-medium">{r.label}</span>
            <div className="flex gap-2">
              <button
                onClick={() => download(r.endpoint, r.key, 'excel')}
                disabled={loadingKey === `${r.key}-excel`}
                className="flex items-center gap-1.5 text-xs border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-1.5 hover:bg-neutral-50 dark:hover:bg-neutral-800"
              >
                <FileSpreadsheet size={14} /> Excel
              </button>
              <button
                onClick={() => download(r.endpoint, r.key, 'pdf')}
                disabled={loadingKey === `${r.key}-pdf`}
                className="flex items-center gap-1.5 text-xs border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-1.5 hover:bg-neutral-50 dark:hover:bg-neutral-800"
              >
                <FileText size={14} /> PDF
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
