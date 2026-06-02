const JEWELLER_DOCUMENTS_BUCKET = "jeweller-documents";

/** Minimum products required before a jeweller can launch (matches Jewellers App). */
export const MIN_PRODUCTS_FOR_LAUNCH = 5;

/**
 * True only after the jeweller completes onboarding, adds >= 5 products, and launches.
 * `pending` means onboarding is still in progress — not admin review.
 */
export function isAwaitingAdminReview(
  status: string | null | undefined,
): boolean {
  return (status ?? "").toLowerCase() === "review";
}

/** @deprecated Use isAwaitingAdminReview — kept for call-site clarity during migration */
export function isPendingApprovalStatus(
  status: string | null | undefined,
): boolean {
  return isAwaitingAdminReview(status);
}

export function resolveJewellerDocumentUrl(
  fileUrl: string | null | undefined,
  supabaseUrl: string,
): string | null {
  if (!fileUrl?.trim()) return null;
  const trimmed = fileUrl.trim();
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  const base = supabaseUrl.replace(/\/$/, "");
  const path = trimmed.replace(/^\//, "");
  return `${base}/storage/v1/object/public/${JEWELLER_DOCUMENTS_BUCKET}/${path}`;
}

export function isImageUrl(url: string): boolean {
  return /\.(jpe?g|png|gif|webp)(\?|$)/i.test(url);
}

export function isPdfUrl(url: string): boolean {
  return /\.pdf(\?|$)/i.test(url);
}

export { JEWELLER_DOCUMENTS_BUCKET };
