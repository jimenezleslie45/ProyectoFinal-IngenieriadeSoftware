const API_BASE = (import.meta as any).env.VITE_API_BASE_URL || 'http://localhost:4000';

export type AuthUser = { id: string; email: string; name?: string | null };

export async function login(email: string, password: string) {
  const r = await fetch(`${API_BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data?.message || 'Login error');
  return data as { token: string; user: AuthUser };
}

export async function signup(email: string, password: string, name?: string) {
  const r = await fetch(`${API_BASE}/api/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, name })
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data?.message || 'Signup error');
  return data as { token: string; user: AuthUser };
}

export async function me(token: string) {
  const r = await fetch(`${API_BASE}/api/auth/me`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data?.message || 'Me error');
  return data as { user: AuthUser };
}

export type Task = { id: string; title: string; description?: string | null; done: boolean; createdAt: string };

export async function listTasks(token: string) {
  const r = await fetch(`${API_BASE}/api/tasks`, { headers: { Authorization: `Bearer ${token}` } });
  const data = await r.json();
  if (!r.ok) throw new Error(data?.message || 'List error');
  return data as { tasks: Task[] };
}

export async function createTask(token: string, title: string, description?: string) {
  const r = await fetch(`${API_BASE}/api/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ title, description })
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data?.message || 'Create error');
  return data as { task: Task };
}

export async function updateTask(token: string, id: string, patch: Partial<Pick<Task, 'title' | 'description' | 'done'>>) {
  const r = await fetch(`${API_BASE}/api/tasks/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(patch)
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data?.message || 'Update error');
  return data as { task: Task };
}

export async function deleteTask(token: string, id: string) {
  const r = await fetch(`${API_BASE}/api/tasks/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!r.ok) {
    const data = await r.json().catch(() => ({}));
    throw new Error(data?.message || 'Delete error');
  }
}

