'use client';

import { FormEvent, useState } from 'react';
import { Building2 } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';

export default function LoginPage() {
  const { login } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await login(identifier, password);
    } catch (err: any) {
      const message =
        err?.response?.data?.message ??
        'تعذّر تسجيل الدخول. تحقق من البيانات أو حاول لاحقًا.';
      setError(Array.isArray(message) ? message[0] : message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="islamic-pattern min-h-screen flex items-center justify-center p-4">
      <div className="card w-full max-w-sm p-8">
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-full bg-emerald mx-auto mb-3 flex items-center justify-center">
            <Building2 className="text-white" size={28} strokeWidth={2} />
          </div>
          <h1 className="font-bold text-lg text-emerald">رابطة شباب الجريف غرب</h1>
          <p className="text-sm text-neutral-500 mt-1">تسجيل الدخول إلى لوحة الإدارة</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="identifier" className="block text-sm text-neutral-600 mb-1.5">
              البريد الإلكتروني أو رقم الهاتف
            </label>
            <input
              id="identifier"
              type="text"
              required
              autoComplete="username"
              placeholder="name@jarief.org"
              className="input-field"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label htmlFor="password" className="block text-sm text-neutral-600">
                كلمة المرور
              </label>
              <a href="/forgot-password" className="text-xs text-gold hover:underline">
                نسيت كلمة المرور؟
              </a>
            </div>
            <input
              id="password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="••••••••"
              className="input-field"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button type="submit" disabled={isSubmitting} className="btn-primary w-full h-11">
            {isSubmitting ? 'جارٍ الدخول...' : 'دخول'}
          </button>
        </form>

        <p className="text-center text-xs text-neutral-400 mt-5">
          التسجيل عبر رابط دعوة من مكتبك فقط
        </p>
      </div>
    </main>
  );
}
