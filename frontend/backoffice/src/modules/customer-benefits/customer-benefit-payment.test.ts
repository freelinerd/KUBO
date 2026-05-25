import { describe, expect, it } from 'vitest';

import type { Employee } from '../../infrastructure/api/api';
import {
  calculateCustomerBenefitSettlement,
  type CustomerBenefitMethod,
} from './customer-benefit-payment';

const roundCurrency = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;

function createBeneficiary(overrides: Partial<Employee> = {}): Employee {
  return {
    id: 'beneficiary-1',
    companyId: 'company-1',
    employeeNumber: 'B-001',
    fullName: 'Ana Perez',
    department: 'Operaciones',
    subsidyBalance: '0',
    creditBalance: '0',
    isActive: true,
    ...overrides,
  };
}

function calculate({
  total,
  beneficiary,
  selectedBenefits,
}: {
  total: number;
  beneficiary: Employee | null;
  selectedBenefits: CustomerBenefitMethod[];
}) {
  return calculateCustomerBenefitSettlement({
    total,
    beneficiary,
    selectedBenefits,
    roundCurrency,
  });
}

describe('calculateCustomerBenefitSettlement', () => {
  it('returns zero balances and leaves the total to settle when there is no beneficiary', () => {
    expect(
      calculate({
        total: 350,
        beneficiary: null,
        selectedBenefits: ['SUBSIDY', 'CREDIT'],
      }),
    ).toEqual({
      subsidyBalance: 0,
      creditBalance: 0,
      subsidyAmount: 0,
      remainingAfterSubsidy: 350,
      creditAmount: 0,
      amountToSettle: 350,
    });
  });

  it('keeps beneficiary balances but applies no benefit when none is selected', () => {
    expect(
      calculate({
        total: 500,
        beneficiary: createBeneficiary({
          subsidyBalance: '200',
          creditBalance: '150',
        }),
        selectedBenefits: [],
      }),
    ).toEqual({
      subsidyBalance: 200,
      creditBalance: 150,
      subsidyAmount: 0,
      remainingAfterSubsidy: 500,
      creditAmount: 0,
      amountToSettle: 500,
    });
  });

  it('applies subsidy up to the total when subsidy is selected', () => {
    expect(
      calculate({
        total: 300,
        beneficiary: createBeneficiary({
          subsidyBalance: '500',
          creditBalance: '250',
        }),
        selectedBenefits: ['SUBSIDY', 'CREDIT'],
      }),
    ).toEqual({
      subsidyBalance: 500,
      creditBalance: 250,
      subsidyAmount: 300,
      remainingAfterSubsidy: 0,
      creditAmount: 0,
      amountToSettle: 0,
    });
  });

  it('applies subsidy first and credit second', () => {
    expect(
      calculate({
        total: 500,
        beneficiary: createBeneficiary({
          subsidyBalance: '200',
          creditBalance: '300',
        }),
        selectedBenefits: ['SUBSIDY', 'CREDIT'],
      }),
    ).toEqual({
      subsidyBalance: 200,
      creditBalance: 300,
      subsidyAmount: 200,
      remainingAfterSubsidy: 300,
      creditAmount: 300,
      amountToSettle: 0,
    });
  });

  it('leaves the remaining amount to cash or card when credit is insufficient', () => {
    expect(
      calculate({
        total: 500,
        beneficiary: createBeneficiary({
          subsidyBalance: '125',
          creditBalance: '200',
        }),
        selectedBenefits: ['SUBSIDY', 'CREDIT'],
      }),
    ).toEqual({
      subsidyBalance: 125,
      creditBalance: 200,
      subsidyAmount: 125,
      remainingAfterSubsidy: 375,
      creditAmount: 200,
      amountToSettle: 175,
    });
  });

  it('does not apply subsidy when only credit is selected', () => {
    expect(
      calculate({
        total: 300,
        beneficiary: createBeneficiary({
          subsidyBalance: '100',
          creditBalance: '80',
        }),
        selectedBenefits: ['CREDIT'],
      }),
    ).toEqual({
      subsidyBalance: 100,
      creditBalance: 80,
      subsidyAmount: 0,
      remainingAfterSubsidy: 300,
      creditAmount: 80,
      amountToSettle: 220,
    });
  });

  it('uses the provided currency rounding through the settlement steps', () => {
    expect(
      calculate({
        total: 100.005,
        beneficiary: createBeneficiary({
          subsidyBalance: '50.004',
          creditBalance: '20.004',
        }),
        selectedBenefits: ['SUBSIDY', 'CREDIT'],
      }),
    ).toEqual({
      subsidyBalance: 50.004,
      creditBalance: 20.004,
      subsidyAmount: 50,
      remainingAfterSubsidy: 50.01,
      creditAmount: 20,
      amountToSettle: 30.01,
    });
  });
});
