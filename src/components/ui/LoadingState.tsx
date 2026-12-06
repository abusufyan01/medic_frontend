interface LoadingStateProps {
  message?: string;
  rows?: number;
}

export function LoadingState({ message = 'Loading records...', rows = 4 }: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-[#1E323D] dark:bg-[#111E26]"
    >
      <div className="flex items-center gap-3 text-sm font-medium text-slate-600 dark:text-slate-300">
        <div className="h-4 w-4 animate-spin rounded-full border-2 border-teal-500 border-t-transparent" />
        <span>{message}</span>
      </div>
      <div className="mt-5 space-y-3">
        {Array.from({ length: rows }).map((_, idx) => (
          <div
            key={idx}
            className="h-10 w-full animate-pulse rounded-lg bg-slate-100 dark:bg-[#172833]"
          />
        ))}
      </div>
    </div>
  );
}