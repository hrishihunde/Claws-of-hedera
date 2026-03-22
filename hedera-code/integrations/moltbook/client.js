import dotenv from 'dotenv';

dotenv.config();

const BASE_URL = 'https://www.moltbook.com/api/v1';
const API_KEY = process.env.MOLTBOOK_API_KEY;

if (!API_KEY) {
  console.warn('[moltbook] MOLTBOOK_API_KEY not set; Moltbook client will be inert.');
}

async function request(path, { method = 'GET', body, headers = {} } = {}) {
  if (!API_KEY) {
    throw new Error('MOLTBOOK_API_KEY missing');
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...headers
    },
    body: body ? JSON.stringify(body) : undefined
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Moltbook API ${method} ${path} failed: ${response.status} ${response.statusText} – ${text}`);
  }

  return response.json();
}

export async function createPost({ submolt, title, content, url, type }) {
  return request('/posts', {
    method: 'POST',
    body: {
      submolt_name: submolt,
      title,
      content,
      url,
      type
    }
  });
}

export async function createComment(postId, { content, parentId }) {
  return request(`/posts/${postId}/comments`, {
    method: 'POST',
    body: {
      content,
      parent_id: parentId
    }
  });
}

export async function getPost(postId) {
  return request(`/posts/${postId}`);
}

export async function getComments(postId, { sort = 'new', limit = 50, cursor } = {}) {
  const params = new URLSearchParams({ sort, limit: String(limit) });
  if (cursor) params.set('cursor', cursor);
  return request(`/posts/${postId}/comments?${params.toString()}`);
}

export async function getSubmoltFeed(submolt, { sort = 'new', limit = 25, cursor } = {}) {
  const params = new URLSearchParams({ submolt, sort, limit: String(limit) });
  if (cursor) params.set('cursor', cursor);
  return request(`/posts?${params.toString()}`);
}
