export default function ForgotPasswordPage() {
  return (
    <main className="islamic-pattern min-h-screen flex items-center justify-center p-4">
      <div className="card w-full max-w-sm p-8 text-center space-y-2">
        <h1 className="font-bold text-emerald">استعادة كلمة المرور</h1>
        <p className="text-sm text-neutral-500">
          تواصل مع مسؤول مكتبك، أو استخدم رابط الاستعادة المُرسل إلى بريدك أو واتساب.
        </p>
        <a href="/login" className="text-sm text-gold hover:underline block pt-2">
          العودة لتسجيل الدخول
        </a>
      </div>
    </main>
  );
}
