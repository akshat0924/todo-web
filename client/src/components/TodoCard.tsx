import React from 'react';
import { Todo } from '../types';
import { Button, Card } from './ui';

interface Props {
  todo: Todo;
  onEdit: () => void;
  onDelete: () => void;
  onToggleCompleted: () => void;
  isAdminView?: boolean;
}

const TodoCard: React.FC<Props> = ({
  todo,
  onEdit,
  onDelete,
  onToggleCompleted,
  isAdminView,
}) => {
  return (
    <Card className="flex flex-col justify-between gap-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-semibold text-slate-50">{todo.title}</h3>
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                todo.category === 'Urgent'
                  ? 'bg-red-500/10 text-red-300 ring-1 ring-red-500/40'
                  : 'bg-emerald-500/10 text-emerald-300 ring-1 ring-emerald-500/40'
              }`}
            >
              {todo.category}
            </span>
            {todo.completed && (
              <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-300 ring-1 ring-emerald-500/40">
                Completed
              </span>
            )}
          </div>
          {todo.description && (
            <p className="mt-1 text-sm text-slate-300 line-clamp-3">{todo.description}</p>
          )}
        </div>
        <button
          onClick={onToggleCompleted}
          className={`mt-1 h-5 w-5 rounded-full border ${
            todo.completed
              ? 'border-emerald-400 bg-emerald-400/80'
              : 'border-slate-600 bg-slate-900'
          }`}
          aria-label="Toggle completed"
        />
      </div>
      <div className="flex items-center justify-between text-xs text-slate-400">
        <div className="space-x-3">
          {todo.dueDate && (
            <span>
              Due:{' '}
              {new Date(todo.dueDate).toLocaleDateString(undefined, {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
            </span>
          )}
          {isAdminView && todo.user && (
            <span className="text-slate-500">
              Owner: {todo.user.username} ({todo.user.role})
            </span>
          )}
        </div>
        <div className="flex gap-2">
          <Button
            type="button"
            onClick={onEdit}
            className="bg-slate-800 px-3 py-1 text-xs text-slate-100 hover:bg-slate-700"
          >
            Edit
          </Button>
          <Button
            type="button"
            onClick={onDelete}
            className="bg-red-500 px-3 py-1 text-xs text-slate-50 hover:bg-red-400"
          >
            Delete
          </Button>
        </div>
      </div>
    </Card>
  );
};

export default TodoCard;


