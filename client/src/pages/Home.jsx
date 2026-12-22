import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getPosts } from '../api/posts';
import PostCard from '../components/PostCard';

function Home() {
  const [recentPosts, setRecentPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    getPosts()
      .then((data) => {
        if (!cancelled) {
          setRecentPosts(data.slice(0, 3));
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || 'Unable to load posts from the server.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="mx-auto w-full max-w-4xl px-6 py-12">
      <section className="border-b border-[#E7E5E4] pb-12">
        <h1 className="max-w-2xl text-4xl font-normal leading-tight tracking-tight text-[#1C1917] sm:text-5xl">
          A quiet place to share your thoughts, anonymously.
        </h1>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-[#57534E]">
          Read honest essays on life, technology, and learning—or publish your own story without creating an account.
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <Link
            to="/blog"
            className="rounded-full bg-[#1C1917] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#292524]"
          >
            Browse all stories
          </Link>
          <Link
            to="/write"
            className="rounded-full border border-[#D6D3D1] bg-white px-5 py-2.5 text-sm font-medium text-[#1C1917] transition-colors hover:border-[#0F766E] hover:text-[#0F766E]"
          >
            Write anonymously
          </Link>
        </div>
      </section>

      <section className="pt-10">
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="text-2xl font-normal text-[#1C1917]">Latest writing</h2>
          <Link to="/blog" className="text-sm font-medium text-[#0F766E] hover:underline">
            View archive
          </Link>
        </div>

        {loading && (
          <div className="space-y-6 py-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="animate-pulse border-b border-[#E7E5E4] pb-6">
                <div className="mb-3 h-3 w-28 rounded bg-[#E7E5E4]" />
                <div className="mb-2 h-6 w-2/3 rounded bg-[#E7E5E4]" />
                <div className="h-4 w-full max-w-lg rounded bg-[#E7E5E4]" />
              </div>
            ))}
          </div>
        )}

        {error && !loading && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            Could not connect to the backend API ({error}). Start the Express server and PostgreSQL database to load live posts.
          </div>
        )}

        {!loading && !error && recentPosts.length === 0 && (
          <p className="py-6 text-sm text-[#57534E]">
            No posts published yet.{' '}
            <Link to="/write" className="font-medium text-[#0F766E] hover:underline">
              Be the first to write one.
            </Link>
          </p>
        )}

        {!loading && !error && recentPosts.map((post) => <PostCard key={post.id} post={post} />)}
      </section>
    </main>
  );
}

export default Home;
