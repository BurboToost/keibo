import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Eye, Heart, MessageCircle } from 'lucide-react';
import { estimateReadTime, isBookmarked, toggleBookmark } from '../utils/bookmarks';

function PostCard({ post, onBookmarkChange }) {
  const [saved, setSaved] = useState(() => isBookmarked(post.slug));

  function handleBookmark() {
    const next = toggleBookmark(post.slug);
    setSaved(next.includes(post.slug));
    if (onBookmarkChange) onBookmarkChange(next);
  }

  return (
    <article className="group border-b border-[#E7E5E4] py-7 first:pt-2 last:border-b-0">
      <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
        <span className="rounded-full border border-[#E7E5E4] bg-white px-2.5 py-0.5 font-medium capitalize text-[#0F766E]">
          {post.category}
        </span>
        <span>{post.date}</span>
        <span>by {post.author}</span>
        <span>{estimateReadTime(post.body)}</span>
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

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={handleBookmark}
            title={saved ? 'Remove bookmark' : 'Save for later'}
            className={`inline-flex items-center gap-1 transition-colors ${
              saved ? 'font-medium text-[#0F766E]' : 'text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} />
            {saved ? 'Saved' : 'Save'}
          </button>
          <Link
            to={`/blog/${post.slug}`}
            className="font-medium text-[#0F766E] hover:underline"
          >
            Read story
          </Link>
        </div>
      </div>
    </article>
  );
}

export default PostCard;
