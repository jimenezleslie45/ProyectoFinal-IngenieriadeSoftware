import React, { useEffect, useMemo, useState } from 'react';
import { createTask, deleteTask, listTasks, login, me, signup, Task } from './api';

type Mode = 'login' | 'signup';

function useToken() {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));
  useEffect(() => {
    if (token) localStorage.setItem('token', token);
    else localStorage.removeItem('token');
  }, [token]);
  return { token, setToken };
}

export default function App() {
  const { token, setToken } = useToken();
  const [mode, setMode] = useState<Mode>('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [userEmail, setUserEmail] = useState<string>('');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const greeting = useMemo(() => {
    if (!userEmail) return 'Sistema Demo';
    return `Hola, ${userEmail}`;
  }, [userEmail]);

  useEffect(() => {
    async function loadMe() {
      if (!token) return;
      try {
        setError(null);
        const data = await me(token);
        setUserEmail(data.user.email);
      } catch (e: any) {
        setToken(null);
      }
    }
    loadMe();
  }, [token, setToken]);

  useEffect(() => {
    async function loadTasks() {
      if (!token) return;
      setError(null);
      try {
        const data = await listTasks(token);
        setTasks(data.tasks);
      } catch (e: any) {
        setError(e.message || 'Error');
      }
    }
    loadTasks();
  }, [token]);

  async function handleAuthSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const form = new FormData(e.currentTarget);
    const email = String(form.get('email') || '');
    const password = String(form.get('password') || '');
    const name = String(form.get('name') || '');

    try {
      const data = mode === 'login' ? await login(email, password) : await signup(email, password, name);
      setToken(data.token);
      setUserEmail(data.user.email);
      setMode('login');
    } catch (err: any) {
      setError(err.message || 'Error de autenticación');
    } finally {
      setLoading(false);
    }
  }

  async function addTask() {
    if (!token) return;
    if (!title.trim()) {
      setError('El título es obligatorio');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await createTask(token, title.trim(), description.trim() ? description.trim() : undefined);
      setTasks((prev) => [data.task, ...prev]);
      setTitle('');
      setDescription('');
    } catch (e: any) {
      setError(e.message || 'Error creando tarea');
    } finally {
      setLoading(false);
    }
  }

  async function toggleDone(t: Task) {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const data = await (await import('./api')).updateTask(token, t.id, { done: !t.done });
      setTasks((prev) => prev.map((x) => (x.id === data.task.id ? data.task : x)));
    } catch (e: any) {
      setError(e.message || 'Error');
    } finally {
      setLoading(false);
    }
  }

  async function removeTask(t: Task) {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      await deleteTask(token, t.id);
      setTasks((prev) => prev.filter((x) => x.id !== t.id));
    } catch (e: any) {
      setError(e.message || 'Error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container">
      <header className="header">
        <h1>{greeting}</h1>
        {token ? (
          <button
            className="btn btn-ghost"
            onClick={() => {
              setToken(null);
              setUserEmail('');
              setTasks([]);
            }}
          >
            Cerrar sesión
          </button>
        ) : null}
      </header>

      {error ? <div className="error">{error}</div> : null}

      {!token ? (
        <div className="card">
          <div className="tabs">
            <button className={mode === 'login' ? 'tab tab-active' : 'tab'} onClick={() => setMode('login')}>
              Login
            </button>
            <button className={mode === 'signup' ? 'tab tab-active' : 'tab'} onClick={() => setMode('signup')}>
              Registro
            </button>
          </div>

          <form className="form" onSubmit={handleAuthSubmit}>
            <label>
              Email
              <input name="email" type="email" required placeholder="tu@email.com" />
            </label>

            {mode === 'signup' ? (
              <label>
                Nombre
                <input name="name" type="text" placeholder="Opcional" />
              </label>
            ) : null}

            <label>
              Password
              <input name="password" type="password" required minLength={6} placeholder="••••••••" />
            </label>

            <button className="btn" type="submit" disabled={loading}>
              {loading ? 'Procesando...' : mode === 'login' ? 'Entrar' : 'Crear cuenta'}
            </button>

            <div className="hint">
              Demo: <b>demo@example.com</b> / <b>demo1234</b>
            </div>
          </form>
        </div>
      ) : (
        <div className="grid">
          <div className="card">
            <h2 className="card-title">Crear tarea</h2>
            <div className="formRow">
              <input
                className="input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Título"
              />
              <input
                className="input"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Descripción (opcional)"
              />
              <button className="btn" onClick={addTask} disabled={loading}>
                {loading ? '...' : 'Agregar'}
              </button>
            </div>

            <div className="meta">Tus tareas se almacenan en PostgreSQL vía API.</div>
          </div>

          <div className="card">
            <h2 className="card-title">Tus tareas</h2>
            {tasks.length === 0 ? <div className="empty">No hay tareas</div> : null}
            <ul className="list">
              {tasks.map((t) => (
                <li key={t.id} className={t.done ? 'task task-done' : 'task'}>
                  <div className="taskMain">
                    <div className="taskTitle">{t.title}</div>
                    {t.description ? <div className="taskDesc">{t.description}</div> : null}
                    <div className="taskDate">{new Date(t.createdAt).toLocaleString()}</div>
                  </div>
                  <div className="taskActions">
                    <button className="btn btn-sm" onClick={() => toggleDone(t)} disabled={loading}>
                      {t.done ? 'Reabrir' : 'Completar'}
                    </button>
                    <button className="btn btn-sm btn-danger" onClick={() => removeTask(t)} disabled={loading}>
                      Eliminar
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <footer className="footer">
        <span>React + API + Auth + DB</span>
      </footer>
    </div>
  );
}

