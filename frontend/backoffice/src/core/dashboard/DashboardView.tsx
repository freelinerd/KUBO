import { Badge, EmptyState, Section, StatusLine, Table } from '../../shared/components/ui';
import { dateTime, money, numberValue } from '../../shared/lib/format';
import type { useProtectedData } from '../../infrastructure/query/use-kubo-data';

type DashboardViewProps = {
  data: ReturnType<typeof useProtectedData>;
};

export function DashboardView({ data }: DashboardViewProps) {
  const readiness = data.readiness.data;
  const stockLevels = data.stockLevels.data ?? [];
  const sales = data.sales.data ?? [];
  const ncfSequences = data.ncfSequences.data ?? [];

  return (
    <div className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
      <Section title="Operacion">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="panel p-4">
            <p className="label">Base de datos</p>
            <div className="mt-3">
              <StatusLine ok={readiness?.checks.database === 'ok'} label={readiness?.checks.database ?? 'pendiente'} />
            </div>
          </div>
          <div className="panel p-4">
            <p className="label">Redis</p>
            <div className="mt-3">
              <StatusLine ok={readiness?.checks.redis === 'ok'} label={readiness?.checks.redis ?? 'pendiente'} />
            </div>
          </div>
          <div className="panel p-4">
            <p className="label">Fiscal</p>
            <p className="mt-3 text-sm text-slate-700">{ncfSequences.length} secuencias activas</p>
          </div>
        </div>
      </Section>

      <Section title="Alertas de inventario">
        {stockLevels.length === 0 ? (
          <EmptyState>Sin existencias registradas.</EmptyState>
        ) : (
          <Table
            headers={['Producto', 'Sucursal', 'Cantidad', 'Minimo']}
            rows={stockLevels.slice(0, 5).map((level) => [
              level.product.name,
              level.branch.name,
              numberValue(level.quantity).toLocaleString('es-DO'),
              numberValue(level.minQuantity).toLocaleString('es-DO'),
            ])}
          />
        )}
      </Section>

      <section className="xl:col-span-2">
        <Section title="Ventas recientes">
          {sales.length === 0 ? (
            <EmptyState>No hay ventas registradas.</EmptyState>
          ) : (
            <Table
              headers={['Recibo', 'Fecha', 'Estado', 'Total']}
              rows={sales.slice(0, 8).map((sale) => [
                sale.receiptNumber,
                dateTime(sale.soldAt),
                <Badge key={sale.id} tone={sale.status === 'COMPLETED' ? 'success' : 'neutral'}>
                  {sale.status}
                </Badge>,
                money(sale.total),
              ])}
            />
          )}
        </Section>
      </section>
    </div>
  );
}
