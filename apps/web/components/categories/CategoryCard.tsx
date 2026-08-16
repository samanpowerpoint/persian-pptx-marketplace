import {
  BookOpen,
  Briefcase,
  Building2,
  GraduationCap,
  Landmark,
  Stethoscope,
  Target,
  Wrench,
  type LucideIcon,
} from "lucide-react";

import type { Category } from "@/lib/mock-data";

import { Card } from "../ui/Card";

export interface CategoryCardProps {
  category: Category;
}

/** Presentation-only slug→icon mapping — not part of the Category data shape. */
const CATEGORY_ICONS: Record<string, LucideIcon> = {
  academic: GraduationCap,
  education: BookOpen,
  medical: Stethoscope,
  business: Briefcase,
  management: Target,
  engineering: Wrench,
  humanities: Landmark,
  corporate: Building2,
};

export function CategoryCard({ category }: CategoryCardProps): JSX.Element {
  const Icon = CATEGORY_ICONS[category.slug] ?? Briefcase;

  return (
    <a
      href={`/search?category=${category.slug}`}
      className="group block rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-600"
    >
      <Card
        interactive
        className="flex flex-col gap-4 transition-colors group-hover:border-accent-300 dark:group-hover:border-accent-700"
      >
        <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-accent-50 text-accent-600 transition-colors group-hover:bg-accent-100 dark:bg-accent-950 dark:text-accent-400 dark:group-hover:bg-accent-900">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-foreground">{category.name}</span>
          <span className="text-xs text-foreground-muted">{category.productCount.toLocaleString("fa-IR")}</span>
        </div>
      </Card>
    </a>
  );
}
