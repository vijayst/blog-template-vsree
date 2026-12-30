import { PropsWithChildren } from "react";
import { SectionNav } from "@/components/SectionNav";
import { BlogLink } from "@/components/BlogLink";
import { Logo } from "@/components/Logo";

interface LayoutProps {
  blogName: string;
  description?: string;
  backHref?: string;
}

const SITE_URL = "https://www.vsree.com";

export function Layout({
  children,
  blogName,
  description,
  backHref,
}: PropsWithChildren<LayoutProps>) {
  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-paper/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Logo />
          <nav className="flex items-center gap-1 text-sm font-medium sm:gap-4">
            <a
              href={SITE_URL}
              className="hidden text-slate-600 hover:text-ink sm:inline"
            >
              Home
            </a>
            <BlogLink
              href="/"
              className="px-2 py-2 text-slate-600 hover:text-ink sm:px-0"
            >
              Blog
            </BlogLink>
            <a
              href={`${SITE_URL}/#get-the-app`}
              className="rounded-full bg-brand px-3 py-2 text-white shadow-sm transition hover:bg-brand-dark sm:px-4"
            >
              Get the app
            </a>
          </nav>
        </div>
      </header>
      {backHref ? (
        <div className="border-b border-stone-200/70 bg-white/70">
          <div className="mx-auto flex w-full max-w-3xl items-center px-4 py-4 sm:px-6">
            <BlogLink
              href={backHref}
              className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-ink shadow-sm ring-1 ring-stone-200 transition-colors hover:bg-brand-tint"
            >
              <span aria-hidden="true">←</span>
              Back
            </BlogLink>
          </div>
        </div>
      ) : (
        <div className="border-b border-stone-200/70 bg-linear-to-br from-white via-paper to-[#eae6ff]">
          <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
            <p className="inline-flex items-center gap-2 rounded-full bg-brand-tint px-4 py-2 text-sm font-semibold text-brand-dark">
              <span className="size-2 rounded-full bg-brand" />
              Digital SAT Practice · Blog
            </p>
            <BlogLink href="/" className="mt-5 block min-w-0">
              <span className="block font-display text-3xl font-extrabold tracking-tight text-ink sm:text-5xl">
                {blogName}
              </span>
            </BlogLink>
            {description ? (
              <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate-600">
                {description}
              </p>
            ) : null}
            <div className="mt-6 flex min-h-12 items-center">
              <SectionNav />
            </div>
          </div>
        </div>
      )}
      <main className="flex-1">{children}</main>
      <footer className="mt-8 border-t border-stone-200">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 text-sm text-slate-500 sm:px-6 md:flex-row md:items-center md:justify-between">
          <Logo />
          <div className="flex flex-col gap-2 md:items-end">
            <p className="flex flex-wrap gap-x-4 gap-y-1">
              <a
                href="https://testflight.apple.com/join/ZyHuP39r"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-ink"
              >
                App Store external testing
              </a>
              <a
                href="https://play.google.com/store/apps/details?id=com.dheelogic.satprep"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-ink"
              >
                Google Play open testing
              </a>
            </p>
            <p className="flex gap-4">
              <a className="hover:text-brand" href={`${SITE_URL}/sat/privacy`}>
                Privacy Policy
              </a>
              <a className="hover:text-brand" href={`${SITE_URL}/sat/terms`}>
                Terms of Use
              </a>
            </p>
            <p>© 2026 VSree. All rights reserved.</p>
          </div>
        </div>
        <p className="mx-auto max-w-6xl px-4 pb-10 text-xs text-slate-400 sm:px-6">
          SAT® is a trademark registered by the College Board, which is not affiliated with, and does not endorse, this product.
        </p>
      </footer>
    </div>
  );
}
