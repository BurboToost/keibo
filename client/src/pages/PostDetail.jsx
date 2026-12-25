import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Check,
  Eye,
  Heart,
  MessageCircle,
  Pencil,
  Share2,
  Trash2,
} from 'lucide-react';
import { addComment, deleteComment, deletePost, getPostBySlug, likePost } from '../api/posts';
import { useAuth } from '../context/AuthContext';
import { estimateReadTime, isBookmarked, toggleBookmark } from '../utils/bookmarks';

function PostDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [liking, setLiking] = useState(false);
  const [saved, setSaved] = useState(() => isBookmarked(slug));
  const [copied, setCopied] = useState(false);

  const [commentAuthor, setCommentAuthor] = useState('');
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [commentError, setCommentError] = useState('');

  useEffect(() => {
    let cancelled = false;
    getPostBySlug(slug)
      .then((data) => {
        if (!cancelled) {
          setPost(data);
          setSaved(isBookmarked(data.slug));
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Post not found.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  const canManagePost =
    Boolean(user) && Boolean(post) && (user.role === 'admin' || post.userId === user.id);

  async function handleLike() {
    if (!post || liking) return;
    setLiking(true);
    try {
      const updated = await likePost(post.slug);
      setPost((prev) => (prev ? { ...prev, likes: updated.likes } : prev));
    } catch (err) {
      setError(err.message || 'Could not register like.');
    } finally {
      setLiking(false);
    }
  }

  function handleBookmark() {
    if (!post) return;
    const next = toggleBookmark(post.slug);
    setSaved(next.includes(post.slug));
  }

  async function handleShare() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  async function handleDeletePost() {
    if (!post || !window.confirm('Delete this story permanently?')) return;
    try {
      await deletePost(post.slug);
      navigate('/blog');
    } catch (err) {
      setError(err.message || 'Could not delete post.');
    }
  }

  async function handleDeleteComment(commentId) {
    if (!post || !window.confirm('Remove this response?')) return;
    try {
      await deleteComment(post.slug, commentId);
      setPost((prev) =>
        prev
          ? {
              ...prev,
              comments: prev.comments.filter((c) => c.id !== commentId),
              commentCount: Math.max(0, (prev.commentCount || 1) - 1),
            }
          : prev,
      );
    } catch (err) {
      setCommentError(err.message || 'Could not remove response.');
    }
  }

  async function handleCommentSubmit(e) {
    e.preventDefault();
    if (!commentText.trim() || submittingComment) return;

    setSubmittingComment(true);
    setCommentError('');
    try {
      const created = await addComment(post.slug, {
        author: commentAuthor.trim() || undefined,
        content: commentText.trim(),
      });
      setPost((prev) =>
        prev
          ? {
              ...prev,
              comments: [created, ...(prev.comments || [])],
              commentCount: (prev.commentCount || 0) + 1,
            }
          : prev,
      );
      setCommentText('');
      setCommentAuthor('');
    } catch (err) {
      setCommentError(err.message || 'Failed to post comment.');
    } finally {
      setSubmittingComment(false);
    }
  }

  if (loading) {
    return (
      <main className="mx-auto w-full max-w-3xl px-6 py-12">
        <div className="animate-pulse space-y-4">
          <div className="h-4 w-24 rounded bg-[#E7E5E4]" />
          <div className="h-10 w-3/4 rounded bg-[#E7E5E4]" />
          <div className="h-4 w-1/2 rounded bg-[#E7E5E4]" />
          <div className="mt-8 space-y-3">
            <div className="h-4 w-full rounded bg-[#E7E5E4]" />
            <div className="h-4 w-full rounded bg-[#E7E5E4]" />
            <div className="h-4 w-5/6 rounded bg-[#E7E5E4]" />
          </div>
        </div>
      </main>
    );
  }

  if (error || !post) {
    return (
      <main className="mx-auto w-full max-w-3xl px-6 py-16">
        <p className="text-base text-[#1C1917]">{error || 'Story not found.'}</p>
        <Link
          to="/blog"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#0F766E] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to stories
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-12">
      <Link
        to="/blog"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#57534E] transition-colors hover:text-[#0F766E]"
      >
        <ArrowLeft className="h-4 w-4" />
        All stories
      </Link>

      <article className="mt-8 border-b border-[#E7E5E4] pb-10">
        <div className="mb-3 flex flex-wrap items-center gap-2.5 text-xs text-[#57534E]">
          <span className="rounded-full border border-[#E7E5E4] bg-white px-2.5 py-0.5 font-medium capitalize text-[#0F766E]">
            {post.category}
          </span>
          <span>{post.date}</span>
          <span>by {post.author}</span>
          <span>{estimateReadTime(post.body)}</span>
        </div>

        <h1 className="text-3xl font-normal leading-tight tracking-tight text-[#1C1917] sm:text-4xl">
          {post.title}
        </h1>

        <p className="mt-4 text-lg leading-relaxed text-[#57534E]">{post.excerpt}</p>

        <div className="mt-8 space-y-5 text-base leading-relaxed text-[#1C1917]">
          {post.body.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#E7E5E4] pt-6">
          <div className="flex items-center gap-5 text-sm text-[#57534E]">
            <span className="inline-flex items-center gap-1.5">
              <Eye className="h-4 w-4" />
              {post.views} views
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MessageCircle className="h-4 w-4" />
              {post.comments?.length ?? post.commentCount ?? 0} comments
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {canManagePost && (
              <>
                <Link
                  to={`/edit/${post.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#D6D3D1] bg-white px-3.5 py-2 text-xs font-medium text-[#1C1917] transition-colors hover:border-[#0F766E] hover:text-[#0F766E]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={handleDeletePost}
                  className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700 transition-colors hover:bg-red-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </>
            )}

            <button
              type="button"
              onClick={handleBookmark}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors ${
                saved
                  ? 'border-[#0F766E] bg-[#0F766E]/10 text-[#0F766E]'
                  : 'border-[#D6D3D1] bg-white text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              <Bookmark className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} />
              {saved ? 'Saved' : 'Save'}
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D6D3D1] bg-white px-3.5 py-2 text-xs font-medium text-[#57534E] transition-colors hover:text-[#1C1917]"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#0F766E]" /> : <Share2 className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Share'}
            </button>

            <button
              type="button"
              onClick={handleLike}
              disabled={liking}
              className="inline-flex items-center gap-2 rounded-full border border-[#D6D3D1] bg-white px-4 py-2 text-sm font-medium text-[#1C1917] transition-colors hover:border-[#0F766E] hover:text-[#0F766E] disabled:opacity-60"
            >
              <Heart className="h-4 w-4 text-[#0F766E]" />
              <span>Appreciate</span>
              <span className="text-[#57534E]">({post.likes ?? 0})</span>
            </button>
          </div>
        </div>
      </article>

      <section className="pt-10">
        <h2 className="text-2xl font-normal text-[#1C1917]">Responses</h2>

        <form onSubmit={handleCommentSubmit} className="mt-5 space-y-3 rounded-xl border border-[#E7E5E4] bg-white p-5">
          <div>
            <input
              type="text"
              value={commentAuthor}
              onChange={(e) => setCommentAuthor(e.target.value)}
              placeholder={user ? `Name (optional — defaults to Anonymous)` : 'Name (optional — defaults to Anonymous)'}
              maxLength={50}
              className="w-full rounded-lg border border-[#E7E5E4] bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#0F766E] focus:outline-none"
            />
          </div>
          <div>
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Share a thoughtful response..."
              rows={3}
              required
              maxLength={1000}
              className="w-full rounded-lg border border-[#E7E5E4] bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#0F766E] focus:outline-none"
            />
          </div>

          {commentError && <p className="text-xs text-red-600">{commentError}</p>}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submittingComment}
              className="rounded-full bg-[#0F766E] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#115E59] disabled:opacity-60"
            >
              {submittingComment ? 'Posting...' : 'Post response'}
            </button>
          </div>
        </form>

        <div className="mt-6 space-y-4">
          {(!post.comments || post.comments.length === 0) && (
            <p className="text-sm text-[#57534E]">No responses yet. Start the conversation.</p>
          )}

          {post.comments?.map((comment) => (
            <div key={comment.id} className="border-b border-[#E7E5E4] pb-4 last:border-b-0">
              <div className="mb-1 flex items-center justify-between text-xs text-[#57534E]">
                <span className="font-medium text-[#1C1917]">{comment.author}</span>
                <div className="flex items-center gap-3">
                  <span>{new Date(comment.createdAt).toLocaleDateString()}</span>
                  {user?.role === 'admin' && (
                    <button
                      type="button"
                      onClick={() => handleDeleteComment(comment.id)}
                      className="text-red-600 hover:underline"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
              <p className="text-sm leading-relaxed text-[#1C1917]">{comment.content}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

export default PostDetail;
