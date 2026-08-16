/**
 * These shapes intentionally mirror the fields already defined on the
 * `Product`/`Category` Prisma models (packages/database/prisma/schema.prisma)
 * — price in integer Toman, slide count, preview images, etc. — so that
 * when apps/api ships real catalog endpoints, only lib/mock-data/*.ts
 * gets replaced with a real fetch layer; every component consuming
 * `Product`/`Category` stays unchanged.
 */

export interface ProductPreviewImage {
  /** Absolute or relative URL to a rendered slide-preview image. `null` means: render the SlideCanvas placeholder instead of an <img>. */
  url: string | null;
  width: number;
  height: number;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: Pick<Category, "id" | "slug" | "name">;
  priceToman: number;
  compareAtPriceToman: number | null;
  slideCount: number;
  avgRating: number;
  ratingCount: number;
  downloadCount: number;
  previewImages: ProductPreviewImage[];
  isNew: boolean;
  publishedAt: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  productCount: number;
}
