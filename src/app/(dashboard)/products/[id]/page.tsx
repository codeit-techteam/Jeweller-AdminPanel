"use client";

import { useMemo } from "react";
import { format } from "date-fns";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { ProductForm } from "@/components/forms/product-form-lazy";
import { ErrorState } from "@/components/feedback/error-state";
import { DashboardSkeleton } from "@/components/loaders/dashboard-skeleton";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { deleteProduct } from "@/lib/api/services/products";
import { useProduct } from "@/hooks/use-products";

export default function ProductDetailsPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const productId = Array.isArray(params.id) ? params.id[0] : params.id;
  const queryClient = useQueryClient();
  const { data: product, isLoading, isError, error } = useProduct(productId ?? "");

  const gallery = useMemo(() => {
    if (!product) return [];
    const relation = product.product_images?.map((item) => item.image_url) ?? [];
    const merged = [...relation, ...product.images, product.image ?? ""].filter(Boolean);
    return [...new Set(merged)];
  }, [product]);

  const onDelete = async () => {
    if (!product) return;
    const confirmed = window.confirm(`Delete product "${product.name}"?`);
    if (!confirmed) return;

    try {
      await deleteProduct(product.id);
      await queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success("Product deleted successfully");
      router.push("/products");
    } catch (deleteError) {
      toast.error(deleteError instanceof Error ? deleteError.message : "Unable to delete product");
    }
  };

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (isError) {
    return <ErrorState message={error.message} />;
  }

  if (!product) {
    return <ErrorState message="Product not found" />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Product Details</h1>
        <div className="flex gap-2">
          <Button onClick={() => router.push("/products")} variant="outline">
            Back
          </Button>
          <Button onClick={onDelete} variant="destructive">
            Delete
          </Button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
        <Card className="space-y-4">
          <h2 className="text-lg font-semibold">Gallery</h2>
          {gallery.length ? (
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
              {gallery.map((url) => (
                // eslint-disable-next-line @next/next/no-img-element -- external Supabase/CDN URLs
                <img
                  key={url}
                  alt={product.name}
                  className="h-36 w-full rounded-md border border-slate-700 object-cover"
                  src={url}
                />
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400">No images uploaded yet.</p>
          )}
          <div className="grid gap-2 text-sm text-slate-300">
            <p>Name: {product.name || "Untitled Product"}</p>
            <p>Description: {product.description || "No description provided"}</p>
            <p>Category: {product.category_name ?? product.category ?? "Uncategorized"}</p>
            <p>Boutique: {product.boutique_name ?? "Unknown boutique"}</p>
            <p>Price: INR {Number(product.price ?? 0).toLocaleString("en-IN")}</p>
            <p>Status: {product.status}</p>
            <p>Trending: {product.is_trending ? "Yes" : "No"}</p>
            <p>Created: {format(new Date(product.createdAt), "dd MMM yyyy, hh:mm a")}</p>
            <p>
              Updated:{" "}
              {product.updatedAt
                ? format(new Date(product.updatedAt), "dd MMM yyyy, hh:mm a")
                : "Not available"}
            </p>
          </div>
        </Card>

        <Card className="space-y-4">
          <h2 className="text-lg font-semibold">Edit Product</h2>
          <ProductForm
            product={product}
            onSaved={async () => {
              await queryClient.invalidateQueries({ queryKey: ["products"] });
              await queryClient.invalidateQueries({ queryKey: ["products", product.id] });
            }}
          />
        </Card>
      </div>
    </div>
  );
}
