"use client";

import { blogPath } from "@/lib/blog-path";
import { useState, useEffect } from "react";
import Image from "next/image";
import { md } from "./md";

export function PostContent({
  content,
  author,
  coverImage,
  title,
  description,
  createdAt
}: {
  author?: string;
  coverImage?: string;
  title: string;
  content: string;
  description?: string;
  createdAt?: number | string | { _seconds: number; _nanoseconds: number };
}) {
  const [formattedDate, setFormattedDate] = useState<string | null>(null);
  const [isValidDate, setIsValidDate] = useState(false);

  useEffect(() => {
    let date: Date | null = null;
    if (createdAt) {
      if (typeof createdAt === 'object' && '_seconds' in createdAt) {
        const timestamp = createdAt as { _seconds: number; _nanoseconds: number };
        date = new Date(timestamp._seconds * 1000 + timestamp._nanoseconds / 1000000);
      } else if (typeof createdAt === 'string') {
        date = new Date(parseInt(createdAt));
      } else if (typeof createdAt === 'number') {
        date = new Date(createdAt);
      }
    }
    
    if (date && !isNaN(date.getTime())) {
      setIsValidDate(true);
      setFormattedDate(
        date.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })
      );
    } else {
      setIsValidDate(false);
      setFormattedDate(null);
    }
  }, [createdAt]);

  return (
    <article className="px-4 pt-8 sm:px-6">
      <div className="rounded-3xl border border-brand/10 bg-white px-5 py-8 shadow-sm sm:px-10 sm:py-10">
        {isValidDate && formattedDate && (
          <p className="text-xs font-semibold uppercase tracking-widest text-brand">
            {formattedDate}
          </p>
        )}
        <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl lg:text-5xl">
          {title}
        </h1>
        {author && <p className="mt-4 text-sm font-medium text-slate-600">By {author}</p>}
        {description && (
          <p className="mt-4 text-lg leading-8 text-slate-600">
            {description}
          </p>
        )}
        {coverImage && /^(?:\/(?!\/)|https?:\/\/)/.test(coverImage) && (
          <Image src={blogPath(coverImage)} alt="" width={1200} height={630} unoptimized
            className="mt-6 h-auto w-full rounded-2xl" />
        )}
        <div
          className="message mt-2"
          style={{ margin: "1.5rem 0 0", maxWidth: "none" }}
          dangerouslySetInnerHTML={{ __html: md.render(content ?? "No content") }}
        />
      </div>
    </article>
  );
}
