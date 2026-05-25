import { Section, StatusLine, Table } from '../shared/components/ui';
import type { useProtectedData } from '../infrastructure/query/use-kubo-data';

type SettingsViewProps = {
  data: ReturnType<typeof useProtectedData>;
};

export function SettingsView({ data }: SettingsViewProps) {
  const readiness = data.readiness.data;
  const tenants = data.tenants.data ?? [];
  const companies = data.companies.data ?? [];
  const branches = data.branches.data ?? [];

  return (
    <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
      <Section title="Readiness">
        <div className="panel space-y-3 p-4">
          <StatusLine ok={readiness?.status === 'ok'} label={`API ${readiness?.status ?? 'pendiente'}`} />
          <StatusLine ok={readiness?.checks.database === 'ok'} label={`DB ${readiness?.checks.database ?? 'pendiente'}`} />
          <StatusLine ok={readiness?.checks.redis === 'ok'} label={`Redis ${readiness?.checks.redis ?? 'pendiente'}`} />
        </div>
      </Section>
      <Section title="Organizacion">
        <Table
          headers={['Tenant', 'Empresa', 'Sucursal']}
          rows={[
            [
              tenants[0]?.name ?? '-',
              companies[0]?.tradeName ?? companies[0]?.legalName ?? '-',
              branches[0]?.name ?? '-',
            ],
          ]}
        />
      </Section>
    </div>
  );
}
