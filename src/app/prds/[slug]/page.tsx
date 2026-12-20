import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { PRDS, getPrd, isPrdSlug } from '@/lib/prds';
import { extractToc, readPrdMarkdown } from '@/lib/prd-markdown';
import { PrdMarkdown } from '@/components/prd-markdown';

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return PRDS.map((prd) => ({ slug: prd.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const prd = getPrd(slug);
  if (!prd) return { title: 'PRD not found' };
  return {
    title: `${prd.title} · Ragi's Garage`,
    description: `Product requirements for ${prd.badge}`,
  };
}

export default async function PrdPage({ params }: PageProps) {
  const { slug } = await params;
  if (!isPrdSlug(slug)) notFound();

  const prd = getPrd(slug)!;
  const markdown = readPrdMarkdown(slug);
  const toc = extractToc(markdown);

  return (
    <div className="min-h-full bg-white text-gray-900">
      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-gray-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden />
              Back to Ragi&apos;s Garage
            </Link>

            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold tracking-wide text-gray-700">
                {prd.badge}
              </span>
              {prd.liveDemo && prd.demoLinks && prd.demoLinks.length > 0
                ? prd.demoLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
                    >
                      {link.label}
                      <ArrowRight className="h-4 w-4" aria-hidden />
                    </Link>
                  ))
                : null}
              {prd.liveDemo && (!prd.demoLinks || prd.demoLinks.length === 0) ? (
                <Link
                  href={prd.demoHref ?? '/dashboard'}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
                >
                  Open Live Demo
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              ) : null}
            </div>
          </div>

          <nav
            className="flex gap-1 overflow-x-auto pb-0.5 text-xs sm:text-sm"
            aria-label="PRD switcher"
          >
            {PRDS.map((item) => {
              const active = item.slug === prd.slug;
              return (
                <Link
                  key={item.slug}
                  href={`/prds/${item.slug}`}
                  className={
                    active
                      ? 'shrink-0 rounded-md bg-gray-900 px-2.5 py-1.5 font-medium text-white'
                      : 'shrink-0 rounded-md px-2.5 py-1.5 text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }
                >
                  {item.vertical}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-8 sm:px-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:px-8 lg:py-10">
        {/* Sticky TOC — desktop */}
        <aside className="hidden lg:block">
          <div className="sticky top-28">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
              On this page
            </p>
            {toc.length > 0 ? (
              <nav aria-label="Table of contents" className="space-y-1.5 border-l border-gray-200">
                {toc.map((heading) => (
                  <a
                    key={heading.id}
                    href={`#${heading.id}`}
                    className={
                      heading.level === 2
                        ? 'block border-l-2 border-transparent py-0.5 pl-3 text-sm text-gray-600 hover:border-indigo-400 hover:text-gray-900'
                        : 'block border-l-2 border-transparent py-0.5 pl-6 text-xs text-gray-500 hover:border-indigo-300 hover:text-gray-800'
                    }
                  >
                    {heading.text}
                  </a>
                ))}
              </nav>
            ) : (
              <p className="pl-3 text-sm text-gray-400">No sections yet</p>
            )}
          </div>
        </aside>

        <article className="min-w-0 pb-16">
          <PrdMarkdown content={markdown} />
        </article>
      </div>
    </div>
  );
}
