import { ArrowLeft, PlayCircle } from "lucide-react";

import { SlideCanvas } from "../products/SlideCanvas";
import { SearchBar } from "../navigation/SearchBar";

export function HeroSection(): JSX.Element {
  return (
    <section className="border-b border-border bg-surface">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-20">
        <div className="flex flex-col gap-6">
          <h1 className="text-3xl font-bold leading-tight text-foreground sm:text-4xl lg:text-5xl">
            فایل پاورپوینت آماده، برای همین امروز
          </h1>
          <p className="max-w-lg text-base leading-relaxed text-foreground-muted sm:text-lg">
            هزاران قالب دانشگاهی، آموزشی و شرکتی برای دانلود فوری. هر فایل را قبل از خرید کامل پیش‌نمایش کنید.
          </p>

          <SearchBar size="lg" className="max-w-lg" />

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="/search"
              className="inline-flex h-12 items-center gap-2 rounded-lg bg-accent-600 px-6 text-sm font-medium text-white transition-colors hover:bg-accent-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-600 dark:bg-accent-500 dark:hover:bg-accent-400"
            >
              مشاهده فروشگاه
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="/about"
              className="inline-flex h-12 items-center gap-2 rounded-lg border border-border px-6 text-sm font-medium text-foreground transition-colors hover:border-border-strong hover:bg-surface-raised focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-600"
            >
              <PlayCircle className="h-4 w-4" aria-hidden="true" />
              نحوه کار فروشگاه
            </a>
          </div>
        </div>

        {/* Mobile/tablet: a single, real, appropriately-sized visual — not
            a shrunk copy of the desktop stack, which needs more horizontal
            room than these widths have. Hidden at lg+, where the fanned
            stack below takes over. */}
        <div className="lg:hidden" aria-hidden="true">
          <div className="relative mx-auto w-full max-w-xs">
            <SlideCanvas
              alt=""
              accentTone="accent"
              slideNumber={1}
              categorySlug="business"
              className="shadow-md"
            />
            <span className="absolute -bottom-3 start-4 rounded-full border border-border bg-surface-raised px-3 py-1 text-xs font-medium text-foreground-muted shadow-sm">
              +۸ دسته‌بندی تخصصی
            </span>
          </div>
        </div>

        {/* Desktop: the fanned three-slide stack. Each card now gets a
            distinct categorySlug/slideNumber so the three are visually
            different motifs, not three copies of the same placeholder. */}
        <div className="relative hidden lg:block" aria-hidden="true">
          <div className="mx-auto w-full max-w-sm rotate-3">
            <SlideCanvas alt="" accentTone="accent" slideNumber={3} categorySlug="business" className="shadow-lg" />
          </div>
          <div className="absolute inset-x-0 top-6 mx-auto w-full max-w-sm -rotate-2 opacity-70">
            <SlideCanvas alt="" slideNumber={2} categorySlug="engineering" className="shadow-md" />
          </div>
          <div className="absolute inset-x-0 top-12 mx-auto w-full max-w-sm rotate-6 opacity-40">
            <SlideCanvas alt="" slideNumber={1} categorySlug="medical" className="shadow-sm" />
          </div>
        </div>
      </div>
    </section>
  );
}
