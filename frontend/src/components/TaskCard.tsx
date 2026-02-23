'use client';
import { Task } from '@/lib/api';
import { format, isPast } from 'date-fns';
import { Calendar, Check, Edit2, Trash2, ChevronRight } from 'lucide-react';
import clsx from 'clsx';

interface Props {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onToggle: (id: string) => void;
}

const priorityConfig = {
  LOW: { label: 'Low', class: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  MEDIUM: { label: 'Medium', class: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
  HIGH: { label: 'High', class: 'bg-rose-500/10 text-rose-400 border-rose-500/20' },
};

const statusConfig = {
  PENDING: { label: 'Pending', class: 'bg-slate-500/10 text-slate-400 border-slate-500/20' },
  IN_PROGRESS: { label: 'In Progress', class: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
  COMPLETED: { label: 'Completed', class: 'bg-green-500/10 text-green-400 border-green-500/20' },
};

export default function TaskCard({ task, onEdit, onDelete, onToggle }: Props) {
  const isCompleted = task.status === 'COMPLETED';
  const isOverdue = task.dueDate && isPast(new Date(task.dueDate)) && !isCompleted;

  return (
    <div className={clsx(
      'card p-4 hover:border-slate-700 transition-all duration-200 group',
      isCompleted && 'opacity-70'
    )}>
      <div className="flex items-start gap-3">
        {/* Toggle checkbox */}
        <button
          onClick={() => onToggle(task.id)}
          className={clsx(
            'mt-0.5 w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all duration-200',
            isCompleted
              ? 'bg-green-500 border-green-500'
              : 'border-slate-600 hover:border-blue-400'
          )}
        >
          {isCompleted && <Check className="w-3 h-3 text-white" />}
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className={clsx(
              'font-medium text-slate-200 leading-snug',
              isCompleted && 'line-through text-slate-500'
            )}>
              {task.title}
            </h3>

            {/* Actions */}
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
              <button
                onClick={() => onEdit(task)}
                className="p-1.5 text-slate-400 hover:text-blue-400 hover:bg-blue-400/10 rounded-lg transition-all"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onDelete(task.id)}
                className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {task.description && (
            <p className="text-slate-400 text-sm mt-1 line-clamp-2">{task.description}</p>
          )}

          <div className="flex items-center gap-2 mt-3 flex-wrap">
            <span className={clsx(
              'text-xs px-2 py-0.5 rounded-full border font-medium',
              priorityConfig[task.priority].class
            )}>
              {priorityConfig[task.priority].label}
            </span>

            <span className={clsx(
              'text-xs px-2 py-0.5 rounded-full border font-medium',
              statusConfig[task.status].class
            )}>
              {statusConfig[task.status].label}
            </span>

            {task.dueDate && (
              <span className={clsx(
                'text-xs flex items-center gap-1',
                isOverdue ? 'text-rose-400' : 'text-slate-500'
              )}>
                <Calendar className="w-3 h-3" />
                {format(new Date(task.dueDate), 'MMM d, yyyy')}
                {isOverdue && <span className="font-medium">· Overdue</span>}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
