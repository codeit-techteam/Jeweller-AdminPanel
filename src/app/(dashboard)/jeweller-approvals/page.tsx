"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import {
  CheckCircle,
  ChevronRight,
  ExternalLink,
  FileText,
  Loader2,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { listBoutiques } from "@/lib/api/services/boutiques";
import { updateBoutique } from "@/lib/api/services/boutiques";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/feedback/error-state";
import type { Boutique, StoreApprovalStatus } from "@/types";

// ─── Types ───────────────────────────────────────────────────────────────────

type TabFilter = "review" | "approved" | "rejected" | "all";

type BusinessDocument = {
  id: string;
  boutique_id: string;
  type: string;
  name: string;
  file_url: string;
  status: string;
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: StoreApprovalStatus | null }) {
  if (status === "review") {
    return (
      <span className="inline-flex items-center rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-400">
        Pending Review
      </span>
    );
  }
  if (status === "approved") {
    return (
      <span className="inline-flex items-center rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-400">
        Approved
      </span>
    );
  }
  if (status === "rejected") {
    return (
      <span className="inline-flex items-center rounded-full bg-red-500/15 px-2.5 py-1 text-xs font-semibold text-red-400">
        Rejected
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-slate-700 px-2.5 py-1 text-xs font-semibold text-slate-400">
      Not Submitted
    </span>
  );
}

function DocStatusBadge({ status }: { status: string }) {
  if (status === "verified") {
    return <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs text-emerald-400">Verified</span>;
  }
  if (status === "pending") {
    return <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-xs text-amber-400">Pending</span>;
  }
  return <span className="rounded-full bg-slate-700 px-2 py-0.5 text-xs text-slate-400">{status}</span>;
}

// ─── Store Detail Drawer ──────────────────────────────────────────────────────

function StoreDetailDrawer({
  boutique,
  onClose,
  onApprove,
  onReject,
}: {
  boutique: Boutique;
  onClose: () => void;
  onApprove: () => void;
  onReject: () => void;
}) {
  const supabase = createClient();
  const queryClient = useQueryClient();

  const docsQuery = useQuery({
    queryKey: ["business-documents", boutique.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("business_documents")
        .select("*")
        .eq("boutique_id", boutique.id);
      if (error) throw new Error(error.message);
      return (data ?? []) as BusinessDocument[];
    },
  });

  const verifyDocMutation = useMutation({
    mutationFn: async (docId: string) => {
      const { error } = await supabase
        .from("business_documents")
        .update({ status: "verified" })
        .eq("id", docId);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["business-documents", boutique.id] });
      toast.success("Document marked as verified");
    },
    onError: (err: Error) => {
      toast.error(err.message);
    },
  });

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm"
        onClick={onClose}
      />
      {/* Drawer */}
      <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-lg flex-col overflow-y-auto border-l border-slate-700 bg-slate-950 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-100">{boutique.name}</h2>
            <p className="text-sm text-slate-400">{boutique.member_id ?? boutique.id}</p>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            ✕
          </Button>
        </div>

        <div className="flex-1 space-y-6 px-6 py-5">
          {/* Store Info */}
          <Card className="space-y-3 text-sm">
            <h3 className="font-semibold text-slate-200">Store Information</h3>
            <InfoRow label="Owner" value={boutique.owner_name} />
            <InfoRow label="Phone" value={boutique.contact_number} />
            <InfoRow label="Location" value={boutique.location} />
            <InfoRow
              label="Status"
              value={<StatusBadge status={boutique.store_status} />}
            />
            <InfoRow label="Products (active)" value={boutique.products_count != null ? String(boutique.products_count) : "—"} />
            <InfoRow
              label="Submitted"
              value={
                boutique.created_at
                  ? format(new Date(boutique.created_at), "dd MMM yyyy")
                  : "—"
              }
            />
          </Card>

          {/* Business Documents */}
          <div>
            <h3 className="mb-3 font-semibold text-slate-200">Business Documents</h3>
            {docsQuery.isLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : docsQuery.isError ? (
              <p className="text-sm text-red-400">{docsQuery.error.message}</p>
            ) : docsQuery.data?.length === 0 ? (
              <p className="text-sm text-slate-400">No documents uploaded.</p>
            ) : (
              <div className="space-y-2">
                {(docsQuery.data ?? []).map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900 px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <FileText className="h-4 w-4 text-slate-400" />
                      <div>
                        <p className="text-sm font-medium text-slate-200">{doc.name}</p>
                        <DocStatusBadge status={doc.status} />
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {doc.file_url ? (
                        <a
                          href={doc.file_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-amber-400 hover:underline"
                        >
                          View <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : null}
                      {doc.status !== "verified" ? (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => verifyDocMutation.mutate(doc.id)}
                          disabled={verifyDocMutation.isPending}
                        >
                          Mark Verified
                        </Button>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        {boutique.store_status === "review" ? (
          <div className="border-t border-slate-800 px-6 py-4">
            <p className="mb-3 text-xs text-slate-500">Review actions — changes are immediate.</p>
            <div className="flex gap-3">
              <Button className="flex-1 bg-emerald-600 hover:bg-emerald-700" onClick={onApprove}>
                <CheckCircle className="mr-2 h-4 w-4" />
                Approve Store
              </Button>
              <Button variant="destructive" className="flex-1" onClick={onReject}>
                <XCircle className="mr-2 h-4 w-4" />
                Reject Store
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </>
  );
}

function InfoRow({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="shrink-0 text-slate-400">{label}</span>
      <span className="text-right text-slate-200">{value ?? "—"}</span>
    </div>
  );
}

// ─── Reject Dialog ────────────────────────────────────────────────────────────

function RejectDialog({
  boutique,
  onClose,
  onSuccess,
}: {
  boutique: Boutique;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const queryClient = useQueryClient();
  const [reason, setReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleReject = async () => {
    if (!reason.trim()) {
      toast.error("Please enter a rejection reason");
      return;
    }
    setIsSubmitting(true);
    try {
      // 1. Update store_status via existing backend PUT
      await updateBoutique(boutique.id, {
        name: boutique.name,
        location: boutique.location ?? "",
        phone_number: boutique.contact_number ?? "",
        rating: 0,
        verified: false,
        is_verified: false,
        featured: false,
        is_active: false,
        status: "inactive",
        description: null,
        address: null,
        phone: boutique.contact_number,
        contact_number: boutique.contact_number,
        whatsapp: null,
        instagram: null,
        opening_hours: null,
        // @ts-expect-error – extra field forwarded to backend for trigger
        store_status: "rejected",
      });

      // 2. Insert custom rejection reason notification via server-side route
      if (boutique.jeweller_user_id) {
        const notifyRes = await fetch("/api/admin/boutique-notify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            jeweller_user_id: boutique.jeweller_user_id,
            boutique_id: boutique.id,
            reason: reason.trim(),
          }),
        });
        if (!notifyRes.ok) {
          console.warn("[jeweller-approvals] notification insert failed (non-fatal)");
        }
      }

      await queryClient.invalidateQueries({ queryKey: ["boutiques"] });
      toast.success("Store rejected — jeweller notified");
      onSuccess();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to reject store");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4">
        <Card className="w-full max-w-md space-y-4 border-slate-700">
          <h4 className="text-lg font-semibold text-slate-100">Reject Store</h4>
          <p className="text-sm text-slate-400">
            <span className="font-medium text-slate-200">{boutique.name}</span> — provide a
            reason that will be sent to the jeweller.
          </p>
          <div className="space-y-2">
            <label className="text-sm text-slate-300">Rejection Reason (required)</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={4}
              placeholder="e.g. GST certificate is not clearly readable. Please re-upload a high-quality scan."
              className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => void handleReject()}
              disabled={isSubmitting || !reason.trim()}
            >
              {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Confirm Reject
            </Button>
          </div>
        </Card>
      </div>
    </>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

const TAB_LABELS: { key: TabFilter; label: string }[] = [
  { key: "review", label: "Pending Review" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
  { key: "all", label: "All" },
];

export default function JewellerApprovalsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<TabFilter>("review");
  const [selectedBoutique, setSelectedBoutique] = useState<Boutique | null>(null);
  const [rejectTarget, setRejectTarget] = useState<Boutique | null>(null);
  const [approvingId, setApprovingId] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ["boutiques"],
    queryFn: listBoutiques,
    refetchInterval: 30_000,
  });

  const allJeweller = (query.data ?? []).filter((b) => b.is_self_managed);

  const counts: Record<TabFilter, number> = {
    review: allJeweller.filter((b) => b.store_status === "review").length,
    approved: allJeweller.filter((b) => b.store_status === "approved").length,
    rejected: allJeweller.filter((b) => b.store_status === "rejected").length,
    all: allJeweller.length,
  };

  const filtered =
    tab === "all"
      ? allJeweller
      : allJeweller.filter((b) => b.store_status === tab);

  const handleApprove = async (boutique: Boutique) => {
    setApprovingId(boutique.id);
    try {
      await updateBoutique(boutique.id, {
        name: boutique.name,
        // Use explicit location; fall back to address set during onboarding step 1
        location: boutique.location ?? boutique.address ?? boutique.full_address ?? "",
        phone_number: boutique.contact_number ?? boutique.phone_number ?? "",
        rating: boutique.rating ?? 0,
        verified: true,
        is_verified: true,
        featured: false,
        is_active: true,
        status: "active",
        description: boutique.description ?? null,
        address: boutique.address ?? boutique.full_address ?? boutique.location ?? "",
        phone: boutique.contact_number ?? boutique.phone_number ?? "",
        contact_number: boutique.contact_number ?? boutique.phone_number ?? "",
        whatsapp: null,
        instagram: null,
        opening_hours: null,
        store_status: "approved",
        is_onboarding_done: true,
      });
      await queryClient.invalidateQueries({ queryKey: ["boutiques"] });
      toast.success(`${boutique.name} approved — store is now live!`);
      setSelectedBoutique(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to approve store");
    } finally {
      setApprovingId(null);
    }
  };

  if (query.isLoading) {
    return (
      <section className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-12 w-full" />
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
      </section>
    );
  }

  if (query.isError) {
    return <ErrorState message={query.error.message} onRetry={() => query.refetch()} />;
  }

  return (
    <section className="space-y-5">
      {/* Page header */}
      <div>
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-6 w-6 text-amber-400" />
          <h1 className="text-xl font-semibold text-slate-100">Jeweller Approvals</h1>
        </div>
        <p className="mt-1 text-sm text-slate-400">
          Review and approve jeweller store applications. Approving makes a store live for
          customers instantly.
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {TAB_LABELS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`rounded-xl border p-3 text-left transition ${
              tab === key
                ? "border-amber-500/50 bg-amber-500/10"
                : "border-slate-800 bg-slate-900/50 hover:border-slate-700"
            }`}
          >
            <p className="text-xs text-slate-400">{label}</p>
            <p
              className={`mt-1 text-2xl font-semibold ${
                key === "review"
                  ? "text-amber-400"
                  : key === "approved"
                    ? "text-emerald-400"
                    : key === "rejected"
                      ? "text-red-400"
                      : "text-slate-100"
              }`}
            >
              {counts[key]}
            </p>
          </button>
        ))}
      </div>

      {/* Tab pills */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {TAB_LABELS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition ${
              tab === key
                ? "bg-amber-500 text-slate-900"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            {label}
            {counts[key] > 0 ? (
              <span className="ml-2 rounded-full bg-slate-700 px-1.5 py-0.5 text-xs">
                {counts[key]}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-base font-medium text-slate-300">
            No stores in &ldquo;{TAB_LABELS.find((t) => t.key === tab)?.label}&rdquo;
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {tab === "review"
              ? "No jeweller stores are awaiting review."
              : "Nothing to show here."}
          </p>
        </Card>
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="border-b border-slate-800 bg-slate-900">
              <tr>
                <th className="px-4 py-3 font-medium text-slate-300">Store Name</th>
                <th className="px-4 py-3 font-medium text-slate-300">Owner</th>
                <th className="px-4 py-3 font-medium text-slate-300">Phone</th>
                <th className="px-4 py-3 font-medium text-slate-300">Location</th>
                <th className="px-4 py-3 font-medium text-slate-300">Products</th>
                <th className="px-4 py-3 font-medium text-slate-300">Status</th>
                <th className="px-4 py-3 font-medium text-slate-300">Submitted</th>
                <th className="px-4 py-3 font-medium text-slate-300">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((boutique) => (
                <tr
                  key={boutique.id}
                  className="border-b border-slate-800/70 align-middle transition-colors hover:bg-slate-900/50"
                >
                  <td className="px-4 py-3">
                    <div>
                      <p className="font-medium text-slate-100">{boutique.name}</p>
                      {boutique.member_id ? (
                        <p className="text-xs text-slate-500">{boutique.member_id}</p>
                      ) : null}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-300">
                    {boutique.owner_name ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-slate-300">
                    {boutique.contact_number ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-slate-400">
                    {boutique.location ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-slate-300">
                    {boutique.products_count != null ? boutique.products_count : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={boutique.store_status} />
                  </td>
                  <td className="px-4 py-3 text-slate-400">
                    {boutique.created_at
                      ? format(new Date(boutique.created_at), "dd MMM yyyy")
                      : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedBoutique(boutique)}
                      >
                        View <ChevronRight className="ml-1 h-3 w-3" />
                      </Button>
                      {boutique.store_status === "review" ? (
                        <>
                          <Button
                            size="sm"
                            className="bg-emerald-600 text-white hover:bg-emerald-700"
                            onClick={() => void handleApprove(boutique)}
                            disabled={approvingId === boutique.id}
                          >
                            {approvingId === boutique.id ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              "Approve"
                            )}
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => setRejectTarget(boutique)}
                          >
                            Reject
                          </Button>
                        </>
                      ) : null}
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => router.push(`/boutiques/${boutique.id}`)}
                      >
                        Full Edit
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {/* Store detail drawer */}
      {selectedBoutique ? (
        <StoreDetailDrawer
          boutique={selectedBoutique}
          onClose={() => setSelectedBoutique(null)}
          onApprove={() => {
            void handleApprove(selectedBoutique);
          }}
          onReject={() => {
            setRejectTarget(selectedBoutique);
            setSelectedBoutique(null);
          }}
        />
      ) : null}

      {/* Reject dialog */}
      {rejectTarget ? (
        <RejectDialog
          boutique={rejectTarget}
          onClose={() => setRejectTarget(null)}
          onSuccess={() => setRejectTarget(null)}
        />
      ) : null}
    </section>
  );
}
