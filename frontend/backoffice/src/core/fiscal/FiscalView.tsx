import { Badge, EmptyState, Section, Table } from '../../shared/components/ui';
import type { useProtectedData } from '../../infrastructure/query/use-kubo-data';

type FiscalViewProps = {
  data: ReturnType<typeof useProtectedData>;
};

export function FiscalView({ data }: FiscalViewProps) {
  const sequences = data.ncfSequences.data ?? [];

  return (
    <Section title="NCF y DGII">
      {sequences.length === 0 ? (
        <EmptyState>No hay secuencias fiscales.</EmptyState>
      ) : (
        <Table
          headers={['Tipo', 'Prefijo', 'Siguiente', 'Final', 'Estado']}
          rows={sequences.map((sequence) => [
            sequence.documentType,
            sequence.prefix,
            sequence.nextNumber.toLocaleString('es-DO'),
            sequence.endNumber.toLocaleString('es-DO'),
            <Badge key={sequence.id} tone={sequence.isActive ? 'success' : 'neutral'}>
              {sequence.isActive ? 'Activa' : 'Inactiva'}
            </Badge>,
          ])}
        />
      )}
    </Section>
  );
}
