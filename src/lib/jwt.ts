import { AuthUser } from '@/types';

/**
 * يفكّ تشفير payload التوكن فقط لعرض الواجهة (اسم الدور، تخصيص القوائم).
 * لا يُستخدم إطلاقًا كمصدر ثقة أمني — كل تحقق فعلي من الصلاحيات يحدث
 * في الـ Backend عبر RolesGuard/ScopeGuard بغض النظر عمّا تعرضه الواجهة.
 */
export function decodeJwt(token: string): AuthUser | null {
  try {
    const payload = token.split('.')[1];
    const decoded = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
    return {
      userId: decoded.sub,
      tenantId: decoded.tenantId,
      email: decoded.email,
      roles: decoded.roles ?? [],
    };
  } catch {
    return null;
  }
}
