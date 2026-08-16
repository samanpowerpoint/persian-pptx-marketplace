const links = [
  { href: "/search", label: "فروشگاه" },
  { href: "/search?category=academic", label: "دانشگاهی" },
  { href: "/search?category=business", label: "کسب‌وکار" },
  { href: "/blog", label: "وبلاگ" },
];

export function MainNav(): JSX.Element {
  return (
    <nav aria-label="ناوبری اصلی" className="hidden items-center gap-6 lg:flex">
      {links.map((link) => (
        <a
          key={link.href}
          href={link.href}
          className="text-sm font-medium text-foreground-muted transition-colors hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-600 rounded-sm"
        >
          {link.label}
        </a>
      ))}
    </nav>
  );
}
