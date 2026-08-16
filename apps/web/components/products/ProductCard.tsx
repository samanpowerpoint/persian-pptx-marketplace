"use client";

import { Download, Heart } from "lucide-react";
import { useState } from "react";

import type { Product } from "@/lib/mock-data";

import { Badge } from "../ui/Badge";
import { Card } from "../ui/Card";
import { PriceTag } from "./PriceTag";
import { RatingStars } from "./RatingStars";
import { SlideCanvas } from "./SlideCanvas";

export interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps): JSX.Element {
  const [favorited, setFavorited] = useState(false);
  const hasDiscount = product.compareAtPriceToman !== null && product.compareAtPriceToman > product.priceToman;

  return (
    <article className="group flex h-full flex-col">
      <Card padding="none" interactive className="flex h-full flex-col overflow-hidden">
        <div className="relative">
          <SlideCanvas
            imageUrl={product.previewImages[0]?.url}
            alt={`پیش‌نمایش اسلاید ${product.title}`}
            categorySlug={product.category.slug}
            className="rounded-none border-0 border-b border-border"
          />
          <div className="absolute inset-x-2 top-2 flex items-start justify-between">
            <div className="flex gap-1.5">
              {product.isNew && <Badge variant="accent">جدید</Badge>}
              {hasDiscount && <Badge variant="danger">تخفیف</Badge>}
            </div>
            <button
              type="button"
              onClick={() => setFavorited((value) => !value)}
              aria-pressed={favorited}
              aria-label={favorited ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}
              className="rounded-full bg-surface-raised/90 p-1.5 text-foreground-muted shadow-sm transition-colors hover:text-danger focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent-600"
            >
              <Heart className={["h-4 w-4", favorited ? "fill-danger text-danger" : ""].join(" ")} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-2.5 p-4">
          <span className="text-xs font-medium text-foreground-muted">{product.category.name}</span>
          <a
            href={`/products/${product.slug}`}
            className="line-clamp-2 text-base font-semibold leading-snug text-foreground transition-colors hover:text-accent-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent-600 focus-visible:outline-offset-2"
          >
            {product.title}
          </a>

          <div className="flex items-center justify-between">
            <RatingStars value={product.avgRating} count={product.ratingCount} />
            <span className="flex items-center gap-1 text-xs text-foreground-muted">
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              {product.downloadCount.toLocaleString("fa-IR")}
            </span>
          </div>

          <div className="mt-auto flex items-end justify-between gap-3 border-t border-border pt-3">
            <PriceTag priceToman={product.priceToman} compareAtPriceToman={product.compareAtPriceToman} />
            <a
              href={`/products/${product.slug}`}
              className="shrink-0 rounded-lg bg-accent-600 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-accent-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-600 dark:bg-accent-500 dark:hover:bg-accent-400"
            >
              مشاهده
            </a>
          </div>
        </div>
      </Card>
    </article>
  );
}
