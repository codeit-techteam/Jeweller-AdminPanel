"use client";

import { DataTable } from "@/components/tables/data-table";
import { ErrorState } from "@/components/feedback/error-state";
import { useProducts } from "@/hooks/use-products";
import { useRouter } from "next/navigation";
import { DashboardSkeleton } from "@/components/loaders/dashboard-skeleton";
import { Button } from "@/components/ui/button";

export default function ProductsPage() {
  const router = useRouter();
  const { data, isLoading, isError, error } = useProducts();

  return (
    <div className="space-y-4">
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold">Products Management</h1>
          <Button onClick={() => router.push("/products/new")} variant="outline">
            Add Product
          </Button>
        </div>
        {isLoading ? <DashboardSkeleton /> : null}
        {isError ? (
          <ErrorState message={error.message} />
        ) : (
          <DataTable
            columns={[
              { key: "name", header: "Name" },
              { key: "category", header: "Category" },
              { key: "status", header: "Status" },
              { key: "price", header: "Price" },
            ]}
            data={isLoading ? [] : (data ?? [])}
            getRowKey={(row, index) => String((row as { id?: string }).id ?? index)}
            onRowClick={(row) => router.push(`/products/${String((row as { id?: string }).id ?? "")}`)}
          />
        )}
      </section>
    </div>
  );
}
