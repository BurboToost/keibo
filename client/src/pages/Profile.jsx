import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Heart, Pencil, PenLine, Trash2, User } from 'lucide-react';
import { deletePost, getMyPosts } from '../api/posts';
import { useAuth } from '../context/AuthContext';

function Profile() {
  const { user, loading: authLoading } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (authLoading || !user) return;
    let cancelled = false;
    getMyPosts()
      .then((data) => {
        if (!cancelled) setPosts(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Could not load your stories.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authLoading, user]);

  async function handleDelete(slug) {
    if (!window.confirm('Delete this story permanently?')) return;
    try {
      await deletePost(slug);
      setPosts((prev) => prev.filter((p) => p.slug !== slug));
    } catch (err) {
      setError(err.message || 'Failed to delete story.');
    }
  }

  if (authLoading) {
    return (
      <main className="mx-auto w-full max-w-4xl px-6 py-12">
        <p className="text-sm text-[#57534E]">Loading profile...</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto w-full max-w-3xl px-6 py-16">
        <div className="rounded-2xl border border-[#E7E5E4] bg-white p-8">
          <h1 className="text-3xl font-normal text-[#1C1917]">Your stories</h1>
          <p className="mt-2 text-sm text-[#57534E]">
            Sign in to view, edit, and manage stories published under your account.
          </p>
          <Link
            to="/login"
            className="mt-6 inline-block rounded-full bg-[#0F766E] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#115E59]"
          >
            Sign in
          </Link>
        </div>
      </main>
    );
  }

  const totalViews = posts.reduce((acc, p) => acc + (p.views || 0), 0);
  const totalLikes = posts.reduce((acc, p) => acc + (p.likes || 0), 0);

  return (
    <main className="mx-auto w-full max-w-4xl px-6 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E7E5E4] pb-6">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#0F766E]">
            <User className="h-4 w-4" />
            {user.email}
          </div>
          <h1 className="mt-1 text-4xl font-normal tracking-tight text-[#1C1917]">
            {user.username}
          </h1>
          <p className="mt-1 text-sm text-[#57534E]">
            {posts.length} stories · {totalViews} total views · {totalLikes} appreciations
          </p>
        </div>

        <Link
          to="/write"
          className="inline-flex items-center gap-1.5 rounded-full bg-[#0F766E] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#115E59]"
        >
          <PenLine className="h-4 w-4" />
          Write a story
        </Link>
      </div>

      {error && (
        <div className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <section className="mt-8 space-y-4">
        {loading && <p className="text-sm text-[#57534E]">Loading your stories...</p>}

        {!loading && posts.length === 0 && (
          <div className="rounded-xl border border-[#E7E5E4] bg-white p-8 text-center">
            <p className="text-sm text-[#57534E]">You have not published any stories while signed in yet.</p>
            <Link
              to="/write"
              className="mt-4 inline-block text-sm font-medium text-[#0F766E] hover:underline"
            >
              Publish your first story
            </Link>
          </div>
        )}

        {!loading &&
          posts.map((post) => (
            <div
              key={post.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-[#E7E5E4] bg-white p-5 sm:flex-row sm:items-center"
            >
              <div>
                <div className="mb-1 flex items-center gap-2 text-xs text-[#57534E]">
                  <span className="capitalize text-[#0F766E]">{post.category}</span>
                  <span>·</span>
                  <span>{post.date}</span>
                </div>
                <Link
                  to={`/blog/${post.slug}`}
                  className="font-serif-editorial text-xl text-[#1C1917] hover:text-[#0F766E]"
                >
                  {post.title}
                </Link>
                <div className="mt-2 flex items-center gap-4 text-xs text-[#57534E]">
                  <span className="inline-flex items-center gap-1">
                    <Eye className="h-3.5 w-3.5" /> {post.views}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Heart className="h-3.5 w-3.5" /> {post.likes}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Link
                  to={`/edit/${post.slug}`}
                  className="inline-flex items-center gap-1 rounded-full border border-[#E7E5E4] px-3.5 py-1.5 text-xs font-medium text-[#1C1917] hover:border-[#0F766E] hover:text-[#0F766E]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(post.slug)}
                  className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-3.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
      </section>
    </main>
  );
}

export default Profile;
