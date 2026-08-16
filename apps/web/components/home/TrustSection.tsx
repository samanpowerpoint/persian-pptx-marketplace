import { FileCheck, Headset, ShieldCheck, Zap } from "lucide-react";

const points = [
  {
    icon: FileCheck,
    title: "فایل واقعی و قابل ویرایش",
    description: "هر فایل پیش از انتشار بررسی می‌شود و به‌صورت pptx قابل ویرایش تحویل داده می‌شود.",
  },
  {
    icon: ShieldCheck,
    title: "پرداخت امن",
    description: "پرداخت از طریق درگاه‌های معتبر بانکی انجام می‌شود؛ اطلاعات کارت شما نزد ما ذخیره نمی‌شود.",
  },
  {
    icon: Zap,
    title: "دانلود فوری پس از خرید",
    description: "بلافاصله بعد از تکمیل پرداخت، لینک دانلود در حساب کاربری شما فعال می‌شود.",
  },
  {
    icon: Headset,
    title: "پشتیبانی پاسخ‌گو",
    description: "برای هر سؤال درباره فایل‌ها یا سفارش، تیم پشتیبانی همان روز پاسخ می‌دهد.",
  },
];

export function TrustSection(): JSX.Element {
  return (
    <section className="border-y border-border bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {points.map((point) => (
            <div key={point.title} className="flex flex-col gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-50 text-accent-600 dark:bg-accent-950 dark:text-accent-400">
                <point.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="text-sm font-semibold text-foreground">{point.title}</h3>
              <p className="text-sm leading-relaxed text-foreground-muted">{point.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
