import { ApiHealthBanner } from "@/components/ApiHealthBanner";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { CategorySection } from "@/components/home/CategorySection";
import { HeroSection } from "@/components/home/HeroSection";
import { ProductSection } from "@/components/home/ProductSection";
import { TrustSection } from "@/components/home/TrustSection";
import { categories, getFeaturedProducts, getNewestProducts, getPopularProducts } from "@/lib/mock-data";

export default function HomePage(): JSX.Element {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <ApiHealthBanner />

      <main className="flex-1">
        <HeroSection />
        <CategorySection categories={categories} />
        <ProductSection title="جدیدترین پاورپوینت‌ها" subtitle="تازه‌ترین فایل‌های اضافه‌شده به فروشگاه" products={getNewestProducts()} viewAllHref="/search?sort=newest" />
        <ProductSection title="پرفروش‌ترین‌ها" subtitle="پرطرفدارترین فایل‌ها بر اساس تعداد دانلود" products={getFeaturedProducts()} viewAllHref="/search?sort=popular" />
        <TrustSection />
        <ProductSection title="محبوب‌ترین‌ها" subtitle="بالاترین امتیاز از خریداران" products={getPopularProducts()} viewAllHref="/search?sort=rating" />
      </main>

      <SiteFooter />
    </div>
  );
}
