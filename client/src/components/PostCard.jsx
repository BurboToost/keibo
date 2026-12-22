import { Link } from 'react-router-dom';
import { Eye, Heart, MessageCircle } from 'lucide-react';

function PostCard({ post }) {
  return (
    <article className="group border-b border-[#E7E5E4] py-7 first:pt-2 last:border-b-0">
      <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
        <span className="rounded-full border border-[#E7E5E4] bg-white px-2.5 py-0.5 font-medium capitalize text-[#0F766E]">
          {post.category}
        </span>
        <span>{post.date}</span>
        <span>by {post.author}</span>
      </div>

      <h2 className="mb-2 text-2xl font-normal tracking-tight text-[#1C1917] transition-colors group-hover:text-[#0F766E]">
        <Link to={`/blog/${post.slug}`}>{post.title}</Link>
      </h2>

      <p className="mb-4 max-w-2xl text-sm leading-relaxed text-[#57534E]">
        {post.excerpt}
      </p>

      <div className="flex items-center justify-between text-xs text-[#57534E]">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1">
            <Eye className="h-3.5 w-3.5" />
            {post.views}
          </span>
          <span className="inline-flex items-center gap-1">
            <Heart className="h-3.5 w-3.5" />
            {post.likes ?? 0}
          </span>
          <span className="inline-flex items-center gap-1">
            <MessageCircle className="h-3.5 w-3.5" />
            {post.commentCount ?? 0}
          </span>
        </div>

        <Link
          to={`/blog/${post.slug}`}
          className="font-medium text-[#0F766E] hover:underline"
        >
          Read story
        </Link>
      </div>
    </article>
  );
}

export default PostCard;
