import { Sidebar } from '@/components/sidebar';
import { Topbar } from '@/components/topbar';
import { RequireAuth } from '@/components/require-auth';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth>
      <div className="flex">
        <Sidebar />
        <div className="flex-1 min-w-0">
          <Topbar />
          <main className="p-5">{children}</main>
        </div>
      </div>
    </RequireAuth>
  );
}
