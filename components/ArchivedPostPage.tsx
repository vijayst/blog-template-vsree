"use client";

import { blogPath } from "@/lib/blog-path";
import { useEffect, useState } from "react";
import { PostPage } from "@/components/PostPage";

export function ArchivedPostPage({
  id,
  blogDescription,
}: {
  id: string;
  blogDescription?: string;
}) {
  const [post, setPost] = useState<{
    blogName: string;
    content: string;
    description?: string;
    title: string;
    createdAt?: number | string | { _seconds: number; _nanoseconds: number };
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(blogPath(`/api/posts/${id}`))
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch post");
        return res.json();
      })
      .then((data) => setPost(data))
      .catch((err) => setError(err.message));
  }, [id]);

  if (error) {
    return <div className="mx-auto w-full max-w-3xl p-8 text-center text-slate-600">Failed to load post.</div>;
  }

  if (!post) {
    return <div className="mx-auto w-full max-w-3xl p-8 text-center text-slate-600">Loading...</div>;
  }

  return (
    <PostPage
      {...post}
      blogDescription={blogDescription}
      backHref="/archived"
    />
  );
}
