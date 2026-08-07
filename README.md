# Frontend — نظام إدارة رابطة شباب الجريف غرب

Next.js 14 (App Router) + TypeScript + Tailwind CSS. يطابق شاشات UI/UX المعتمدة (تسجيل الدخول والـ Dashboard) ويتصل مباشرة بالـ Backend.

## ما تم بناؤه

- **الهوية البصرية**: أخضر زمردي `#0F6B4C` + ذهبي `#B8860B`، خط Cairo، زخرفة هندسية خفيفة، دعم كامل للوضع الليلي (`class="dark"`).
- **RTL كامل**: `<html lang="ar" dir="rtl">` في `layout.tsx`.
- **طبقة المصادقة**: `use-auth.tsx` (Context) + `lib/api.ts` (Axios مع JWT interceptor + إعادة توجيه تلقائي عند 401).
- **شاشة تسجيل الدخول**: `/login` — طبق الأصل من التصميم المعتمد.
- **لوحة التحكم**: `/dashboard` — بطاقات إحصائية حية (تُجلب فعليًا من `/members`, `/organizations/mosques`, `/organizations/offices`, `/tasks`)، آخر الأنشطة، إجراءات سريعة.
- **Sidebar/Topbar** قابلان لإعادة الاستخدام في كل صفحات الداخلية.

## كل الصفحات مكتملة الآن 🎉

- `/dashboard/members` — قائمة مع بحث، واعتماد/رفض طلبات العضوية مباشرة.
- `/dashboard/organizations` — تبويبات (مساجد/مجمعات/مكاتب) مع نماذج إنشاء فعلية.
- `/dashboard/meetings` — إنشاء اجتماع (فردي أو مشترك)، تصدير تقرير حضور.
- `/dashboard/tasks` — إنشاء مهمة، شريط تقدّم تفاعلي لتحديث نسبة الإنجاز.
- `/dashboard/events` — إنشاء فعالية، تسجيل مسبق للعضو الحالي.
- `/dashboard/reports` — مركز تحميل: كل تقرير بصيغتي Excel وPDF.
- `/dashboard/ai-summary` — طلب تلخيص Claude الشهري وعرض السجل السابق.

**تحقق حقيقي:** بُنيت كل الصفحات أعلاه وشُغِّل `npm run build` الكامل بعدها فعليًا (type-check + توليد 12 صفحة) ونجح — وليس افتراضًا.

## التشغيل محليًا

```bash
npm install
cp .env.local.example .env.local   # اضبط NEXT_PUBLIC_API_URL إذا لزم
npm run dev
```

يعمل على `http://localhost:3001` (أو المنفذ التالي المتاح) — تأكد أن Backend يعمل على `http://localhost:3000` أولاً.

## ملاحظة أمنية للإنتاج

تخزين التوكن حاليًا في Cookie عادي (JS-accessible) للتبسيط في MVP. **قبل الإنتاج**، يُفضَّل نقل إصدار الكوكيز لطرف الـ Backend نفسه بخاصية `httpOnly` (endpoint مخصص يضبط الكوكيز عبر `Set-Cookie` بدل إرجاع التوكن في جسم الاستجابة) لمنع أي هجوم XSS من قراءة التوكن مباشرة.
