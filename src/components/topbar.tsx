'use client';

import { Bell, LogOut, Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/use-auth';

const ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: 'رئيس الرابطة',
  ADMIN: 'مسؤول المجمع/المسجد',
  OFFICE_MANAGER: 'مسؤول مكتب',
  MEMBER: 'عضو',
  GUEST: 'زائر',
};

export function Topbar() {
  const { user, logout } = useAuth();
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  const primaryRole = user?.roles[0]?.role;
  const initials = user?.email?.slice(0, 2).toUpperCase() ?? '؟؟';

  return (
    <header className="h-16 flex items-center justify-between px-5 border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-surface-dark-soft sticky top-0 z-10">
      <div>
        <p className="text-sm text-neutral-500">
          {primaryRole ? ROLE_LABELS[primaryRole] : ''}
        </p>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setIsDark((v) => !v)}
          aria-label="تبديل الوضع الليلي"
          className="p-2 rounded-lg text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
        >
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <button
          type="button"
          aria-label="الإشعارات"
          className="p-2 rounded-lg text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
        >
          <Bell size={18} />
        </button>
        <div className="w-8 h-8 rounded-full bg-gold text-white text-xs font-bold flex items-center justify-center">
          {initials}
        </div>
        <button
          type="button"
          onClick={logout}
          aria-label="تسجيل الخروج"
          className="p-2 rounded-lg text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}
