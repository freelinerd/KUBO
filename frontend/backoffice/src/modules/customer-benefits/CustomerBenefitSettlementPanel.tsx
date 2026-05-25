import clsx from 'clsx';
import { ShieldCheck, WalletCards } from 'lucide-react';

import type { Employee } from '../../infrastructure/api/api';
import { money, numberValue } from '../../shared/lib/format';
import type { CustomerBenefitMethod } from './customer-benefit-payment';

const benefitMethods: Array<{
  id: CustomerBenefitMethod;
  label: string;
  icon: typeof ShieldCheck;
}> = [
  { id: 'SUBSIDY', label: 'Subsidio', icon: ShieldCheck },
  { id: 'CREDIT', label: 'Crédito', icon: WalletCards },
];

type CustomerBenefitSettlementPanelProps = {
  beneficiary: Employee | null;
  selectedBenefits: CustomerBenefitMethod[];
  subsidyAmount: number;
  creditAmount: number;
  amountToSettle: number;
  settlementLabel: string;
  onToggleBenefit: (benefit: CustomerBenefitMethod) => void;
};

export function CustomerBenefitSettlementPanel({
  beneficiary,
  selectedBenefits,
  subsidyAmount,
  creditAmount,
  amountToSettle,
  settlementLabel,
  onToggleBenefit,
}: CustomerBenefitSettlementPanelProps) {
  if (!beneficiary) {
    return null;
  }

  return (
    <>
      {benefitMethods.map((method) => {
        const Icon = method.icon;
        const isDisabled =
          method.id === 'SUBSIDY'
            ? numberValue(beneficiary.subsidyBalance) <= 0
            : numberValue(beneficiary.creditBalance) <= 0;

        return (
          <button
            key={method.id}
            type="button"
            disabled={isDisabled}
            onClick={() => onToggleBenefit(method.id)}
            className={clsx(
              'flex min-h-14 items-center justify-center gap-2 rounded-[var(--kubo-radius-sm)] border text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50',
              selectedBenefits.includes(method.id)
                ? 'border-slate-950 bg-slate-950 text-white'
                : 'border-line bg-white text-slate-700 hover:bg-slate-100',
            )}
          >
            <Icon className="h-4 w-4" />
            {method.label}
          </button>
        );
      })}

      {selectedBenefits.length > 0 ? (
        <div className="col-span-2 rounded-[var(--kubo-radius-sm)] border border-line bg-slate-50 p-3 text-sm text-slate-700">
          <p className="mb-2 font-medium text-slate-950">Beneficios del cliente</p>
          {subsidyAmount > 0 ? <p>Subsidio aplicado: {money(subsidyAmount)}</p> : null}
          {creditAmount > 0 ? <p>Crédito aplicado: {money(creditAmount)}</p> : null}
          {amountToSettle > 0 ? (
            <p>Restante: {money(amountToSettle)} por {settlementLabel}</p>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
