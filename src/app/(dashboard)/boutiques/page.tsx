"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ErrorState } from "@/components/feedback/error-state";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { env } from "@/config/env";
import { useBoutiques } from "@/hooks/use-boutiques";

function BoutiquesTableSkeleton() {
  return (
    <Card className="space-y-4">
      <Skeleton className="h-10 w-48" />
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} className="h-16 w-full" />
      ))}
    </Card>
  );
}

export default function BoutiquesPage() {
  const router = useRouter();
  const query = useBoutiques();
  const boutiques = query.data ?? [];

  useEffect(() => {
    console.info("[boutiques:debug] API URL", `${env.NEXT_PUBLIC_BACKEND_API_URL}/boutiques`);
  }, []);

  useEffect(() => {
    if (query.data) {
      console.info("[boutiques:debug] Parsed boutiques array", query.data);
      console.info("[boutiques:debug] Rendering count", query.data.length);
    }
  }, [query.data]);

  if (query.isLoading) {
    return <BoutiquesTableSkeleton />;
  }

  if (query.isError) {
    return <ErrorState message={query.error.message} onRetry={() => query.refetch()} />;
  }

  return (
    <section className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold">Boutiques Management</h1>
        <p className="mt-2 text-sm text-slate-400">
          Manage boutique verification, featured status, and active/inactive controls.
        </p>
      </div>

      {boutiques.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-base font-medium text-slate-200">No boutiques found</p>
          <p className="mt-2 text-sm text-slate-400">
            The API returned an empty list. Add boutiques or verify backend filters.
          </p>
          <Button className="mt-4" variant="outline" onClick={() => query.refetch()}>
            Refresh
          </Button>
        </Card>
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="border-b border-slate-800 bg-slate-900">
              <tr>
                <th className="px-4 py-3 font-medium text-slate-300">Image</th>
                <th className="px-4 py-3 font-medium text-slate-300">Name</th>
                <th className="px-4 py-3 font-medium text-slate-300">Location</th>
                <th className="px-4 py-3 font-medium text-slate-300">Rating</th>
                <th className="px-4 py-3 font-medium text-slate-300">Actions</th>
              </tr>
            </thead>
            <tbody>
              {boutiques.map((boutique) => (
                <tr
                  key={boutique.id}
                  className="cursor-pointer border-b border-slate-800/80 align-middle transition-colors hover:bg-slate-900/80"
                  onClick={() => router.push(`/boutiques/${boutique.id}`)}
                >
                  <td className="px-4 py-3">
                    {boutique.image ? (
                      <img
                        src={boutique.image}
                        alt={boutique.name}
                        className="h-12 w-12 rounded-md object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-md bg-slate-800 text-xs text-slate-400">
                        N/A
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-100">{boutique.name}</td>
                  <td className="px-4 py-3 text-slate-300">{boutique.location ?? "Unknown"}</td>
                  <td className="px-4 py-3 text-slate-300">
                    {typeof boutique.rating === "number" ? boutique.rating.toFixed(1) : "N/A"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(event) => {
                          event.stopPropagation();
                          router.push(`/boutiques/${boutique.id}`);
                        }}
                      >
                        Edit
                      </Button>
                      <Button size="sm" variant="destructive">
                        Delete
                      </Button>
                      <Button size="sm" variant="ghost">
                        Verify
                      </Button>
                      <Button size="sm">Feature</Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </section>
  );
}
