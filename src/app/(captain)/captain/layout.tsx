import { CaptainSidebar } from "./_components/captain-sidebar";
import { captainUserFixture } from "./_fixtures";

export default function Layout({ children }: LayoutProps<"/captain">) {
  return (
    <div className="flex flex-1">
      <CaptainSidebar
        userName={captainUserFixture.vesselName}
        userSubtitle={captainUserFixture.role}
      />
      <main className="flex min-w-0 flex-1 flex-col gap-5 px-10 pt-8 pb-12">{children}</main>
    </div>
  );
}
