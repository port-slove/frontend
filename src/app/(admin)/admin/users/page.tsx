import { UserRoleManager, UsersPageHeader } from "./_components/user-role-manager";

export default function AdminUsersPage() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-8">
      <UsersPageHeader />
      <UserRoleManager />
    </div>
  );
}
