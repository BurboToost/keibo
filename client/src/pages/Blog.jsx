import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { getPosts } from '../api/posts';
import PostCard from '../components/PostCard';

const CATEGORIES = ['all', 'personal', 'tech', 'life', 'education', 'motivation'];

function Blog() {
  const [posts, setPosts] = useState([]);
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(() => {
      setLoading(true);
      setError('');
      getPosts({ category, search })
        .then((data) => {
          if (!cancelled) setPosts(data);
        })
        .catch((err) => {
          if (!cancelled) setError(err.message || 'Failed to fetch posts.');
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 180);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [category, search]);

  return (
    <main className="mx-auto w-full max-w-4xl px-6 py-12">
      <div className="border-b border-[#E7E5E4] pb-8">
        <h1 className="text-4xl font-normal tracking-tight text-[#1C1917]">Stories</h1>
        <p className="mt-2 text-sm text-[#57534E]">
          Explore thoughts shared by the community, filtered by topic or keyword.
        </p>

        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition-colors ${
                    active
                      ? 'bg-[#0F766E] text-white'
                      : 'border border-[#E7E5E4] bg-white text-[#57534E] hover:border-[#1C1917] hover:text-[#1C1917]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#57534E]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search titles or authors..."
              aria-label="Search posts"
              className="w-full rounded-full border border-[#E7E5E4] bg-white py-2 pl-9 pr-4 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#0F766E] focus:outline-none"
            />
          </div>
        </div>
      </div>

      <section className="pt-4">
        {loading && (
          <div className="space-y-6 py-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="animate-pulse border-b border-[#E7E5E4] pb-6">
                <div className="mb-3 h-3 w-24 rounded bg-[#E7E5E4]" />
                <div className="mb-2 h-6 w-2/3 rounded bg-[#E7E5E4]" />
                <div className="h-4 w-full max-w-lg rounded bg-[#E7E5E4]" />
              </div>
            ))}
          </div>
        )}

        {error && !loading && (
          <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            Could not load posts ({error}). Make sure the backend server and PostgreSQL database are running.
          </div>
        )}

        {!loading && !error && posts.length === 0 && (
          <div className="py-12 text-center">
            <p className="text-sm text-[#57534E]">No stories match your current filter.</p>
            <div className="mt-4 flex justify-center gap-4 text-sm">
              <button
                type="button"
                onClick={() => {
                  setCategory('all');
                  setSearch('');
                }}
                className="font-medium text-[#0F766E] hover:underline"
              >
                Reset filters
              </button>
              <Link to="/write" className="font-medium text-[#1C1917] hover:underline">
                Write a new story
              </Link>
            </div>
          </div>
        )}

        {!loading && !error && posts.map((post) => <PostCard key={post.id} post={post} />)}
      </section>
    </main>
  );
}

export default Blog;
