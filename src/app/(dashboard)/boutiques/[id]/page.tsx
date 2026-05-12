"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { format } from "date-fns";
import { useForm } from "react-hook-form";
import type { Resolver } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2, MapPin, ShieldCheck, Star, Store } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/feedback/error-state";
import { useBoutiqueDetails, useDeleteBoutique, useUpdateBoutique } from "@/hooks/use-boutique-details";
import { useProducts } from "@/hooks/use-products";
import { uploadBoutiqueImage } from "@/lib/api/services/boutiques";
import type { BoutiqueStatus, UpdateBoutiquePayload } from "@/types";

const formSchema = z.object({
  name: z.string().trim().min(2, "Boutique name is required"),
  description: z.string().trim().optional().nullable(),
  address: z.string().trim().optional().nullable(),
  full_address: z.string().trim().optional().nullable(),
  phone: z.string().trim().optional().nullable(),
  phone_number: z.string().trim().min(7, "Phone is required"),
  location: z.string().trim().min(2, "Location is required"),
  latitude: z.string().trim().optional().nullable(),
  longitude: z.string().trim().optional().nullable(),
  rating: z.coerce.number().min(0, "Rating should be at least 0").max(5, "Rating cannot exceed 5"),
  reviews_count: z.coerce.number().int().min(0, "Review count cannot be negative").default(0),
  verified: z.boolean(),
  is_verified: z.boolean(),
  featured: z.boolean(),
  is_active: z.boolean(),
  status: z.enum(["active", "inactive"]),
  contact_number: z.string().trim().optional().nullable(),
  whatsapp: z.string().trim().optional().nullable(),
  whatsapp_number: z.string().trim().optional().nullable(),
  instagram: z.string().trim().optional().nullable(),
  instagram_url: z.string().trim().optional().nullable(),
  website_url: z.string().trim().optional().nullable(),
  opening_time: z.string().trim().optional().nullable(),
  closing_time: z.string().trim().optional().nullable(),
  working_days: z.array(z.string()).default([]),
  collections_text: z.string().trim().optional().default(""),
  linked_product_ids: z.array(z.string()).default([]),
  opening_hours: z.string().trim().optional().nullable(),
  image: z.string().url().optional().nullable().or(z.literal("")),
  logo_url: z.string().url().optional().nullable().or(z.literal("")),
  banner_images: z.array(z.string()).max(10, "Maximum 10 gallery images"),
});

type FormValues = z.infer<typeof formSchema>;

function normalizeNullable(value?: string | null) {
  if (!value) return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function toPayload(values: FormValues): UpdateBoutiquePayload {
  return {
    name: values.name.trim(),
    description: normalizeNullable(values.description),
    address: normalizeNullable(values.address),
    full_address: normalizeNullable(values.full_address),
    phone: normalizeNullable(values.phone),
    phone_number: normalizeNullable(values.phone_number),
    location: values.location.trim(),
    latitude: values.latitude ? Number(values.latitude) : null,
    longitude: values.longitude ? Number(values.longitude) : null,
    rating: Number(values.rating),
    reviews_count: Number(values.reviews_count ?? 0),
    verified: values.verified,
    is_verified: values.is_verified,
    featured: values.featured,
    is_active: values.is_active,
    status: values.status as BoutiqueStatus,
    contact_number: normalizeNullable(values.contact_number),
    whatsapp: normalizeNullable(values.whatsapp),
    whatsapp_number: normalizeNullable(values.whatsapp_number),
    instagram: normalizeNullable(values.instagram),
    instagram_url: normalizeNullable(values.instagram_url),
    website_url: normalizeNullable(values.website_url),
    opening_time: normalizeNullable(values.opening_time),
    closing_time: normalizeNullable(values.closing_time),
    working_days: values.working_days,
    collections: values.collections_text
      ?.split(",")
      .map((item) => item.trim())
      .filter(Boolean)
      .map((name) => ({ name })),
    linked_product_ids: values.linked_product_ids,
    opening_hours: normalizeNullable(values.opening_hours),
    image: normalizeNullable(values.image),
    logo_url: normalizeNullable(values.logo_url),
    banner_images: values.banner_images,
    gallery_images: values.banner_images,
  };
}

const ALLOWED_IMAGE_MIMES = new Set(["image/jpeg", "image/png", "image/webp"]);

function assertAllowedImageMime(file: File): boolean {
  const mime = (file.type || "").toLowerCase();
  if (mime === "image/jpg") return true;
  return ALLOWED_IMAGE_MIMES.has(mime);
}

async function compressImage(file: File) {
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    const maxWidth = 1600;
    const ratio = Math.min(1, maxWidth / bitmap.width);
    canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
    canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("Unable to process image");
    }
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error("Unable to compress image"));
            return;
          }
          resolve(blob);
        },
        "image/webp",
        0.82,
      );
    });
  } finally {
    bitmap.close();
  }
}

function BoutiqueDetailsSkeleton() {
  return (
    <section className="space-y-6">
      <Skeleton className="h-64 w-full rounded-2xl" />
      <div className="grid gap-6 lg:grid-cols-3">
        <Skeleton className="h-96 rounded-2xl lg:col-span-2" />
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    </section>
  );
}

export default function BoutiqueDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const boutiqueId = params.id;
  const boutiqueQuery = useBoutiqueDetails(boutiqueId);
  const updateMutation = useUpdateBoutique(boutiqueId);
  const deleteMutation = useDeleteBoutique(boutiqueId);
  const productsQuery = useProducts();
  const [isUploading, setIsUploading] = useState(false);
  const [galleryUploadPct, setGalleryUploadPct] = useState<number | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema) as Resolver<FormValues>,
    defaultValues: {
      name: "",
      description: "",
      address: "",
      full_address: "",
      phone: "",
      phone_number: "",
      location: "",
      latitude: "",
      longitude: "",
      rating: 0,
      reviews_count: 0,
      verified: false,
      is_verified: false,
      featured: false,
      is_active: true,
      status: "active",
      contact_number: "",
      whatsapp: "",
      whatsapp_number: "",
      instagram: "",
      instagram_url: "",
      website_url: "",
      opening_time: "",
      closing_time: "",
      working_days: [],
      collections_text: "",
      linked_product_ids: [],
      opening_hours: "",
      image: "",
      logo_url: "",
      banner_images: [],
    },
  });

  useEffect(() => {
    if (!boutiqueQuery.data) return;
    form.reset({
      name: boutiqueQuery.data.name ?? "",
      description: boutiqueQuery.data.description ?? "",
      address: boutiqueQuery.data.address ?? "",
      full_address: boutiqueQuery.data.full_address ?? boutiqueQuery.data.address ?? "",
      phone: boutiqueQuery.data.phone ?? "",
      phone_number: boutiqueQuery.data.phone_number ?? boutiqueQuery.data.phone ?? "",
      location: boutiqueQuery.data.location ?? "",
      latitude:
        boutiqueQuery.data.latitude != null ? String(boutiqueQuery.data.latitude) : "",
      longitude:
        boutiqueQuery.data.longitude != null ? String(boutiqueQuery.data.longitude) : "",
      rating: boutiqueQuery.data.rating ?? 0,
      reviews_count: boutiqueQuery.data.reviews_count ?? 0,
      verified: boutiqueQuery.data.verified,
      is_verified: boutiqueQuery.data.is_verified ?? boutiqueQuery.data.verified,
      featured: boutiqueQuery.data.featured,
      is_active: boutiqueQuery.data.is_active ?? boutiqueQuery.data.status === "active",
      status: boutiqueQuery.data.status,
      contact_number: boutiqueQuery.data.contact_number ?? "",
      whatsapp: boutiqueQuery.data.whatsapp ?? "",
      whatsapp_number: boutiqueQuery.data.whatsapp_number ?? boutiqueQuery.data.whatsapp ?? "",
      instagram: boutiqueQuery.data.instagram ?? "",
      instagram_url: boutiqueQuery.data.instagram_url ?? boutiqueQuery.data.instagram ?? "",
      website_url: boutiqueQuery.data.website_url ?? "",
      opening_time: boutiqueQuery.data.opening_time ?? "",
      closing_time: boutiqueQuery.data.closing_time ?? "",
      working_days: boutiqueQuery.data.working_days ?? [],
      collections_text: (boutiqueQuery.data.collections ?? []).map((item) => item.name).join(", "),
      linked_product_ids: boutiqueQuery.data.linked_product_ids ?? [],
      opening_hours: boutiqueQuery.data.opening_hours ?? "",
      image: boutiqueQuery.data.image ?? "",
      logo_url: boutiqueQuery.data.logo_url ?? "",
      banner_images:
        boutiqueQuery.data.gallery_images?.length
          ? boutiqueQuery.data.gallery_images
          : boutiqueQuery.data.banner_images ?? [],
    });
  }, [boutiqueQuery.data, form]);

  const watchedImage = form.watch("image");
  const watchedLogo = form.watch("logo_url");
  const watchedBannerImages = form.watch("banner_images");
  const watchedStatus = form.watch("status");
  const watchedRating = form.watch("rating");

  const createdAt = boutiqueQuery.data?.created_at
    ? format(new Date(boutiqueQuery.data.created_at), "dd MMM yyyy, hh:mm a")
    : "N/A";
  const updatedAt = boutiqueQuery.data?.updated_at
    ? format(new Date(boutiqueQuery.data.updated_at), "dd MMM yyyy, hh:mm a")
    : "N/A";

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await updateMutation.mutateAsync(toPayload(values));
      toast.success("Boutique details saved");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save boutique");
    }
  });

  const uploadImage = async (file: File) => {
    if (!file.type.startsWith("image/") || !assertAllowedImageMime(file)) {
      toast.error("Use JPG, PNG, or WebP only");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      toast.error("Image size must be less than 8MB");
      return;
    }

    setIsUploading(true);
    try {
      const compressed = await compressImage(file);
      const uploadFile = new File([compressed], "cover.webp", { type: "image/webp" });
      const meta = await uploadBoutiqueImage(uploadFile, {
        boutiqueId,
        kind: "cover",
      });
      form.setValue("image", meta.url, { shouldDirty: true, shouldValidate: true });
      toast.success("Cover image uploaded");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to upload image");
    } finally {
      setIsUploading(false);
    }
  };

  const removeImage = () => {
    form.setValue("image", "", { shouldDirty: true, shouldValidate: true });
  };

  const uploadLogoImage = async (file: File) => {
    if (!file.type.startsWith("image/") || !assertAllowedImageMime(file)) {
      toast.error("Use JPG, PNG, or WebP only");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      toast.error("Image size must be less than 8MB");
      return;
    }
    setIsUploading(true);
    try {
      const compressed = await compressImage(file);
      const uploadFile = new File([compressed], "logo.webp", { type: "image/webp" });
      const meta = await uploadBoutiqueImage(uploadFile, {
        boutiqueId,
        kind: "logo",
      });
      form.setValue("logo_url", meta.url, { shouldDirty: true, shouldValidate: true });
      toast.success("Logo uploaded successfully");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to upload logo");
    } finally {
      setIsUploading(false);
    }
  };

  const addBannerImage = async (file: File) => {
    if (watchedBannerImages.length >= 10) {
      toast.error("You can upload maximum 10 gallery images");
      return;
    }
    if (!file.type.startsWith("image/") || !assertAllowedImageMime(file)) {
      toast.error("Use JPG, PNG, or WebP only");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      toast.error("Image size must be less than 8MB");
      return;
    }
    setIsUploading(true);
    setGalleryUploadPct(0);
    try {
      const compressed = await compressImage(file);
      const uploadFile = new File([compressed], "gallery.webp", { type: "image/webp" });
      const meta = await uploadBoutiqueImage(uploadFile, {
        boutiqueId,
        kind: "gallery",
        onProgress: (p) => setGalleryUploadPct(p),
      });
      form.setValue("banner_images", [...watchedBannerImages, meta.url], {
        shouldDirty: true,
      });
      toast.success("Gallery image added — save to persist");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to upload gallery image");
    } finally {
      setGalleryUploadPct(null);
      setIsUploading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteMutation.mutateAsync();
      toast.success("Boutique deleted successfully");
      router.push("/boutiques");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to delete boutique");
    } finally {
      setShowDeleteConfirm(false);
    }
  };

  const applyFlagAction = (action: "verify" | "feature") => {
    if (action === "verify") {
      form.setValue("verified", true, { shouldDirty: true });
      toast.success("Verification queued. Click Save Changes to persist.");
      return;
    }
    form.setValue("featured", true, { shouldDirty: true });
    toast.success("Featured flag queued. Click Save Changes to persist.");
  };

  if (boutiqueQuery.isLoading) {
    return <BoutiqueDetailsSkeleton />;
  }

  if (boutiqueQuery.isError || !boutiqueQuery.data) {
    return (
      <ErrorState
        message={boutiqueQuery.error?.message ?? "Boutique not found"}
        onRetry={() => boutiqueQuery.refetch()}
      />
    );
  }

  return (
    <section className="space-y-6">
      <Card className="relative overflow-hidden border-slate-700 p-0">
        {watchedImage ? (
          <img src={watchedImage} alt={form.watch("name")} className="h-64 w-full object-cover opacity-40" />
        ) : (
          <div className="h-64 w-full bg-linear-to-r from-slate-800 via-slate-900 to-slate-800" />
        )}
        <div className="absolute inset-0 bg-linear-to-t from-slate-950 via-slate-950/65 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 flex flex-col gap-4 p-6 md:flex-row md:items-end md:justify-between">
          <div className="flex items-center gap-4">
            <div className="h-20 w-20 overflow-hidden rounded-xl border border-slate-600 bg-slate-900">
              {watchedImage ? (
                <img src={watchedImage} alt={form.watch("name")} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-xs text-slate-400">No Image</div>
              )}
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-white">{form.watch("name") || "Boutique Details"}</h1>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-slate-200">
                <span className="inline-flex items-center gap-1 rounded-full border border-slate-600 px-3 py-1">
                  <Store className="h-4 w-4" />
                  {watchedStatus === "active" ? "Active" : "Inactive"}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Star className="h-4 w-4 text-amber-400" />
                  {Number(watchedRating).toFixed(1)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  {form.watch("location") || "N/A"}
                </span>
              </div>
            </div>
          </div>
          <div className="rounded-lg border border-slate-700 bg-slate-900/80 px-4 py-2 text-xs text-slate-300">
            <p>Created: {createdAt}</p>
            <p>Last Updated: {updatedAt}</p>
          </div>
        </div>
      </Card>

      <form className="grid gap-6 lg:grid-cols-3" onSubmit={onSubmit}>
        <Card className="space-y-5 lg:col-span-2">
          <div>
            <h2 className="text-lg font-semibold text-slate-100">Boutique Information</h2>
            <p className="mt-1 text-sm text-slate-400">Edit details and keep customer experience in sync.</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm text-slate-300">Boutique Name</label>
              <Input {...form.register("name")} />
              <p className="text-xs text-red-400">{form.formState.errors.name?.message}</p>
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-sm text-slate-300">Description</label>
              <textarea
                {...form.register("description")}
                rows={4}
                className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
                placeholder="Describe boutique experience, assortment, and style."
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm text-slate-300">Location</label>
              <Input {...form.register("location")} />
              <p className="text-xs text-red-400">{form.formState.errors.location?.message}</p>
            </div>

            <div className="space-y-2">
              <label className="text-sm text-slate-300">Rating</label>
              <Input {...form.register("rating")} type="number" min={0} max={5} step="0.1" />
              <p className="text-xs text-red-400">{form.formState.errors.rating?.message}</p>
            </div>

            <div className="space-y-2">
              <label className="text-sm text-slate-300">Address</label>
              <Input {...form.register("address")} placeholder="Store address" />
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-sm text-slate-300">Full Address (for maps fallback)</label>
              <Input {...form.register("full_address")} placeholder="Complete address with pin code" />
            </div>

            <div className="space-y-2">
              <label className="text-sm text-slate-300">Phone</label>
              <Input {...form.register("phone")} placeholder="+91..." />
            </div>

            <div className="space-y-2">
              <label className="text-sm text-slate-300">Phone Number (Required)</label>
              <Input {...form.register("phone_number")} placeholder="+91..." />
              <p className="text-xs text-red-400">{form.formState.errors.phone_number?.message}</p>
            </div>

            <div className="space-y-2">
              <label className="text-sm text-slate-300">Contact Number</label>
              <Input {...form.register("contact_number")} placeholder="+91..." />
            </div>

            <div className="space-y-2">
              <label className="text-sm text-slate-300">WhatsApp</label>
              <Input {...form.register("whatsapp")} placeholder="91..." />
            </div>

            <div className="space-y-2">
              <label className="text-sm text-slate-300">WhatsApp Number (wa.me)</label>
              <Input {...form.register("whatsapp_number")} placeholder="9198..." />
            </div>

            <div className="space-y-2">
              <label className="text-sm text-slate-300">Instagram</label>
              <Input {...form.register("instagram")} placeholder="@boutique" />
            </div>

            <div className="space-y-2">
              <label className="text-sm text-slate-300">Instagram URL</label>
              <Input {...form.register("instagram_url")} placeholder="https://instagram.com/..." />
            </div>

            <div className="space-y-2">
              <label className="text-sm text-slate-300">Website URL</label>
              <Input {...form.register("website_url")} placeholder="https://..." />
            </div>

            <div className="space-y-2">
              <label className="text-sm text-slate-300">Reviews Count</label>
              <Input {...form.register("reviews_count")} type="number" min={0} />
            </div>

            <div className="space-y-2">
              <label className="text-sm text-slate-300">Opening Hours</label>
              <Input {...form.register("opening_hours")} placeholder="10:30 AM - 8:00 PM" />
            </div>

            <div className="space-y-2">
              <label className="text-sm text-slate-300">Opening Time (24h HH:mm)</label>
              <Input {...form.register("opening_time")} placeholder="10:30" />
            </div>

            <div className="space-y-2">
              <label className="text-sm text-slate-300">Closing Time (24h HH:mm)</label>
              <Input {...form.register("closing_time")} placeholder="20:00" />
            </div>

            <div className="space-y-2">
              <label className="text-sm text-slate-300">Latitude</label>
              <Input {...form.register("latitude")} placeholder="28.61" />
            </div>

            <div className="space-y-2">
              <label className="text-sm text-slate-300">Longitude</label>
              <Input {...form.register("longitude")} placeholder="77.20" />
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-sm text-slate-300">Collections (comma separated)</label>
              <Input {...form.register("collections_text")} placeholder="Rings, Wedding, Men, Earrings" />
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-sm text-slate-300">Working Days</label>
              <div className="flex flex-wrap gap-3 rounded-md border border-slate-700 p-3">
                {["monday","tuesday","wednesday","thursday","friday","saturday","sunday"].map((day) => {
                  const selected = form.watch("working_days");
                  const isChecked = selected.includes(day);
                  return (
                    <label key={day} className="flex items-center gap-1 text-xs capitalize text-slate-300">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={(event) => {
                          const next = event.target.checked
                            ? [...selected, day]
                            : selected.filter((item) => item !== day);
                          form.setValue("working_days", next, { shouldDirty: true });
                        }}
                      />
                      {day.slice(0, 3)}
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-sm text-slate-300">Assigned Products</label>
              <select
                multiple
                value={form.watch("linked_product_ids")}
                onChange={(event) => {
                  const values = Array.from(event.target.selectedOptions).map((option) => option.value);
                  form.setValue("linked_product_ids", values, { shouldDirty: true });
                }}
                className="h-36 w-full rounded-md border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100"
              >
                {(productsQuery.data ?? []).map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name} - {product.category_name ?? product.category}
                  </option>
                ))}
              </select>
              <p className="text-xs text-slate-400">Use CMD/CTRL to multi-select products.</p>
            </div>

            <div className="space-y-2">
              <label className="text-sm text-slate-300">Status</label>
              <select
                {...form.register("status")}
                className="h-10 w-full rounded-md border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            <div className="mt-7 flex gap-6">
              <label className="flex items-center gap-2 text-sm text-slate-300">
                <input type="checkbox" {...form.register("verified")} className="h-4 w-4" />
                Verified
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-300">
                <input type="checkbox" {...form.register("is_verified")} className="h-4 w-4" />
                Is Verified
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-300">
                <input type="checkbox" {...form.register("featured")} className="h-4 w-4" />
                Featured
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-300">
                <input type="checkbox" {...form.register("is_active")} className="h-4 w-4" />
                Active
              </label>
            </div>
          </div>
        </Card>

        <Card className="space-y-4">
          <h3 className="text-base font-semibold text-slate-100">Media Management</h3>
          <div className="rounded-lg border border-slate-700 p-3">
            <p className="mb-2 text-sm font-medium text-slate-200">Cover Image</p>
            <div className="overflow-hidden rounded-lg border border-slate-700 bg-slate-950">
              {watchedImage ? (
                <img src={watchedImage} alt="Cover Preview" className="h-36 w-full object-cover" />
              ) : (
                <div className="flex h-36 items-center justify-center text-sm text-slate-400">No cover image</div>
              )}
            </div>
            <label className="mt-3 block">
              <span className="mb-2 block text-xs text-slate-400">Upload cover image (webp optimized)</span>
              <Input
                type="file"
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void uploadImage(file);
                }}
              />
            </label>
            <div className="mt-2 flex gap-2">
              <Button type="button" variant="outline" onClick={removeImage}>
                Delete cover
              </Button>
            </div>
          </div>

          <div className="rounded-lg border border-slate-700 p-3">
            <p className="mb-2 text-sm font-medium text-slate-200">Logo Image</p>
            <div className="overflow-hidden rounded-lg border border-slate-700 bg-slate-950">
              {watchedLogo ? (
                <img src={watchedLogo} alt="Logo Preview" className="h-24 w-24 object-cover" />
              ) : (
                <div className="flex h-24 items-center justify-center text-sm text-slate-400">No logo image</div>
              )}
            </div>
            <label className="mt-3 block">
              <span className="mb-2 block text-xs text-slate-400">Upload square logo image</span>
              <Input
                type="file"
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void uploadLogoImage(file);
                }}
              />
            </label>
            <p className="mt-1 text-xs text-slate-500">Recommended ratio: 1:1</p>
          </div>

          <div className="rounded-lg border border-slate-700 p-3">
            <p className="mb-2 text-sm font-medium text-slate-200">Gallery Images ({watchedBannerImages.length}/10)</p>
            <label className="block">
              <span className="mb-2 block text-xs text-slate-400">Add gallery image</span>
              <Input
                type="file"
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void addBannerImage(file);
                }}
              />
            </label>
          </div>
          <div className="space-y-2">
            {watchedBannerImages.map((url, index) => (
              <div key={`${url}-${index}`} className="flex items-center gap-2 rounded-md border border-slate-700 p-2">
                <img src={url} alt={`Gallery ${index + 1}`} className="h-12 w-12 rounded object-cover" />
                <div className="min-w-0 flex-1 text-xs text-slate-300">
                  Image {index + 1}
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    if (index === 0) return;
                    const next = [...watchedBannerImages];
                    [next[index - 1], next[index]] = [next[index], next[index - 1]];
                    form.setValue("banner_images", next, { shouldDirty: true });
                  }}
                >
                  Up
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    if (index === watchedBannerImages.length - 1) return;
                    const next = [...watchedBannerImages];
                    [next[index + 1], next[index]] = [next[index], next[index + 1]];
                    form.setValue("banner_images", next, { shouldDirty: true });
                  }}
                >
                  Down
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => toast.info("Use delete + upload to replace this image")}
                >
                  Replace
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() =>
                    form.setValue(
                      "banner_images",
                      watchedBannerImages.filter((_, idx) => idx !== index),
                      { shouldDirty: true },
                    )
                  }
                >
                  Delete
                </Button>
              </div>
            ))}
          </div>
          {isUploading ? (
            <p className="text-xs text-amber-300">
              {galleryUploadPct != null ? `Gallery upload: ${galleryUploadPct}%` : "Uploading media…"}
            </p>
          ) : null}
          <p className="text-xs text-slate-400">
            Images upload via the API to Supabase storage; click Save to store URLs on the boutique.
          </p>
        </Card>

        <Card className="space-y-3 lg:col-span-3">
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" disabled={updateMutation.isPending || isUploading}>
              {updateMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Save Changes
            </Button>
            <Button type="button" variant="outline" onClick={() => applyFlagAction("feature")}>
              Feature Boutique
            </Button>
            <Button type="button" variant="ghost" onClick={() => applyFlagAction("verify")}>
              <ShieldCheck className="mr-1 h-4 w-4" />
              Verify Boutique
            </Button>
            <Button type="button" variant="destructive" onClick={() => setShowDeleteConfirm(true)}>
              Delete Boutique
            </Button>
          </div>
          <p className="text-xs text-slate-400">
            Save triggers React Query invalidation so lists and dashboards refresh with latest boutique data.
          </p>
        </Card>
      </form>

      {showDeleteConfirm ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4">
          <Card className="w-full max-w-md space-y-3 border-slate-700">
            <h4 className="text-lg font-semibold text-slate-100">Delete boutique?</h4>
            <p className="text-sm text-slate-400">
              This performs a soft delete and marks boutique inactive. It can be restored from database later.
            </p>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setShowDeleteConfirm(false)}>
                Cancel
              </Button>
              <Button type="button" variant="destructive" onClick={handleDelete} disabled={deleteMutation.isPending}>
                {deleteMutation.isPending ? "Deleting..." : "Confirm Delete"}
              </Button>
            </div>
          </Card>
        </div>
      ) : null}
    </section>
  );
}
