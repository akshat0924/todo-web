import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Card, Button } from '../components/ui';
import { Todo, User } from '../types';
import TodoCard from '../components/TodoCard';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const AdminDashboard: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [tab, setTab] = useState<'users' | 'todos'>('users');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [usersRes, todosRes] = await Promise.all([
        axios.get<User[]>(`${API_URL}/api/admin/users`),
        axios.get<Todo[]>(`${API_URL}/api/admin/todos`),
      ]);
      setUsers(usersRes.data);
      setTodos(todosRes.data);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const toggleRole = async (user: User) => {
    const nextRole = user.role === 'admin' ? 'user' : 'admin';
    try {
      await axios.patch(`${API_URL}/api/admin/users/${user.id || user._id}/role`, {
        role: nextRole,
      } as any);
      await fetchData();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to update user role');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold text-slate-50">Admin Dashboard</h1>
          <p className="text-sm text-slate-400">
            View all users and todos. Promote or demote users, and inspect the global task list.
          </p>
        </div>
        <div className="inline-flex rounded-full bg-slate-900 p-1 text-xs">
          <button
            className={`rounded-full px-3 py-1 ${
              tab === 'users' ? 'bg-emerald-500 text-slate-900' : 'text-slate-300'
            }`}
            onClick={() => setTab('users')}
          >
            Users
          </button>
          <button
            className={`rounded-full px-3 py-1 ${
              tab === 'todos' ? 'bg-emerald-500 text-slate-900' : 'text-slate-300'
            }`}
            onClick={() => setTab('todos')}
          >
            Todos
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/60 bg-red-500/10 px-3 py-2 text-xs text-red-200">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-10 text-sm text-slate-400">
          <span className="mr-3 h-4 w-4 animate-spin rounded-full border-2 border-slate-600 border-t-transparent" />
          Loading admin data...
        </div>
      ) : tab === 'users' ? (
        <Card>
          <table className="min-w-full text-left text-sm text-slate-200">
            <thead className="border-b border-slate-800 text-xs uppercase tracking-wide text-slate-400">
              <tr>
                <th className="py-2">Username</th>
                <th className="py-2">Email</th>
                <th className="py-2">Role</th>
                <th className="py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {users.map((u) => (
                <tr key={u.id || (u as any)._id}>
                  <td className="py-2">{u.username}</td>
                  <td className="py-2 text-slate-300">{u.email}</td>
                  <td className="py-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        u.role === 'admin'
                          ? 'bg-emerald-500/10 text-emerald-300 ring-1 ring-emerald-500/40'
                          : 'bg-slate-700/40 text-slate-200 ring-1 ring-slate-500/50'
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="py-2 text-right">
                    <Button
                      type="button"
                      className="bg-slate-800 px-3 py-1 text-xs hover:bg-slate-700"
                      onClick={() => toggleRole(u)}
                    >
                      {u.role === 'admin' ? 'Demote to user' : 'Promote to admin'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {todos.map((t) => (
            <TodoCard
              key={t._id}
              todo={t}
              isAdminView
              onEdit={() => {}}
              onDelete={() => {}}
              onToggleCompleted={() => {}}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;


