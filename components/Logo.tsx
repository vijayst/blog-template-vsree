const SITE_URL = "https://www.vsree.com";

export function Logo({ href = SITE_URL }: { href?: string }) {
  return (
    <a
      href={href}
      className="flex items-center gap-2.5"
      aria-label="VSree home"
    >
      <LogoMark className="h-9 w-9 shadow-sm" />
      <span className="font-display text-xl font-bold tracking-tight text-ink">
        VS<span className="text-brand">ree</span>
      </span>
    </a>
  );
}

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={`text-brand ${className ?? ""}`}
      aria-hidden
    >
      <rect width="64" height="64" rx="14" fill="currentColor" />
      <path fill="#fff" d="M15 16h12l5 18 5-18h12L36.2 49h-8.4z" />
    </svg>
  );
}
