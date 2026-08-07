'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Building2,
  CalendarDays,
  ListChecks,
  PartyPopper,
  FileBarChart,
  Sparkles,
} from 'lucide-react';
import clsx from 'clsx';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'الرئيسية', icon: LayoutDashboard },
  { href: '/dashboard/members', label: 'الأعضاء', icon: Users },
  { href: '/dashboard/organizations', label: 'الهيكل التنظيمي', icon: Building2 },
  { href: '/dashboard/meetings', label: 'الاجتماعات', icon: CalendarDays },
  { href: '/dashboard/tasks', label: 'المهام', icon: ListChecks },
  { href: '/dashboard/events', label: 'الفعاليات', icon: PartyPopper },
  { href: '/dashboard/reports', label: 'التقارير', icon: FileBarChart },
  { href: '/dashboard/ai-summary', label: 'التلخيص الذكي', icon: Sparkles },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex w-60 shrink-0 flex-col border-l border-neutral-200 dark:border-neutral-800 bg-white dark:bg-surface-dark-soft h-screen sticky top-0">
      <div className="h-16 flex items-center gap-2 px-5 border-b border-neutral-200 dark:border-neutral-800">
        <div className="w-8 h-8 rounded-full bg-emerald flex items-center justify-center text-white text-xs font-bold">
          ج
        </div>
        <span className="font-bold text-sm text-emerald leading-tight">رابطة شباب الجريف غرب</span>
      </div>

      <nav className="flex-1 py-4 px-3 space-y-1">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors',
                active
                  ? 'bg-emerald-light text-emerald font-medium dark:bg-emerald/20 dark:text-emerald-light'
                  : 'text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800',
              )}
            >
              <Icon size={18} strokeWidth={2} />
              {label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
