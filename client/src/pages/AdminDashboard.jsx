import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Heart, MessageCircle, ShieldCheck, Trash2, Users } from 'lucide-react';
import { deleteComment, deletePost, getAdminOverview, getPosts } from '../api/posts';
import { useAuth } from '../context/AuthContext';

function AdminDashboard() {
  const { user, loading: authLoading } = useAuth();
  const [overview, setOverview] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (authLoading || user?.role !== 'admin') return;
    let cancelled = false;

    Promise.all([getAdminOverview(), getPosts()])
      .then(([overviewData, postsData]) => {
        if (cancelled) return;
        setOverview(overviewData);
        setPosts(postsData);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Failed to load admin overview.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authLoading, user]);

  async function handleDeletePost(slug) {
    if (!window.confirm('Delete this story permanently?')) return;
    try {
      await deletePost(slug);
      setPosts((prev) => prev.filter((p) => p.slug !== slug));
      setOverview((prev) =>
        prev
          ? {
              ...prev,
              stats: { ...prev.stats, totalPosts: Math.max(0, prev.stats.totalPosts - 1) },
            }
          : prev,
      );
    } catch (err) {
      setError(err.message || 'Failed to delete post.');
    }
  }

  async function handleDeleteComment(postSlug, commentId) {
    if (!window.confirm('Remove this response?')) return;
    try {
      await deleteComment(postSlug, commentId);
      setOverview((prev) =>
        prev
          ? {
              ...prev,
              stats: { ...prev.stats, totalComments: Math.max(0, prev.stats.totalComments - 1) },
              recentComments: prev.recentComments.filter((c) => c.id !== commentId),
            }
          : prev,
      );
    } catch (err) {
      setError(err.message || 'Failed to delete comment.');
    }
  }

  if (authLoading) {
    return (
      <main className="mx-auto w-full max-w-4xl px-6 py-12">
        <p className="text-sm text-[#57534E]">Checking admin session...</p>
      </main>
    );
  }

  if (user?.role !== 'admin') {
    return (
      <main className="mx-auto w-full max-w-3xl px-6 py-16">
        <div className="rounded-2xl border border-[#E7E5E4] bg-white p-8">
          <div className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-[#0F766E]">
            <ShieldCheck className="h-4 w-4" />
            Admin access required
          </div>
          <h1 className="text-3xl font-normal text-[#1C1917]">Administrator Dashboard</h1>
          <p className="mt-2 text-sm text-[#57534E]">
            Sign in with an administrator account to view site metrics and moderate stories.
          </p>
          <Link
            to="/admin/login"
            className="mt-6 inline-block rounded-full bg-[#1C1917] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#292524]"
          >
            Go to Admin Login
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-4xl px-6 py-12">
      <div className="border-b border-[#E7E5E4] pb-6">
        <div className="inline-flex items-center gap-2 text-xs font-medium text-[#0F766E]">
          <ShieldCheck className="h-4 w-4" />
          Administrator Console
        </div>
        <h1 className="mt-1 text-4xl font-normal tracking-tight text-[#1C1917]">Dashboard</h1>
        <p className="mt-1 text-sm text-[#57534E]">
          Overview of community activity, published stories, and recent responses.
        </p>
      </div>

      {error && (
        <div className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="mt-8 grid gap-4 sm:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-24 animate-pulse rounded-xl bg-[#E7E5E4]" />
          ))}
        </div>
      ) : (
        <>
          <section className="mt-8 grid gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-[#E7E5E4] bg-white p-5">
              <p className="text-xs text-[#57534E]">Total stories</p>
              <p className="mt-2 font-serif-editorial text-3xl text-[#1C1917]">
                {overview?.stats.totalPosts ?? 0}
              </p>
            </div>
            <div className="rounded-xl border border-[#E7E5E4] bg-white p-5">
              <p className="inline-flex items-center gap-1.5 text-xs text-[#57534E]">
                <Eye className="h-3.5 w-3.5" /> Total views
              </p>
              <p className="mt-2 font-serif-editorial text-3xl text-[#1C1917]">
                {overview?.stats.totalViews ?? 0}
              </p>
            </div>
            <div className="rounded-xl border border-[#E7E5E4] bg-white p-5">
              <p className="inline-flex items-center gap-1.5 text-xs text-[#57534E]">
                <Heart className="h-3.5 w-3.5" /> Total likes
              </p>
              <p className="mt-2 font-serif-editorial text-3xl text-[#1C1917]">
                {overview?.stats.totalLikes ?? 0}
              </p>
            </div>
            <div className="rounded-xl border border-[#E7E5E4] bg-white p-5">
              <p className="inline-flex items-center gap-1.5 text-xs text-[#57534E]">
                <Users className="h-3.5 w-3.5" /> Registered users
              </p>
              <p className="mt-2 font-serif-editorial text-3xl text-[#1C1917]">
                {overview?.stats.totalUsers ?? 0}
              </p>
            </div>
          </section>

          <section className="mt-10">
            <h2 className="text-2xl font-normal text-[#1C1917]">Manage stories</h2>
            <div className="mt-4 overflow-x-auto rounded-xl border border-[#E7E5E4] bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E7E5E4] bg-[#FAF8F5] text-xs text-[#57534E]">
                  <tr>
                    <th className="px-4 py-3 font-medium">Title</th>
                    <th className="px-4 py-3 font-medium">Category</th>
                    <th className="px-4 py-3 font-medium">Author</th>
                    <th className="px-4 py-3 font-medium">Stats</th>
                    <th className="px-4 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E5E4]">
                  {posts.map((post) => (
                    <tr key={post.id} className="hover:bg-[#FAF8F5]/60">
                      <td className="px-4 py-3 font-medium text-[#1C1917]">
                        <Link to={`/blog/${post.slug}`} className="hover:text-[#0F766E] hover:underline">
                          {post.title}
                        </Link>
                      </td>
                      <td className="px-4 py-3 capitalize text-[#57534E]">{post.category}</td>
                      <td className="px-4 py-3 text-[#57534E]">{post.author}</td>
                      <td className="px-4 py-3 text-xs text-[#57534E]">
                        {post.views}v · {post.likes}l · {post.commentCount}c
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeletePost(post.slug)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:underline"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="mt-10">
            <h2 className="inline-flex items-center gap-2 text-2xl font-normal text-[#1C1917]">
              <MessageCircle className="h-5 w-5 text-[#0F766E]" />
              Recent responses ({overview?.stats.totalComments ?? 0})
            </h2>
            <div className="mt-4 space-y-3">
              {(!overview?.recentComments || overview.recentComments.length === 0) && (
                <p className="text-sm text-[#57534E]">No responses yet.</p>
              )}
              {overview?.recentComments.map((c) => (
                <div
                  key={c.id}
                  className="flex items-start justify-between gap-4 rounded-xl border border-[#E7E5E4] bg-white p-4"
                >
                  <div>
                    <div className="text-xs text-[#57534E]">
                      <span className="font-medium text-[#1C1917]">{c.author}</span> on{' '}
                      <Link to={`/blog/${c.postSlug}`} className="text-[#0F766E] hover:underline">
                        {c.postTitle}
                      </Link>
                    </div>
                    <p className="mt-1 text-sm text-[#1C1917]">{c.content}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteComment(c.postSlug, c.id)}
                    className="shrink-0 text-xs font-medium text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </main>
  );
}

export default AdminDashboard;
