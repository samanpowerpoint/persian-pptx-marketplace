import { categories } from "./categories";
import type { Product } from "./types";

function categoryRef(slug: string): Product["category"] {
  const category = categories.find((c) => c.slug === slug);
  if (!category) throw new Error(`Unknown mock category slug: ${slug}`);
  return { id: category.id, slug: category.slug, name: category.name };
}

export const products: Product[] = [
  {
    id: "prod-1",
    slug: "defense-thesis-template",
    title: "قالب حرفه‌ای دفاع پایان‌نامه کارشناسی ارشد",
    description:
      "قالبی کامل برای جلسه دفاع، شامل اسلایدهای مقدمه، مرور ادبیات، روش تحقیق، یافته‌ها و نتیجه‌گیری با چیدمان استاندارد دانشگاهی.",
    category: categoryRef("academic"),
    priceToman: 89000,
    compareAtPriceToman: 129000,
    slideCount: 34,
    avgRating: 4.8,
    ratingCount: 212,
    downloadCount: 1840,
    previewImages: [{ url: null, width: 1280, height: 720 }],
    isNew: false,
    publishedAt: "2026-05-12",
  },
  {
    id: "prod-2",
    slug: "quarterly-business-review",
    title: "گزارش عملکرد فصلی برای مدیران",
    description: "ساختار آماده برای ارائه گزارش فصلی به هیئت‌مدیره، با نمودارهای مالی و جدول شاخص‌های کلیدی عملکرد.",
    category: categoryRef("business"),
    priceToman: 149000,
    compareAtPriceToman: null,
    slideCount: 28,
    avgRating: 4.6,
    ratingCount: 97,
    downloadCount: 640,
    previewImages: [{ url: null, width: 1280, height: 720 }],
    isNew: true,
    publishedAt: "2026-08-01",
  },
  {
    id: "prod-3",
    slug: "cardiology-case-presentation",
    title: "ارائه موارد بالینی قلب و عروق",
    description: "قالب تخصصی برای ارائه موارد بیمار در گزارش صبحگاهی بخش قلب، با جای‌گذاری آماده برای تصاویر آنژیوگرافی و نوار قلب.",
    category: categoryRef("medical"),
    priceToman: 119000,
    compareAtPriceToman: null,
    slideCount: 22,
    avgRating: 4.9,
    ratingCount: 158,
    downloadCount: 980,
    previewImages: [{ url: null, width: 1280, height: 720 }],
    isNew: false,
    publishedAt: "2026-03-22",
  },
  {
    id: "prod-4",
    slug: "agile-sprint-retrospective",
    title: "جلسه بازنگری اسپرینت به سبک چابک",
    description: "قالبی برای تیم‌های نرم‌افزاری جهت برگزاری رتروسپکتیو، شامل بخش‌های چه‌خوب‌پیش‌رفت، چه‌بد‌پیش‌رفت و اقدامات بعدی.",
    category: categoryRef("management"),
    priceToman: 69000,
    compareAtPriceToman: 89000,
    slideCount: 16,
    avgRating: 4.5,
    ratingCount: 74,
    downloadCount: 1210,
    previewImages: [{ url: null, width: 1280, height: 720 }],
    isNew: false,
    publishedAt: "2026-06-18",
  },
  {
    id: "prod-5",
    slug: "structural-engineering-seminar",
    title: "سمینار طراحی سازه‌های فولادی",
    description: "قالب ارائه سمینار درسی با جای‌گذاری آماده برای فرمول‌ها، نمودار تنش-کرنش و جزئیات اجرایی اتصالات.",
    category: categoryRef("engineering"),
    priceToman: 99000,
    compareAtPriceToman: null,
    slideCount: 26,
    avgRating: 4.7,
    ratingCount: 63,
    downloadCount: 455,
    previewImages: [{ url: null, width: 1280, height: 720 }],
    isNew: true,
    publishedAt: "2026-07-29",
  },
  {
    id: "prod-6",
    slug: "sociology-research-methods",
    title: "روش‌های پژوهش کیفی در جامعه‌شناسی",
    description: "قالب کلاسی برای تدریس روش‌های پژوهش کیفی، شامل مقایسه رویکردها و نمونه‌های مصاحبه ساختاریافته.",
    category: categoryRef("humanities"),
    priceToman: 59000,
    compareAtPriceToman: null,
    slideCount: 19,
    avgRating: 4.4,
    ratingCount: 41,
    downloadCount: 302,
    previewImages: [{ url: null, width: 1280, height: 720 }],
    isNew: false,
    publishedAt: "2026-02-14",
  },
  {
    id: "prod-7",
    slug: "investor-pitch-deck",
    title: "پیچ دک جذب سرمایه برای استارتاپ",
    description: "ساختار استاندارد پیچ دک برای جلسات با سرمایه‌گذار: مسئله، راه‌حل، بازار، مدل درآمدی و تیم.",
    category: categoryRef("corporate"),
    priceToman: 179000,
    compareAtPriceToman: 219000,
    slideCount: 18,
    avgRating: 4.9,
    ratingCount: 289,
    downloadCount: 2130,
    previewImages: [{ url: null, width: 1280, height: 720 }],
    isNew: false,
    publishedAt: "2026-04-05",
  },
  {
    id: "prod-8",
    slug: "classroom-science-lesson",
    title: "طرح درس علوم پایه ششم — منظومه شمسی",
    description: "قالب آموزشی برای معلمان ابتدایی با تصویرسازی ساده و سؤالات تعاملی پایان درس.",
    category: categoryRef("education"),
    priceToman: 39000,
    compareAtPriceToman: null,
    slideCount: 14,
    avgRating: 4.6,
    ratingCount: 118,
    downloadCount: 1560,
    previewImages: [{ url: null, width: 1280, height: 720 }],
    isNew: true,
    publishedAt: "2026-07-30",
  },
];

export function getFeaturedProducts(limit = 4): Product[] {
  return [...products].sort((a, b) => b.downloadCount - a.downloadCount).slice(0, limit);
}

export function getNewestProducts(limit = 4): Product[] {
  return [...products]
    .filter((p) => p.isNew)
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
    .slice(0, limit);
}

export function getPopularProducts(limit = 4): Product[] {
  return [...products].sort((a, b) => b.avgRating - a.avgRating).slice(0, limit);
}
