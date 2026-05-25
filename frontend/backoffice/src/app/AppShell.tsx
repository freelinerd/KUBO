import type { ReactNode } from 'react';
import { LogOut, RefreshCw, Store } from 'lucide-react';
import clsx from 'clsx';

import { activeLabel } from './navigation';
import type { NavItem, ViewId } from './navigation';

type AppShellProps = {
  children: ReactNode;
  companyName: string;
  isTerminalSession: boolean;
  onLogout: () => void;
  onRefresh: () => void;
  onViewChange: (view: ViewId) => void;
  userFullName: string;
  view: ViewId;
  visibleNavItems: NavItem[];
};

export function AppShell({
  children,
  companyName,
  isTerminalSession,
  onLogout,
  onRefresh,
  onViewChange,
  userFullName,
  view,
  visibleNavItems,
}: AppShellProps) {
  return (
    <div className="min-h-screen bg-paper text-slate-900">
      {!isTerminalSession ? (
        <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-line bg-slate-950 text-white lg:block">
          <div className="flex h-16 items-center gap-3 border-b border-white/10 px-5">
            <div className="flex h-9 w-9 items-center justify-center bg-accent">
              <Store className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold">KUBO POS</p>
              <p className="text-xs text-slate-400">Administracion</p>
            </div>
          </div>
          <nav className="space-y-1 p-3">
            {visibleNavItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onViewChange(item.id)}
                className={clsx(
                  'flex h-10 w-full items-center gap-3 px-3 text-left text-sm transition',
                  view === item.id
                    ? 'bg-white text-slate-950'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white',
                )}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>
        </aside>
      ) : null}

      <div className={clsx(!isTerminalSession && 'lg:pl-64')}>
        <header className="sticky top-0 z-20 border-b border-line bg-white/95 backdrop-blur">
          <div className="flex min-h-16 flex-wrap items-center justify-between gap-3 px-4 py-3 lg:px-6">
            <div>
              <p className="text-sm font-medium text-slate-950">{activeLabel(view, visibleNavItems)}</p>
              <p className="text-xs text-slate-500">{companyName}</p>
            </div>
            <div className="flex items-center gap-2">
              <button className="icon-button" type="button" onClick={onRefresh} title="Actualizar">
                <RefreshCw className="h-4 w-4" />
              </button>
              <div className="hidden border border-line px-3 py-2 text-sm text-slate-700 sm:block">
                {userFullName}
              </div>
              <button className="icon-button" type="button" onClick={onLogout} title="Salir">
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
          {!isTerminalSession ? (
            <div className="flex gap-1 overflow-x-auto border-t border-line px-2 py-2 lg:hidden">
              {visibleNavItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onViewChange(item.id)}
                  className={clsx(
                    'inline-flex h-9 shrink-0 items-center gap-2 border px-3 text-sm',
                    view === item.id
                      ? 'border-accent bg-accent text-white'
                      : 'border-line bg-white text-slate-700',
                  )}
                >
                  {item.icon}
                  {item.label}
                </button>
              ))}
            </div>
          ) : null}
        </header>

        <main className={clsx('space-y-6 p-4', isTerminalSession ? 'lg:p-5' : 'lg:p-6')}>
          {children}
        </main>
      </div>
    </div>
  );
}
