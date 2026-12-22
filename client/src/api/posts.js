const API_BASE = '/api/posts';

async function request(url, options = {}) {
  const token = localStorage.getItem('keibo_token');
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export function getPosts({ category, search } = {}) {
  const params = new URLSearchParams();
  if (category && category !== 'all') params.set('category', category);
  if (search && search.trim()) params.set('search', search.trim());
  const query = params.toString();
  return request(query ? `${API_BASE}?${query}` : API_BASE);
}

export function getPostBySlug(slug) {
  return request(`${API_BASE}/${encodeURIComponent(slug)}`);
}

export function createPost(payload) {
  return request(API_BASE, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function likePost(slug) {
  return request(`${API_BASE}/${encodeURIComponent(slug)}/like`, {
    method: 'POST',
  });
}

export function addComment(slug, payload) {
  return request(`${API_BASE}/${encodeURIComponent(slug)}/comments`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function deletePost(slug) {
  return request(`${API_BASE}/${encodeURIComponent(slug)}`, {
    method: 'DELETE',
  });
}
