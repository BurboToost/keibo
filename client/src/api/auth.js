const AUTH_BASE = '/api/auth';

async function authRequest(path, options = {}) {
  const res = await fetch(`${AUTH_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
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

export function loginUser(credentials) {
  return authRequest('/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
}

export function registerUser(payload) {
  return authRequest('/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function loginAdmin(credentials) {
  return authRequest('/admin/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
}

export function getCurrentUser(token) {
  return authRequest('/me', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}
