import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Button, Card, Input, TextArea } from '../components/ui';
import TodoCard from '../components/TodoCard';
import { Todo } from '../types';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const initialForm = {
  title: '',
  description: '',
  dueDate: '',
  category: 'Non-Urgent' as 'Urgent' | 'Non-Urgent',
};

const TodoDashboard: React.FC = () => {
  const { user } = useAuth();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    completed: '',
  });
  const [error, setError] = useState<string | null>(null);

  const fetchTodos = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (filters.search) params.search = filters.search;
      if (filters.category) params.category = filters.category;
      if (filters.completed) params.completed = filters.completed;
      const res = await axios.get<Todo[]>(`${API_URL}/api/todos`, { params });
      setTodos(res.data);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to load todos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTodos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.category, filters.completed]);

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      if (editingId) {
        await axios.put(`${API_URL}/api/todos/${editingId}`, form);
      } else {
        await axios.post(`${API_URL}/api/todos`, form);
      }
      resetForm();
      await fetchTodos();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to save todo');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (todo: Todo) => {
    setEditingId(todo._id);
    setForm({
      title: todo.title,
      description: todo.description || '',
      dueDate: todo.dueDate ? todo.dueDate.substring(0, 10) : '',
      category: todo.category,
    });
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this todo?')) return;
    try {
      await axios.delete(`${API_URL}/api/todos/${id}`);
      await fetchTodos();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to delete todo');
    }
  };

  const handleToggleCompleted = async (todo: Todo) => {
    try {
      await axios.put(`${API_URL}/api/todos/${todo._id}`, {
        ...todo,
        completed: !todo.completed,
      });
      await fetchTodos();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to update todo');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold text-slate-50">
            {user?.role === 'admin' ? 'Admin Todo View' : 'Your Todos'}
          </h1>
          <p className="text-sm text-slate-400">
            Create, prioritize, and track your tasks. Admins can also see everyone&apos;s
            todos from the Admin view.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs text-slate-400">
          <span className="rounded-full bg-slate-900 px-3 py-1">
            Total: {todos.length} task{todos.length !== 1 && 's'}
          </span>
          <span className="rounded-full bg-slate-900 px-3 py-1">
            Completed: {todos.filter((t) => t.completed).length}
          </span>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/60 bg-red-500/10 px-3 py-2 text-xs text-red-200">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-400">
            {editingId ? 'Edit Todo' : 'New Todo'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Title"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              maxLength={100}
              required
            />
            <TextArea
              label="Description"
              rows={3}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              maxLength={500}
            />
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Due Date"
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))}
              />
              <label className="block text-sm font-medium text-slate-200">
                <span>Category</span>
                <select
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  value={form.category}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, category: e.target.value as 'Urgent' | 'Non-Urgent' }))
                  }
                >
                  <option value="Urgent">Urgent</option>
                  <option value="Non-Urgent">Non-Urgent</option>
                </select>
              </label>
            </div>
            <div className="flex items-center justify-between gap-2 pt-2">
              <Button type="submit" loading={saving}>
                {editingId ? 'Update Todo' : 'Create Todo'}
              </Button>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs text-slate-400 hover:text-slate-200"
                >
                  Cancel edit
                </button>
              )}
            </div>
          </form>
        </Card>

        <div className="space-y-4 lg:col-span-2">
          <Card>
            <div className="flex flex-wrap gap-3">
              <div className="flex-1 min-w-[160px]">
                <Input
                  label="Search"
                  placeholder="Search by title"
                  value={filters.search}
                  onChange={(e) =>
                    setFilters((f) => ({
                      ...f,
                      search: e.target.value,
                    }))
                  }
                />
              </div>
              <label className="flex min-w-[120px] flex-col text-xs font-medium text-slate-200">
                <span>Category</span>
                <select
                  className="mt-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  value={filters.category}
                  onChange={(e) =>
                    setFilters((f) => ({
                      ...f,
                      category: e.target.value,
                    }))
                  }
                >
                  <option value="">All</option>
                  <option value="Urgent">Urgent</option>
                  <option value="Non-Urgent">Non-Urgent</option>
                </select>
              </label>
              <label className="flex min-w-[120px] flex-col text-xs font-medium text-slate-200">
                <span>Status</span>
                <select
                  className="mt-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  value={filters.completed}
                  onChange={(e) =>
                    setFilters((f) => ({
                      ...f,
                      completed: e.target.value,
                    }))
                  }
                >
                  <option value="">All</option>
                  <option value="true">Completed</option>
                  <option value="false">Active</option>
                </select>
              </label>
              <Button
                type="button"
                className="self-end"
                onClick={() => {
                  setFilters({ search: '', category: '', completed: '' });
                  setTimeout(fetchTodos, 0);
                }}
              >
                Reset
              </Button>
            </div>
          </Card>

          {loading ? (
            <div className="flex items-center justify-center py-10 text-sm text-slate-400">
              <span className="mr-3 h-4 w-4 animate-spin rounded-full border-2 border-slate-600 border-t-transparent" />
              Loading todos...
            </div>
          ) : todos.length === 0 ? (
            <Card>
              <p className="text-sm text-slate-400">
                No todos yet. Start by creating your first todo on the left.
              </p>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {todos.map((todo) => (
                <TodoCard
                  key={todo._id}
                  todo={todo}
                  onEdit={() => handleEdit(todo)}
                  onDelete={() => handleDelete(todo._id)}
                  onToggleCompleted={() => handleToggleCompleted(todo)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TodoDashboard;


