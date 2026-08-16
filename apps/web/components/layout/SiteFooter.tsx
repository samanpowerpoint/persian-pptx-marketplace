const columns = [
  {
    title: "درباره ما",
    links: [
      { href: "/about", label: "معرفی اسلایدبازار" },
      { href: "/blog", label: "وبلاگ" },
      { href: "/contact", label: "تماس با ما" },
    ],
  },
  {
    title: "دسته‌بندی‌ها",
    links: [
      { href: "/search?category=academic", label: "دانشگاهی" },
      { href: "/search?category=business", label: "کسب‌وکار" },
      { href: "/search?category=medical", label: "پزشکی" },
      { href: "/search?category=engineering", label: "مهندسی" },
    ],
  },
  {
    title: "پشتیبانی مشتری",
    links: [
      { href: "/faq", label: "سؤالات متداول" },
      { href: "/account/orders", label: "پیگیری سفارش" },
      { href: "/contact", label: "ارتباط با پشتیبانی" },
    ],
  },
  {
    title: "قوانین",
    links: [
      { href: "/legal/terms", label: "شرایط استفاده" },
      { href: "/legal/privacy", label: "حریم خصوصی" },
      { href: "/legal/refund", label: "قوانین بازگشت وجه" },
    ],
  },
];

export function SiteFooter(): JSX.Element {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          {columns.map((column) => (
            <div key={column.title} className="flex flex-col gap-3">
              <h3 className="text-sm font-semibold text-foreground">{column.title}</h3>
              <ul className="flex flex-col gap-2">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <a href={link.href} className="text-sm text-foreground-muted transition-colors hover:text-foreground">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center gap-4 border-t border-border pt-6 sm:flex-row sm:justify-between">
          <p className="text-xs text-foreground-muted">© {year.toLocaleString("fa-IR")} اسلایدبازار. تمامی حقوق محفوظ است.</p>
          <div className="flex items-center gap-4">
            <a href="https://instagram.com" className="text-xs text-foreground-muted transition-colors hover:text-foreground">
              اینستاگرام
            </a>
            <a href="https://t.me" className="text-xs text-foreground-muted transition-colors hover:text-foreground">
              تلگرام
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
