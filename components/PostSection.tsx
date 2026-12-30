import { PostsGrid } from "@/components/PostsGrid";
import { BlogPost } from "@/types";

export function PostSection({
  title,
  posts,
  viewMoreHref,
}: {
  title: string;
  posts: BlogPost[];
  viewMoreHref: string;
}) {
  if (posts.length === 0) return null;

  return (
    <section className="pt-6">
      <h2 className="mb-4 font-display text-2xl font-extrabold tracking-tight text-ink">{title}</h2>
      <PostsGrid posts={posts} viewMoreHref={viewMoreHref} />
    </section>
  );
}
