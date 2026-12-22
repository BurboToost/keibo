import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPost } from '../api/posts';

const CATEGORIES = ['personal', 'tech', 'life', 'education', 'motivation'];

function Write() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('personal');
  const [author, setAuthor] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setError('');
    try {
      const created = await createPost({
        title,
        category,
        author: author.trim() || undefined,
        excerpt: excerpt.trim() || undefined,
        body,
      });
      navigate(`/blog/${created.slug}`);
    } catch (err) {
      setError(err.message || 'Could not publish your post.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-12">
      <div className="border-b border-[#E7E5E4] pb-6">
        <h1 className="text-4xl font-normal tracking-tight text-[#1C1917]">Write a story</h1>
        <p className="mt-2 text-sm text-[#57534E]">
          Leave the author name blank to publish anonymously. Separate paragraphs with blank lines.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        <div>
          <label htmlFor="title" className="mb-1.5 block text-sm font-medium text-[#1C1917]">
            Title
          </label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Give your story a clear title"
            required
            minLength={3}
            maxLength={140}
            className="w-full rounded-lg border border-[#E7E5E4] bg-white px-4 py-2.5 text-base text-[#1C1917] placeholder:text-[#78716C] focus:border-[#0F766E] focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="category" className="mb-1.5 block text-sm font-medium text-[#1C1917]">
              Category
            </label>
            <select
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border border-[#E7E5E4] bg-white px-4 py-2.5 text-sm capitalize text-[#1C1917] focus:border-[#0F766E] focus:outline-none"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat} className="capitalize">
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="author" className="mb-1.5 block text-sm font-medium text-[#1C1917]">
              Author (optional)
            </label>
            <input
              id="author"
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Anonymous"
              maxLength={50}
              className="w-full rounded-lg border border-[#E7E5E4] bg-white px-4 py-2.5 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#0F766E] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="excerpt" className="mb-1.5 block text-sm font-medium text-[#1C1917]">
            Short summary (optional)
          </label>
          <input
            id="excerpt"
            type="text"
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            placeholder="One or two sentences summarizing your thought"
            maxLength={280}
            className="w-full rounded-lg border border-[#E7E5E4] bg-white px-4 py-2.5 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#0F766E] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="body" className="mb-1.5 block text-sm font-medium text-[#1C1917]">
            Story
          </label>
          <textarea
            id="body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write what is on your mind..."
            required
            minLength={20}
            rows={10}
            className="w-full rounded-lg border border-[#E7E5E4] bg-white px-4 py-3 text-base leading-relaxed text-[#1C1917] placeholder:text-[#78716C] focus:border-[#0F766E] focus:outline-none"
          />
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="rounded-full border border-[#D6D3D1] bg-white px-5 py-2.5 text-sm font-medium text-[#57534E] hover:text-[#1C1917]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-full bg-[#0F766E] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#115E59] disabled:opacity-60"
          >
            {submitting ? 'Publishing...' : 'Publish'}
          </button>
        </div>
      </form>
    </main>
  );
}

export default Write;
