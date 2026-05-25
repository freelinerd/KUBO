import { useQuery } from '@tanstack/react-query';
import { IdCard } from 'lucide-react';

import type { Employee } from '../../infrastructure/api/api';
import { api } from '../../infrastructure/api/api';
import { Input } from '../../shared/components/ui';
import { money } from '../../shared/lib/format';

type CustomerBeneficiaryLookupProps = {
  token: string;
  companyId?: string;
  beneficiarySearch: string;
  selectedBeneficiary: Employee | null;
  onSearchChange: (value: string) => void;
  onSelectBeneficiary: (beneficiary: Employee) => void;
};

export function CustomerBeneficiaryLookup({
  token,
  companyId,
  beneficiarySearch,
  selectedBeneficiary,
  onSearchChange,
  onSelectBeneficiary,
}: CustomerBeneficiaryLookupProps) {
  const beneficiaryQuery = beneficiarySearch.trim();
  const canSearchBeneficiaries = Boolean(companyId) && !selectedBeneficiary && beneficiaryQuery.length >= 2;
  const beneficiarySuggestions = useQuery({
    queryKey: ['employeeSuggestions', companyId, beneficiaryQuery],
    queryFn: () => api.searchEmployees(token, companyId!, beneficiaryQuery),
    enabled: canSearchBeneficiaries,
    retry: false,
  });
  const suggestions = beneficiarySuggestions.data ?? [];
  const hasFinishedBeneficiarySearch =
    canSearchBeneficiaries && !beneficiarySuggestions.isFetching && !beneficiarySuggestions.isPending;

  return (
    <div className="border-b border-line p-4">
      <label className="block space-y-2">
        <span className="label">Beneficiario</span>
        <div className="relative">
          <IdCard className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            className="pl-10"
            value={beneficiarySearch}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Buscar beneficiario"
          />
        </div>
      </label>

      {!selectedBeneficiary && beneficiaryQuery.length >= 2 && !companyId ? (
        <p className="mt-3 rounded-[var(--kubo-radius-sm)] border border-line bg-slate-50 p-3 text-sm text-slate-600">
          Cargando datos de sucursal para buscar beneficiarios...
        </p>
      ) : null}

      {!selectedBeneficiary && beneficiarySuggestions.isFetching ? (
        <p className="mt-3 rounded-[var(--kubo-radius-sm)] border border-line bg-slate-50 p-3 text-sm text-slate-600">
          Buscando beneficiario...
        </p>
      ) : null}

      {!selectedBeneficiary && suggestions.length > 0 ? (
        <div className="mt-3 overflow-hidden rounded-[var(--kubo-radius-sm)] border border-line bg-white">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion.id}
              type="button"
              onClick={() => onSelectBeneficiary(suggestion)}
              className="flex w-full items-center justify-between gap-3 border-b border-line px-3 py-3 text-left text-sm last:border-b-0 hover:bg-slate-50"
            >
              <span className="font-semibold text-slate-950">{suggestion.employeeNumber}</span>
              <span className="min-w-0 flex-1 truncate text-slate-700">{suggestion.fullName}</span>
            </button>
          ))}
        </div>
      ) : null}

      {selectedBeneficiary ? (
        <div className="mt-3 rounded-[var(--kubo-radius-sm)] border border-emerald-200 bg-emerald-50 p-3">
          <p className="text-sm font-semibold text-emerald-900">{selectedBeneficiary.fullName}</p>
          <p className="mt-1 text-xs text-emerald-700">
            {selectedBeneficiary.employeeNumber} - {selectedBeneficiary.department ?? 'Sin departamento'}
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
            <div className="border border-emerald-200 bg-white/70 p-2">
              <p className="text-emerald-700">Subsidio</p>
              <p className="mt-1 font-semibold text-emerald-950">{money(selectedBeneficiary.subsidyBalance)}</p>
            </div>
            <div className="border border-emerald-200 bg-white/70 p-2">
              <p className="text-emerald-700">Credito</p>
              <p className="mt-1 font-semibold text-emerald-950">{money(selectedBeneficiary.creditBalance)}</p>
            </div>
          </div>
        </div>
      ) : hasFinishedBeneficiarySearch && suggestions.length === 0 ? (
        <p className="mt-3 rounded-[var(--kubo-radius-sm)] border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700">
          Sin beneficiarios encontrados.
        </p>
      ) : null}
    </div>
  );
}
