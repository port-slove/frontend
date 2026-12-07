import { AdminSidebar } from "./_components/admin-sidebar";
import { adminUserFixture } from "./_fixtures";

export default function Layout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex flex-1">
      <AdminSidebar userName={adminUserFixture.name} />
      <main className="flex min-w-0 flex-1 flex-col gap-7 px-10 pt-8 pb-10">{children}</main>
    </div>
  );
}
