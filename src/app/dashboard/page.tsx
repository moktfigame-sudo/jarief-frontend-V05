'use client';

import { useEffect, useState } from 'react';
import { CalendarPlus, Plus, UserPlus, CalendarClock, CheckSquare } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useAuth } from '@/hooks/use-auth';
import { StatCard } from '@/components/stat-card';

interface Counts {
  members: number;
  mosques: number;
  offices: number;
  taskCompletionRate: number;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [counts, setCounts] = useState<Counts | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadStats() {
      try {
        const [membersRes, mosquesRes, officesRes, tasksRes] = await Promise.all([
          api.get('/members').catch(() => ({ data: [] })),
          api.get('/organizations/mosques').catch(() => ({ data: [] })),
          api.get('/organizations/offices').catch(() => ({ data: [] })),
          api.get('/tasks').catch(() => ({ data: [] })),
        ]);

        const tasks: { status: string }[] = tasksRes.data ?? [];
        const completed = tasks.filter((t) => t.status === 'COMPLETED').length;
        const rate = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

        setCounts({
          members: (membersRes.data ?? []).length,
          mosques: (mosquesRes.data ?? []).length,
          offices: (officesRes.data ?? []).length,
          taskCompletionRate: rate,
        });
      } catch {
        setError('تعذّر الاتصال بالخادم. تحقق من تشغيل الـ Backend وضبط NEXT_PUBLIC_API_URL.');
      }
    }
    loadStats();
  }, []);

  const primaryRole = user?.roles[0]?.role;

  return (
    <div className="space-y-5 max-w-5xl">
      <div>
        <h1 className="font-bold text-lg">
          مرحبًا{user?.email ? `، ${user.email.split('@')[0]}` : ''}
        </h1>
        <p className="text-sm text-neutral-500">نظرة عامة على نشاط رابطتك</p>
      </div>

      {error && (
        <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
          {error}
        </p>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard value={counts?.members ?? '—'} label="الأعضاء" />
        <StatCard value={counts?.mosques ?? '—'} label="المساجد" />
        <StatCard value={counts?.offices ?? '—'} label="المكاتب" />
        <StatCard value={counts ? `%${counts.taskCompletionRate}` : '—'} label="إنجاز المهام" />
      </div>

      <div className="grid md:grid-cols-[1.3fr_1fr] gap-4">
        <div className="card p-4">
          <h2 className="font-medium text-sm mb-3">آخر الأنشطة</h2>
          <ActivityRow icon={UserPlus} text="سيظهر هنا آخر الأعضاء المنضمين" />
          <ActivityRow icon={CalendarClock} text="والاجتماعات القادمة" />
          <ActivityRow icon={CheckSquare} text="والمهام المكتملة مؤخرًا" last />
        </div>

        <div className="card p-4">
          <h2 className="font-medium text-sm mb-3">إجراءات سريعة</h2>
          <div className="space-y-2">
            <button
              onClick={() => router.push('/dashboard/meetings')}
              className="btn-primary w-full h-9 text-sm flex items-center justify-center gap-2"
            >
              <CalendarPlus size={16} /> اجتماع جديد
            </button>
            <button
              onClick={() => router.push('/dashboard/tasks')}
              className="w-full h-9 text-sm rounded-xl border border-neutral-300 dark:border-neutral-700 flex items-center justify-center gap-2 hover:bg-neutral-50 dark:hover:bg-neutral-800"
            >
              <Plus size={16} /> مهمة جديدة
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ActivityRow({
  icon: Icon,
  text,
  last,
}: {
  icon: typeof UserPlus;
  text: string;
  last?: boolean;
}) {
  return (
    <div
      className={`flex items-center gap-2 py-2 text-sm text-neutral-500 ${
        last ? '' : 'border-b border-neutral-100 dark:border-neutral-800'
      }`}
    >
      <Icon size={16} className="text-emerald shrink-0" />
      {text}
    </div>
  );
}
