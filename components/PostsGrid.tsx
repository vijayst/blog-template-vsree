import Link from "next/link";
import { PostCard } from "@/components/PostCard";
import { BlogPost } from "@/types";

const MAX_CARDS = 6;

export function PostsGrid({
  posts,
  viewMoreHref,
}: {
  posts: BlogPost[];
  viewMoreHref?: string;
}) {
  const hasMore = viewMoreHref && posts.length > MAX_CARDS;

  const visiblePosts = hasMore ? posts.slice(0, MAX_CARDS - 1) : posts;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-2">
      {visiblePosts.map((post) => (
        <PostCard key={post.slug} post={post} />
      ))}
      {hasMore && (
        <Link href={viewMoreHref} className="block h-full">
          <div className="flex h-full flex-col items-center justify-center rounded-3xl border border-stone-200 bg-brand-tint p-5 transition-colors hover:bg-[#e4d9ff]">
            <span className="font-display text-lg font-bold text-brand-dark">
              View More
            </span>
          </div>
        </Link>
      )}
    </div>
  );
}
