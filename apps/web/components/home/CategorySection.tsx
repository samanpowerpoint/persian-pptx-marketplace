import type { Category } from "@/lib/mock-data";

import { CategoryCard } from "../categories/CategoryCard";

export interface CategorySectionProps {
  categories: Category[];
}

export function CategorySection({ categories }: CategorySectionProps): JSX.Element {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h2 className="mb-6 text-xl font-bold text-foreground sm:text-2xl">دسته‌بندی‌ها</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {categories.map((category) => (
          <CategoryCard key={category.id} category={category} />
        ))}
      </div>
    </section>
  );
}
