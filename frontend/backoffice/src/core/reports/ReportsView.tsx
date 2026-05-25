import { useState } from 'react';

import { Badge, EmptyState, Section, SegmentedTabs, Table } from '../../shared/components/ui';
import { dateTime, money } from '../../shared/lib/format';
import type { useProtectedData } from '../../infrastructure/query/use-kubo-data';

type ReportsTab = 'sales' | 'cash';

type ReportsViewProps = {
  data: ReturnType<typeof useProtectedData>;
};

export function ReportsView({ data }: ReportsViewProps) {
  const [tab, setTab] = useState<ReportsTab>('sales');

  return (
    <div className="space-y-5">
      <SegmentedTabs
        value={tab}
        options={[
          { id: 'sales', label: 'Ventas' },
          { id: 'cash', label: 'Caja' },
        ]}
        onChange={setTab}
      />
      {tab === 'sales' ? <SalesView data={data} /> : null}
      {tab === 'cash' ? <CashView data={data} /> : null}
    </div>
  );
}

function SalesView({ data }: { data: ReturnType<typeof useProtectedData> }) {
  const sales = data.sales.data ?? [];

  return (
    <Section title="Ventas">
      {sales.length === 0 ? (
        <EmptyState>No hay ventas registradas.</EmptyState>
      ) : (
        <Table
          headers={['Recibo', 'Fecha', 'Cliente', 'Lineas', 'Total']}
          rows={sales.map((sale) => [
            sale.receiptNumber,
            dateTime(sale.soldAt),
            sale.customer?.name ?? 'Consumidor final',
            sale.lines.length,
            money(sale.total),
          ])}
        />
      )}
    </Section>
  );
}

function CashView({ data }: { data: ReturnType<typeof useProtectedData> }) {
  const sessions = data.cashSessions.data ?? [];

  return (
    <Section title="Sesiones de caja">
      {sessions.length === 0 ? (
        <EmptyState>No hay sesiones de caja abiertas.</EmptyState>
      ) : (
        <Table
          headers={['Caja', 'Sucursal', 'Estado', 'Apertura', 'Esperado', 'Diferencia']}
          rows={sessions.map((session) => [
            session.posDevice.displayName,
            session.branch.name,
            <Badge key={session.id} tone={session.status === 'OPEN' ? 'success' : 'neutral'}>
              {session.status}
            </Badge>,
            dateTime(session.openedAt),
            money(session.expectedCash),
            money(session.difference),
          ])}
        />
      )}
    </Section>
  );
}
