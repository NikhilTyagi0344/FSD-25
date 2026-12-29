import { EmptyBoxIllustration } from './CareerIllustrations';

export function EmptyState({ title, description, actionLabel, onAction }) {
  return (
    <div className="card-surface p-10 text-center">
      <EmptyBoxIllustration />
      <h3 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">{title}</h3>
      <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
