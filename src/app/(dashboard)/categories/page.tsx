"use client";

import { CmsSectionManager } from "@/components/cms/cms-section-manager-lazy";
import type { CategoryRow } from "@/lib/api/services/cms";

export default function CategoriesPage() {
  return (
    <CmsSectionManager<CategoryRow>
      section="categories"
      title="Categories"
      description="Bangles, Rings, Necklaces and every other category surfaced on the Collections screen and category chips."
      imageFolder="categories"
      formFields={[
        { key: "name", label: "Name", placeholder: "Rings, Necklaces, Bangles…" },
        { key: "slug", label: "Slug", helper: "Auto-generated when blank" },
        { key: "subtitle", label: "Subtitle", placeholder: "Optional tagline" },
        { key: "description", label: "Description", type: "textarea" },
        { key: "image", label: "Category image", type: "image", imageFolder: "categories" },
      ]}
      listColumns={[
        {
          key: "image",
          header: "Image",
          render: (row) =>
            row.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={row.image}
                alt={row.name}
                className="h-12 w-12 rounded-md object-cover"
              />
            ) : (
              <div className="h-12 w-12 rounded-md bg-slate-800" />
            ),
        },
        { key: "name", header: "Name" },
        { key: "subtitle", header: "Subtitle" },
      ]}
      rowTitle={(row) => row.name}
    />
  );
}
