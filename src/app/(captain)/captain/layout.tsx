import { CaptainSidebar } from "./_components/captain-sidebar";

export default function Layout({ children }: LayoutProps<"/captain">) {
  return (
    <div className="flex flex-1">
      <CaptainSidebar />
      <main className="flex min-w-0 flex-1 flex-col gap-5 px-10 pt-8 pb-12">{children}</main>
    </div>
  );
}
