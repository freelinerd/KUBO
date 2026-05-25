import type { ReactNode } from 'react';
import { Activity, Boxes, ClipboardList, FileText, ScanLine, ShieldCheck } from 'lucide-react';

export type ViewId =
  | 'terminal'
  | 'dashboard'
  | 'productsInventory'
  | 'reports'
  | 'fiscal'
  | 'settings';

export type NavItem = {
  id: ViewId;
  label: string;
  icon: ReactNode;
  adminOnly?: boolean;
};

export const navItems: NavItem[] = [
  { id: 'terminal', label: 'Terminal', icon: <ScanLine className="h-4 w-4" /> },
  { id: 'dashboard', label: 'Control', icon: <Activity className="h-4 w-4" />, adminOnly: true },
  { id: 'productsInventory', label: 'Productos e Inventario', icon: <Boxes className="h-4 w-4" />, adminOnly: true },
  { id: 'reports', label: 'Informes', icon: <ClipboardList className="h-4 w-4" />, adminOnly: true },
  { id: 'fiscal', label: 'Fiscal', icon: <FileText className="h-4 w-4" />, adminOnly: true },
  { id: 'settings', label: 'Configuracion', icon: <ShieldCheck className="h-4 w-4" />, adminOnly: true },
];

const adminRoles = new Set(['ADMIN', 'ADMINISTRATOR', 'OWNER', 'SUPER_ADMIN']);

export function hasAdminRole(roles: string[]): boolean {
  return roles.some((role) => adminRoles.has(role));
}

export function getVisibleNavItems({
  isAdmin,
  isTerminalSession,
}: {
  isAdmin: boolean;
  isTerminalSession: boolean;
}): NavItem[] {
  return navItems.filter((item) =>
    isTerminalSession ? item.id === 'terminal' : item.id !== 'terminal' && (!item.adminOnly || isAdmin),
  );
}

export function activeLabel(view: ViewId, items: NavItem[]): string {
  return items.find((item) => item.id === view)?.label ?? 'Terminal';
}
