'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { taskApi, Task, PaginatedTasks } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import TaskCard from '@/components/TaskCard';
import TaskModal from '@/components/TaskModal';
import {
  Plus, Search, Filter, LogOut, Zap, LayoutGrid, List,
  CheckCircle2, Clock, AlertCircle, TrendingUp, ChevronLeft, ChevronRight, Loader2
} from 'lucide-react';
import clsx from 'clsx';
import { useDebounce } from '@/lib/hooks';

const STATUS_OPTIONS = [
  { value: '', label: 'All Status' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'COMPLETED', label: 'Completed' },
];

const PRIORITY_OPTIONS = [
  { value: '', label: 'All Priority' },
  { value: 'LOW', label: 'Low' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HIGH', label: 'High' },
];

export default function DashboardPage() {
  const { user, logout, loading: authLoading } = useAuth();
  const router = useRouter();

  const [data, setData] = useState<PaginatedTasks | null>(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [page, setPage] = useState(1);
  const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, completed: 0 });

  const debouncedSearch = useDebounce(search, 400);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = { page, limit: 10 };
      if (debouncedSearch) params.search = debouncedSearch;
      if (status) params.status = status;
      if (priority) params.priority = priority;
      const { data } = await taskApi.getAll(params);
      setData(data);
    } catch {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, status, priority]);

  const fetchStats = useCallback(async () => {
    try {
      const [all, pending, inProgress, completed] = await Promise.all([
        taskApi.getAll({ limit: 1 }),
        taskApi.getAll({ limit: 1, status: 'PENDING' }),
        taskApi.getAll({ limit: 1, status: 'IN_PROGRESS' }),
        taskApi.getAll({ limit: 1, status: 'COMPLETED' }),
      ]);
      setStats({
        total: all.data.pagination.total,
        pending: pending.data.pagination.total,
        inProgress: inProgress.data.pagination.total,
        completed: completed.data.pagination.total,
      });
    } catch {}
  }, []);

  useEffect(() => {
    if (!authLoading && !user) router.push('/login');
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      fetchTasks();
      fetchStats();
    }
  }, [user, fetchTasks, fetchStats]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, status, priority]);

  const handleCreate = async (formData: Record<string, string>) => {
    setSaving(true);
    try {
      await taskApi.create(formData as never);
      toast.success('Task created!');
      setModalOpen(false);
      fetchTasks();
      fetchStats();
    } catch {
      toast.error('Failed to create task');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (formData: Record<string, string>) => {
    if (!editTask) return;
    setSaving(true);
    try {
      await taskApi.update(editTask.id, formData as never);
      toast.success('Task updated!');
      setEditTask(null);
      fetchTasks();
      fetchStats();
    } catch {
      toast.error('Failed to update task');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this task?')) return;
    try {
      await taskApi.delete(id);
      toast.success('Task deleted');
      fetchTasks();
      fetchStats();
    } catch {
      toast.error('Failed to delete task');
    }
  };

  const handleToggle = async (id: string) => {
    try {
      await taskApi.toggle(id);
      fetchTasks();
      fetchStats();
    } catch {
      toast.error('Failed to update task');
    }
  };

  if (authLoading) return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Header */}
      <header className="border-b border-slate-800 sticky top-0 z-40 backdrop-blur-xl bg-slate-950/80">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-white text-lg">TaskFlow</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-slate-400 text-sm hidden sm:block">
              Hey, <span className="text-white font-medium">{user?.name?.split(' ')[0]}</span>
            </span>
            <button
              onClick={logout}
              className="btn-ghost flex items-center gap-2 text-sm"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:block">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Tasks', value: stats.total, icon: LayoutGrid, color: 'text-blue-400', bg: 'bg-blue-500/10' },
            { label: 'Pending', value: stats.pending, icon: Clock, color: 'text-amber-400', bg: 'bg-amber-500/10' },
            { label: 'In Progress', value: stats.inProgress, icon: TrendingUp, color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
            { label: 'Completed', value: stats.completed, icon: CheckCircle2, color: 'text-green-400', bg: 'bg-green-500/10' },
          ].map((s) => (
            <div key={s.label} className="card p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-slate-400 text-sm">{s.label}</span>
                <div className={clsx('w-8 h-8 rounded-lg flex items-center justify-center', s.bg)}>
                  <s.icon className={clsx('w-4 h-4', s.color)} />
                </div>
              </div>
              <p className="text-2xl font-bold text-white">{s.value}</p>
            </div>
          ))}
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks..."
              className="input pl-10"
            />
          </div>

          <select value={status} onChange={(e) => setStatus(e.target.value)} className="input sm:w-40">
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value} className="bg-slate-800">{o.label}</option>
            ))}
          </select>

          <select value={priority} onChange={(e) => setPriority(e.target.value)} className="input sm:w-40">
            {PRIORITY_OPTIONS.map((o) => (
              <option key={o.value} value={o.value} className="bg-slate-800">{o.label}</option>
            ))}
          </select>

          <button
            onClick={() => { setEditTask(null); setModalOpen(true); }}
            className="btn-primary flex items-center gap-2 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            New Task
          </button>
        </div>

        {/* Task list */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
          </div>
        ) : !data?.tasks.length ? (
          <div className="text-center py-20">
            <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-8 h-8 text-slate-500" />
            </div>
            <p className="text-slate-400 text-lg">No tasks found</p>
            <p className="text-slate-600 text-sm mt-1">
              {search || status || priority ? 'Try adjusting your filters' : 'Create your first task to get started'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {data.tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onEdit={(t) => { setEditTask(t); setModalOpen(true); }}
                onDelete={handleDelete}
                onToggle={handleToggle}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {data && data.pagination.totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 mt-8">
            <button
              onClick={() => setPage((p) => p - 1)}
              disabled={!data.pagination.hasPrev}
              className="btn-ghost p-2 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="text-slate-400 text-sm">
              Page {data.pagination.page} of {data.pagination.totalPages}
            </span>
            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={!data.pagination.hasNext}
              className="btn-ghost p-2 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </main>

      {/* Modal */}
      {modalOpen && (
        <TaskModal
          task={editTask}
          onClose={() => { setModalOpen(false); setEditTask(null); }}
          onSubmit={editTask ? handleUpdate as never : handleCreate as never}
          loading={saving}
        />
      )}
    </div>
  );
}
