import type { Employee } from '../../infrastructure/api/api';
import { numberValue } from '../../shared/lib/format';

export type CustomerBenefitMethod = 'SUBSIDY' | 'CREDIT';

export type CustomerBenefitSettlement = {
  subsidyBalance: number;
  creditBalance: number;
  subsidyAmount: number;
  remainingAfterSubsidy: number;
  creditAmount: number;
  amountToSettle: number;
};

export function calculateCustomerBenefitSettlement({
  total,
  beneficiary,
  selectedBenefits,
  roundCurrency,
}: {
  total: number;
  beneficiary: Employee | null;
  selectedBenefits: CustomerBenefitMethod[];
  roundCurrency: (value: number) => number;
}): CustomerBenefitSettlement {
  const subsidyBalance = beneficiary ? numberValue(beneficiary.subsidyBalance) : 0;
  const creditBalance = beneficiary ? numberValue(beneficiary.creditBalance) : 0;
  const subsidyAmount = selectedBenefits.includes('SUBSIDY') ? roundCurrency(Math.min(total, subsidyBalance)) : 0;
  const remainingAfterSubsidy = roundCurrency(Math.max(total - subsidyAmount, 0));
  const creditAmount = selectedBenefits.includes('CREDIT')
    ? roundCurrency(Math.min(remainingAfterSubsidy, creditBalance))
    : 0;
  const amountToSettle = roundCurrency(Math.max(remainingAfterSubsidy - creditAmount, 0));

  return {
    subsidyBalance,
    creditBalance,
    subsidyAmount,
    remainingAfterSubsidy,
    creditAmount,
    amountToSettle,
  };
}
