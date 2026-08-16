import type { Product } from "@/lib/mock-data";

import { ProductCard } from "../products/ProductCard";

export interface ProductSectionProps {
  title: string;
  subtitle?: string;
  products: Product[];
  viewAllHref?: string;
}

export function ProductSection({ title, subtitle, products, viewAllHref }: ProductSectionProps): JSX.Element {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-end justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground sm:text-2xl">{title}</h2>
          {subtitle && <p className="mt-1 text-sm text-foreground-muted">{subtitle}</p>}
        </div>
        {viewAllHref && (
          <a href={viewAllHref} className="text-sm font-medium text-accent-600 transition-colors hover:text-accent-700 dark:text-accent-400">
            مشاهده همه
          </a>
        )}
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
