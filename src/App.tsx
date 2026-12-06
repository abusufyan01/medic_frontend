import { QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { queryClient } from '@/lib/queryClient';

export function App() {
  const appName = import.meta.env.VITE_APP_NAME || 'MediCore HMS';

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-6">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
            <span className="inline-flex items-center rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-700 ring-1 ring-inset ring-teal-600/20">
              Phase 0 Baseline
            </span>
            <h1 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900">
              {appName}
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Frontend application skeleton initialized and ready for Phase 1.
            </p>
          </div>
        </main>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;