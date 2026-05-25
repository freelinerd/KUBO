import { useMemo, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import clsx from 'clsx';
import {
  Banknote,
  CreditCard,
  Minus,
  Plus,
  Printer,
  ReceiptText,
  Search,
  Trash2,
} from 'lucide-react';

import type { Employee, StockLevel } from '../../infrastructure/api/api';
import { api } from '../../infrastructure/api/api';
import { CustomerBenefitSettlementPanel } from '../../modules/customer-benefits/CustomerBenefitSettlementPanel';
import { CustomerBeneficiaryLookup } from '../../modules/customer-benefits/CustomerBeneficiaryLookup';
import { calculateCustomerBenefitSettlement } from '../../modules/customer-benefits/customer-benefit-payment';
import type { CustomerBenefitMethod } from '../../modules/customer-benefits/customer-benefit-payment';
import { money, numberValue } from '../../shared/lib/format';
import { Badge, Button, Card, EmptyState, Input, LoadingState, Section } from '../../shared/components/ui';

type CartItem = {
  stockLevel: StockLevel;
  quantity: number;
};

type SettlementMethod = 'CASH' | 'CARD';
type BenefitMethod = CustomerBenefitMethod;

type ReceiptPayment = {
  label: string;
  amount: number;
};

type CompletedReceipt = {
  receiptNumber: string;
  soldAt: Date;
  employee?: Employee;
  items: CartItem[];
  subtotal: number;
  itbis: number;
  total: number;
  payments: ReceiptPayment[];
};

const settlementMethods: Array<{
  id: SettlementMethod;
  label: string;
  icon: typeof Banknote;
}> = [
  { id: 'CASH', label: 'Efectivo', icon: Banknote },
  { id: 'CARD', label: 'Tarjeta', icon: CreditCard },
];

function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function buildReceiptNumber(): string {
  return `POS-${Date.now()}`;
}

function itemSubtotal(item: CartItem): number {
  return roundCurrency(numberValue(item.stockLevel.product.price) * item.quantity);
}

function itemTax(item: CartItem): number {
  return roundCurrency(itemSubtotal(item) * (numberValue(item.stockLevel.product.taxRate) / 100));
}

function paymentLabel(method: SettlementMethod | BenefitMethod): string {
  const labels: Record<SettlementMethod | BenefitMethod, string> = {
    CASH: 'Efectivo',
    CARD: 'Tarjeta',
    SUBSIDY: 'Subsidio empresarial',
    CREDIT: 'Credito empleado',
  };

  return labels[method];
}

export function PosTerminal({
  token,
  stockLevels,
  companyId,
  isLoading,
  stockError,
}: {
  token: string;
  stockLevels: StockLevel[];
  companyId?: string;
  isLoading?: boolean;
  stockError?: unknown;
}) {
  const queryClient = useQueryClient();
  const [query, setQuery] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [settlementMethod, setSettlementMethod] = useState<SettlementMethod>('CASH');
  const [selectedBenefits, setSelectedBenefits] = useState<BenefitMethod[]>([]);
  const [employeeSearch, setEmployeeSearch] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [lastReceipt, setLastReceipt] = useState<string | null>(null);
  const [completedReceipt, setCompletedReceipt] = useState<CompletedReceipt | null>(null);
  const employee = selectedEmployee;

  const availableStock = useMemo(
    () =>
      stockLevels
        .filter((level) => level.product.isActive && numberValue(level.quantity) > 0)
        .sort((a, b) => a.product.name.localeCompare(b.product.name, 'es')),
    [stockLevels],
  );
  const filteredStock = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    if (!normalized) {
      return availableStock;
    }

    return availableStock.filter((level) => {
      const haystack = `${level.product.name} ${level.product.sku} ${level.product.barcode ?? ''}`.toLowerCase();
      return haystack.includes(normalized);
    });
  }, [availableStock, query]);

  const subtotal = roundCurrency(cart.reduce((total, item) => total + itemSubtotal(item), 0));
  const itbis = roundCurrency(cart.reduce((total, item) => total + itemTax(item), 0));
  const total = roundCurrency(subtotal + itbis);
  const {
    subsidyAmount,
    creditAmount,
    amountToSettle,
  } = calculateCustomerBenefitSettlement({
    total,
    beneficiary: employee,
    selectedBenefits,
    roundCurrency,
  });
  const baseStock = cart[0]?.stockLevel;
  const canCheckout = cart.length > 0 && (!selectedBenefits.length || Boolean(employee));
  const salePayments = useMemo(() => {
    const payments: Array<{ method: 'CASH' | 'CARD' | 'CREDIT' | 'VOUCHER'; amount: string; reference?: string }> = [];

    if (employee && subsidyAmount > 0) {
      payments.push({
        method: 'VOUCHER',
        amount: subsidyAmount.toFixed(2),
        reference: `EMPLOYEE:${employee.employeeNumber};NAME:${employee.fullName};BENEFIT:SUBSIDY`,
      });
    }

    if (employee && creditAmount > 0) {
      payments.push({
        method: 'CREDIT',
        amount: creditAmount.toFixed(2),
        reference: `EMPLOYEE:${employee.employeeNumber};NAME:${employee.fullName};BENEFIT:CREDIT`,
      });
    }

    if (amountToSettle > 0) {
      payments.push({
        method: settlementMethod,
        amount: amountToSettle.toFixed(2),
      });
    }

    return payments;
  }, [amountToSettle, creditAmount, employee, settlementMethod, subsidyAmount]);

  const createSale = useMutation({
    mutationFn: () => {
      if (!baseStock) {
        throw new Error('No hay productos en el carrito.');
      }

      const receiptNumber = buildReceiptNumber();

      return api.createSale(token, {
        branchId: baseStock.branchId,
        warehouseId: baseStock.warehouseId,
        employeeId: employee?.id,
        receiptNumber,
        offlineUuid: `web-pos-${receiptNumber}`,
        lines: cart.map((item) => ({
          productId: item.stockLevel.productId,
          quantity: item.quantity.toString(),
          unitPrice: numberValue(item.stockLevel.product.price).toFixed(2),
          taxRate: numberValue(item.stockLevel.product.taxRate).toFixed(2),
        })),
        payments: salePayments,
      });
    },
    onSuccess: (sale) => {
      setCompletedReceipt({
        receiptNumber: sale.receiptNumber,
        soldAt: new Date(),
        employee: employee ?? undefined,
        items: cart,
        subtotal,
        itbis,
        total,
        payments: salePayments.map((payment) => ({
          label: payment.method === 'VOUCHER' ? paymentLabel('SUBSIDY') : paymentLabel(payment.method),
          amount: numberValue(payment.amount),
        })),
      });
      setLastReceipt(sale.receiptNumber);
      setCart([]);
      setEmployeeSearch('');
      setSelectedEmployee(null);
      setSelectedBenefits([]);
      void queryClient.invalidateQueries({ queryKey: ['sales'] });
      void queryClient.invalidateQueries({ queryKey: ['stockLevels'] });
      void queryClient.invalidateQueries({ queryKey: ['employeeSuggestions'] });
      window.setTimeout(() => window.print(), 200);
    },
  });

  function addToCart(stockLevel: StockLevel) {
    setLastReceipt(null);
    setCart((current) => {
      const existing = current.find((item) => item.stockLevel.id === stockLevel.id);

      if (existing) {
        return current.map((item) =>
          item.stockLevel.id === stockLevel.id
            ? {
                ...item,
                quantity: Math.min(item.quantity + 1, Math.floor(numberValue(stockLevel.quantity))),
              }
            : item,
        );
      }

      return [...current, { stockLevel, quantity: 1 }];
    });
  }

  function changeQuantity(stockLevelId: string, delta: number) {
    setCart((current) =>
      current
        .map((item) => {
          if (item.stockLevel.id !== stockLevelId) {
            return item;
          }

          const nextQuantity = Math.min(
            Math.max(item.quantity + delta, 0),
            Math.floor(numberValue(item.stockLevel.quantity)),
          );

          return { ...item, quantity: nextQuantity };
        })
        .filter((item) => item.quantity > 0),
    );
  }

  function toggleBenefit(benefit: BenefitMethod) {
    if (!employee) {
      return;
    }

    setSelectedBenefits((current) =>
      current.includes(benefit)
        ? current.filter((item) => item !== benefit)
        : [...current, benefit],
    );
  }

  function updateEmployeeSearch(value: string) {
    setEmployeeSearch(value);
    setSelectedEmployee(null);
    setSelectedBenefits([]);
  }

  function selectEmployeeSuggestion(suggestion: Employee) {
    setSelectedEmployee(suggestion);
    setEmployeeSearch(`${suggestion.employeeNumber} - ${suggestion.fullName}`);
    setSelectedBenefits([]);
  }

  function submitSale() {
    if (canCheckout) {
      createSale.mutate();
    }
  }

  return (
    <>
      <div className="grid min-h-[calc(100vh-7rem)] gap-5 xl:grid-cols-[minmax(0,1fr)_440px]">
        <section className="space-y-4">
          <Card className="p-4">
            <label className="relative block">
              <span className="sr-only">Buscar producto</span>
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <Input
                className="h-14 pl-12 text-base"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar por nombre, SKU o codigo de barras"
              />
            </label>
          </Card>

          <Section title="Productos disponibles">
            {stockError ? (
              <EmptyState>No se pudo cargar el inventario para venta.</EmptyState>
            ) : isLoading ? (
              <LoadingState label="Cargando productos de caja" />
            ) : filteredStock.length === 0 ? (
              <EmptyState>No hay productos disponibles para venta.</EmptyState>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                {filteredStock.map((level) => (
                  <button
                    key={level.id}
                    type="button"
                    onClick={() => addToCart(level)}
                    className="panel flex min-h-40 flex-col justify-between p-4 text-left transition hover:border-accent hover:shadow-md"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-950">{level.product.name}</p>
                      <p className="mt-1 text-xs text-slate-500">{level.product.sku}</p>
                    </div>
                    <div className="mt-4 flex items-end justify-between gap-3">
                      <div>
                        <p className="text-lg font-semibold text-slate-950">{money(level.product.price)}</p>
                        <p className="text-xs text-slate-500">
                          Stock {numberValue(level.quantity).toLocaleString('es-DO')}
                        </p>
                      </div>
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--kubo-radius-sm)] bg-accent text-white">
                        <Plus className="h-4 w-4" />
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </Section>
        </section>

        <aside className="space-y-4 xl:sticky xl:top-24 xl:self-start">
          <Section
            title="Venta actual"
            actions={lastReceipt ? <Badge tone="success">Recibo {lastReceipt}</Badge> : null}
          >
            <Card className="overflow-hidden">
              <div className="flex items-start justify-between gap-3 border-b border-line p-4">
                <div>
                  <p className="text-sm font-semibold text-slate-950">
                    {baseStock?.branch.name ?? 'Sucursal pendiente'}
                  </p>
                  <p className="text-xs text-slate-500">{baseStock?.warehouse.name ?? 'Seleccione productos'}</p>
                </div>
                <Badge tone={cart.length > 0 ? 'success' : 'neutral'}>{cart.length} lineas</Badge>
              </div>

              <CustomerBeneficiaryLookup
                token={token}
                companyId={companyId}
                beneficiarySearch={employeeSearch}
                selectedBeneficiary={employee}
                onSearchChange={updateEmployeeSearch}
                onSelectBeneficiary={selectEmployeeSuggestion}
              />

              {cart.length === 0 ? (
                <div className="flex min-h-32 items-center justify-center p-4 text-center text-sm text-slate-500">
                  Toque un producto para iniciar la venta.
                </div>
              ) : (
                <div className="max-h-[34vh] divide-y divide-line overflow-y-auto">
                  {cart.map((item) => (
                    <div key={item.stockLevel.id} className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-medium text-slate-950">{item.stockLevel.product.name}</p>
                          <p className="mt-1 text-xs text-slate-500">{money(item.stockLevel.product.price)} por unidad</p>
                        </div>
                        <button
                          type="button"
                          className="icon-button h-8 w-8"
                          onClick={() => changeQuantity(item.stockLevel.id, -item.quantity)}
                          title="Eliminar linea"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-3">
                        <div className="flex border border-line">
                          <button
                            type="button"
                            className="h-10 w-10 bg-white text-slate-700 hover:bg-slate-100"
                            onClick={() => changeQuantity(item.stockLevel.id, -1)}
                          >
                            <Minus className="mx-auto h-4 w-4" />
                          </button>
                          <div className="flex h-10 min-w-12 items-center justify-center border-x border-line px-3 text-sm font-semibold">
                            {item.quantity}
                          </div>
                          <button
                            type="button"
                            className="h-10 w-10 bg-white text-slate-700 hover:bg-slate-100"
                            onClick={() => changeQuantity(item.stockLevel.id, 1)}
                          >
                            <Plus className="mx-auto h-4 w-4" />
                          </button>
                        </div>
                        <p className="text-sm font-semibold text-slate-950">
                          {money(itemSubtotal(item) + itemTax(item))}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="border-t border-line bg-slate-50 p-4">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Subtotal</span>
                    <span className="numeric font-medium">{money(subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">ITBIS</span>
                    <span className="numeric font-medium">{money(itbis)}</span>
                  </div>
                  {subsidyAmount > 0 ? (
                    <div className="flex justify-between text-emerald-700">
                      <span>Subsidio</span>
                      <span className="numeric font-medium">-{money(subsidyAmount)}</span>
                    </div>
                  ) : null}
                  {creditAmount > 0 ? (
                    <div className="flex justify-between text-sky-700">
                      <span>Credito</span>
                      <span className="numeric font-medium">-{money(creditAmount)}</span>
                    </div>
                  ) : null}
                  <div className="flex items-end justify-between border-t border-line pt-3">
                    <span className="text-sm font-medium text-slate-500">
                      Restante por {paymentLabel(settlementMethod).toLowerCase()}
                    </span>
                    <span className="numeric text-3xl font-semibold text-slate-950">{money(amountToSettle)}</span>
                  </div>
                </div>
              </div>
            </Card>
          </Section>

          <Section title="Pago">
            <Card className="space-y-4 p-4">
              <div className="grid grid-cols-2 gap-2">
                {settlementMethods.map((method) => {
                  const Icon = method.icon;

                  return (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => setSettlementMethod(method.id)}
                      className={clsx(
                        'flex min-h-14 items-center justify-center gap-2 rounded-[var(--kubo-radius-sm)] border text-sm font-medium transition',
                        settlementMethod === method.id
                          ? 'border-accent bg-accent text-white'
                          : 'border-line bg-white text-slate-700 hover:bg-slate-100',
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      {method.label}
                    </button>
                  );
                })}
                <CustomerBenefitSettlementPanel
                  beneficiary={employee}
                  selectedBenefits={selectedBenefits}
                  subsidyAmount={subsidyAmount}
                  creditAmount={creditAmount}
                  amountToSettle={amountToSettle}
                  settlementLabel={paymentLabel(settlementMethod).toLowerCase()}
                  onToggleBenefit={toggleBenefit}
                />
              </div>

              {createSale.error ? (
                <p className="rounded-[var(--kubo-radius-sm)] border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {createSale.error instanceof Error ? createSale.error.message : 'No se pudo registrar la venta.'}
                </p>
              ) : null}

              <Button
                onClick={submitSale}
                disabled={!canCheckout || createSale.isPending}
                icon={<Printer className="h-5 w-5" />}
                variant="success"
                size="touch"
                fullWidth
              >
                Cobrar e imprimir
              </Button>

              <button
                type="button"
                className="h-10 w-full rounded-[var(--kubo-radius-sm)] border border-line bg-white text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={cart.length === 0}
                onClick={() => setCart([])}
              >
                Limpiar carrito
              </button>
            </Card>
          </Section>
        </aside>
      </div>

      <PrintableReceipt receipt={completedReceipt} />
    </>
  );
}

function PrintableReceipt({ receipt }: { receipt: CompletedReceipt | null }) {
  if (!receipt) {
    return null;
  }

  return (
    <div id="print-receipt" className="print-receipt">
      <div className="mb-3 text-center">
        <ReceiptText className="mx-auto mb-2 h-6 w-6" />
        <h1 className="text-base font-semibold">KUBO POS</h1>
        <p>Comprobante de venta</p>
        <p>{receipt.receiptNumber}</p>
        <p>{receipt.soldAt.toLocaleString('es-DO')}</p>
      </div>

      {receipt.employee ? (
        <div className="mb-3 border-y border-slate-300 py-2">
          <p>Empleado: {receipt.employee.fullName}</p>
          <p>Codigo: {receipt.employee.employeeNumber}</p>
        </div>
      ) : null}

      <div className="space-y-2">
        {receipt.items.map((item) => (
          <div key={item.stockLevel.id}>
            <div className="flex justify-between gap-3">
              <span>{item.stockLevel.product.name}</span>
              <span>{money(itemSubtotal(item) + itemTax(item))}</span>
            </div>
            <p>
              {item.quantity} x {money(item.stockLevel.product.price)}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-3 border-t border-slate-300 pt-2">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>{money(receipt.subtotal)}</span>
        </div>
        <div className="flex justify-between">
          <span>ITBIS</span>
          <span>{money(receipt.itbis)}</span>
        </div>
        <div className="flex justify-between font-semibold">
          <span>Total</span>
          <span>{money(receipt.total)}</span>
        </div>
      </div>

      <div className="mt-3 border-t border-slate-300 pt-2">
        {receipt.payments.map((payment) => (
          <div key={payment.label} className="flex justify-between">
            <span>{payment.label}</span>
            <span>{money(payment.amount)}</span>
          </div>
        ))}
      </div>

      <p className="mt-4 text-center">Gracias por su compra</p>
    </div>
  );
}
