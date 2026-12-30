import Link from "next/link";
import { BlogPost } from "@/types";
import { md } from "@/components/md";
import { Button } from "@/components/Button";

export function PostCard({ post }: { post: BlogPost }) {
  return (
    <Link href={`/${post.slug}`} className="block h-full">
      <div className="flex h-full flex-col rounded-3xl border border-stone-200 bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-shadow hover:shadow-sm">
        <h2 className="mb-2 line-clamp-2 font-display text-lg font-bold text-ink">
          {post.title}
        </h2>
        <div className="flex-1 overflow-hidden text-sm text-slate-600">
          <div
            className="message m-0 p-0"
            style={{ maxWidth: "none", margin: 0 }}
            dangerouslySetInnerHTML={{
              __html: md.render(post.description ?? ""),
            }}
          />
        </div>
        <div className="mt-4 flex justify-end">
          <Button size="1">Read More &gt;</Button>
        </div>
      </div>
    </Link>
  );
}
