import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';

import { AppShell } from './app/AppShell';
import { LoginScreen } from './app/LoginScreen';
import { getVisibleNavItems, hasAdminRole } from './app/navigation';
import type { ViewId } from './app/navigation';
import { SettingsView } from './app/SettingsView';
import { DashboardView } from './core/dashboard/DashboardView';
import { FiscalView } from './core/fiscal/FiscalView';
import { ProductsInventoryView } from './core/inventory/ProductsInventoryView';
import { ReportsView } from './core/reports/ReportsView';
import { PosTerminal } from './core/terminal/PosTerminal';
import { LoadingState, Metric } from './shared/components/ui';
import { ApiError } from './infrastructure/api/api';
import { money, numberValue } from './shared/lib/format';
import { useProtectedData } from './infrastructure/query/use-kubo-data';
import { useAuthStore } from './infrastructure/auth/auth-store';

export function App() {
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const sessionMode = useAuthStore((state) => state.sessionMode);
  const clearSession = useAuthStore((state) => state.clearSession);
  const [view, setView] = useState<ViewId>('terminal');
  const userRoles = user?.roles ?? [];
  const isAdmin = hasAdminRole(userRoles);
  const isTerminalSession = sessionMode === 'terminal' || !isAdmin;
  const visibleNavItems = getVisibleNavItems({ isAdmin, isTerminalSession });
  const data = useProtectedData(token, { includeAdminData: isAdmin && !isTerminalSession });
  const queryClient = useQueryClient();
  const sessionNeedsRoleRefresh = Boolean(user && !Array.isArray(user.roles));
  const hasAuthError = [
    data.tenants.error,
    data.companies.error,
    data.branches.error,
    data.stockLevels.error,
  ].some((error) => error instanceof ApiError && error.status === 401);

  useEffect(() => {
    if (hasAuthError || sessionNeedsRoleRefresh) {
      clearSession();
    }
  }, [clearSession, hasAuthError, sessionNeedsRoleRefresh]);

  useEffect(() => {
    if (token) {
      setView(isTerminalSession ? 'terminal' : 'dashboard');
    }
  }, [isTerminalSession, token]);

  useEffect(() => {
    if (isTerminalSession && view !== 'terminal') {
      setView('terminal');
    }
  }, [isTerminalSession, view]);

  if (!token || !user) {
    return <LoginScreen />;
  }

  const products = data.products.data ?? [];
  const stockLevels = data.stockLevels.data ?? [];
  const sales = data.sales.data ?? [];
  const companies = data.companies.data ?? [];
  const branches = data.branches.data ?? [];
  const categories = data.categories.data ?? [];
  const lowStockCount = stockLevels.filter(
    (level) => numberValue(level.quantity) <= numberValue(level.minQuantity),
  ).length;
  const salesTotal = sales.reduce((total, sale) => total + numberValue(sale.total), 0);

  function refreshAll() {
    void queryClient.invalidateQueries();
  }

  return (
    <AppShell
      companyName={companies[0]?.tradeName ?? 'Kubo Demo'}
      isTerminalSession={isTerminalSession}
      onLogout={clearSession}
      onRefresh={refreshAll}
      onViewChange={(nextView) => setView(nextView)}
      userFullName={user.fullName}
      view={view}
      visibleNavItems={visibleNavItems}
    >
      {view !== 'terminal' ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Metric label="Ventas" value={money(salesTotal)} detail={`${sales.length} recibos`} tone="success" />
          <Metric label="Productos" value={String(products.length)} detail={`${categories.length} categorias`} />
          <Metric label="Stock bajo" value={String(lowStockCount)} detail={`${stockLevels.length} existencias`} tone={lowStockCount > 0 ? 'warning' : 'success'} />
          <Metric label="Sucursales" value={String(branches.length)} detail={branches[0]?.name ?? 'Sin sucursal'} />
        </div>
      ) : null}

      {data.isLoading ? <LoadingState label="Sincronizando backoffice" /> : null}

      {view === 'terminal' ? (
        <PosTerminal
          token={token}
          stockLevels={stockLevels}
          companyId={stockLevels[0]?.branch.companyId}
          isLoading={data.stockLevels.isLoading}
          stockError={data.stockLevels.error}
        />
      ) : null}
      {isAdmin && view === 'dashboard' ? <DashboardView data={data} /> : null}
      {isAdmin && view === 'productsInventory' ? <ProductsInventoryView token={token} data={data} /> : null}
      {isAdmin && view === 'reports' ? <ReportsView data={data} /> : null}
      {isAdmin && view === 'fiscal' ? <FiscalView data={data} /> : null}
      {isAdmin && view === 'settings' ? <SettingsView data={data} /> : null}
    </AppShell>
  );
}
