"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/feedback/error-state";
import { useUsers } from "@/hooks/use-users";

function UsersTableSkeleton() {
  return (
    <Card className="space-y-4">
      <Skeleton className="h-10 w-48" />
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} className="h-14 w-full" />
      ))}
    </Card>
  );
}

export default function UsersPage() {
  const usersQuery = useUsers();
  const users = usersQuery.data ?? [];

  if (usersQuery.isLoading) {
    return <UsersTableSkeleton />;
  }

  if (usersQuery.isError) {
    return <ErrorState message={usersQuery.error.message} onRetry={() => usersQuery.refetch()} />;
  }

  return (
    <section className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold">Users Management</h1>
        <p className="mt-2 text-sm text-slate-400">
          Synced user profiles from Supabase `users_profile`.
        </p>
      </div>

      {users.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-base font-medium text-slate-200">No users found</p>
          <p className="mt-2 text-sm text-slate-400">
            New signups will appear here automatically.
          </p>
          <Button className="mt-4" variant="outline" onClick={() => usersQuery.refetch()}>
            Refresh
          </Button>
        </Card>
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="border-b border-slate-800 bg-slate-900">
              <tr>
                <th className="px-4 py-3 font-medium text-slate-300">Profile</th>
                <th className="px-4 py-3 font-medium text-slate-300">Name</th>
                <th className="px-4 py-3 font-medium text-slate-300">Phone</th>
                <th className="px-4 py-3 font-medium text-slate-300">Joined</th>
                <th className="px-4 py-3 font-medium text-slate-300">Id</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-b border-slate-800/80 align-middle">
                  <td className="px-4 py-3">
                    {user.profile_image ? (
                      <img src={user.profile_image} alt={user.name} className="h-10 w-10 rounded-full object-cover" />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-800 text-xs text-slate-400">
                        N/A
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-100">{user.name}</td>
                  <td className="px-4 py-3 text-slate-300">{user.phone ?? "-"}</td>
                  <td className="px-4 py-3 text-slate-300">
                    {user.created_at ? new Date(user.created_at).toLocaleString() : "-"}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">{user.id}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </section>
  );
}
