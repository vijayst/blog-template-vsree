import { blogPath } from "@/lib/blog-path";
import Image from "next/image";
import { FileText } from "lucide-react";
import Link from "next/link";
import { BlogPost } from "@/types";

function toDate(value?: number) {
  if (!value) return null;
  const ms = value < 1e12 ? value * 1000 : value;
  const date = new Date(ms);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatDate(value?: number) {
  const date = toDate(value);
  if (!date) return null;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function excerpt(description?: string) {
  if (!description) return "";
  return description
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)]\([^)]*\)/g, "$1")
    .replace(/[`*_>#~]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function PostList({ posts }: { posts: BlogPost[] }) {
  return (
    <ol className="grid gap-5">
      {posts.map((post) => {
        const date = toDate(post.createdTime);
        const summary = excerpt(post.description);
        return (
          <li key={post.slug}>
            <Link
              href={`/${post.slug}`}
              className="group flex items-start gap-4 rounded-3xl border border-stone-200 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition hover:border-brand/20 hover:shadow-sm sm:gap-6 sm:p-6"
            >
              <div
                aria-hidden="true"
                className="relative mt-1 flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-brand-tint text-brand sm:h-32 sm:w-44"
              >
                {post.coverImage ? (
                  <Image src={blogPath(post.coverImage)} alt="" fill unoptimized className="object-cover" />
                ) : (
                  <FileText className="size-7 sm:size-10" strokeWidth={1.25} />
                )}
              </div>
              <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                {date && (
                  <time
                    dateTime={date.toISOString()}
                    className="text-xs font-semibold uppercase tracking-widest text-brand"
                  >
                    {formatDate(post.createdTime)}
                  </time>
                )}
                <h2 className="mt-2 font-display text-xl font-bold tracking-tight text-ink transition-colors group-hover:text-brand sm:text-2xl">
                  {post.title}
                </h2>
                {summary && (
                  <p className="mt-3 line-clamp-2 max-w-2xl text-base leading-relaxed text-slate-600">
                    {summary}
                  </p>
                )}
              </div>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

export function PostIndex({
  title,
  posts,
}: {
  title: string;
  posts: BlogPost[];
}) {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <h1 className={title === "Recents" ? "sr-only" : "mb-6 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl"}>
        {title}
      </h1>
      {posts.length === 0 ? (
        <p className="rounded-3xl border border-stone-200 bg-white px-6 py-10 text-lg text-slate-500">
          No posts yet.
        </p>
      ) : (
        <PostList posts={posts} />
      )}
    </div>
  );
}
