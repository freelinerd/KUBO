import { useState } from 'react';
import type { FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { PackagePlus } from 'lucide-react';

import { Badge, Button, EmptyState, Section, SegmentedTabs, Table } from '../../shared/components/ui';
import type { StockLevel } from '../../infrastructure/api/api';
import { api } from '../../infrastructure/api/api';
import { dateTime, money, numberValue, percent } from '../../shared/lib/format';
import type { useProtectedData } from '../../infrastructure/query/use-kubo-data';

type ProductsInventoryTab = 'products' | 'stock' | 'purchases';
type PurchasesTab = 'invoices' | 'import' | 'telegram';

type ProductsInventoryViewProps = {
  token: string;
  data: ReturnType<typeof useProtectedData>;
};

export function ProductsInventoryView({ token, data }: ProductsInventoryViewProps) {
  const [tab, setTab] = useState<ProductsInventoryTab>('products');
  const stockLevels = data.stockLevels.data ?? [];

  return (
    <div className="space-y-5">
      <SegmentedTabs
        value={tab}
        options={[
          { id: 'products', label: 'Productos' },
          { id: 'stock', label: 'Inventario' },
          { id: 'purchases', label: 'Compras' },
        ]}
        onChange={setTab}
      />
      {tab === 'products' ? <CatalogView token={token} data={data} /> : null}
      {tab === 'stock' ? <InventoryView stockLevels={stockLevels} /> : null}
      {tab === 'purchases' ? <PurchasesView data={data} /> : null}
    </div>
  );
}

function CatalogView({ token, data }: { token: string; data: ReturnType<typeof useProtectedData> }) {
  const products = data.products.data ?? [];
  const categories = data.categories.data ?? [];

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
      <Section title="Productos">
        {products.length === 0 ? (
          <EmptyState>No hay productos.</EmptyState>
        ) : (
          <Table
            headers={['SKU', 'Nombre', 'Categoria', 'Precio', 'ITBIS', 'Estado']}
            rows={products.map((product) => [
              product.sku,
              product.name,
              product.category?.name ?? '-',
              money(product.price),
              percent(product.taxRate),
              <Badge key={product.id} tone={product.isActive ? 'success' : 'neutral'}>{product.isActive ? 'Activo' : 'Inactivo'}</Badge>,
            ])}
          />
        )}
      </Section>
      <QuickProductForm token={token} categories={categories} tenantId={data.tenants.data?.[0]?.id} />
    </div>
  );
}

function QuickProductForm({
  token,
  categories,
  tenantId,
}: {
  token: string;
  categories: Array<{ id: string; name: string }>;
  tenantId?: string;
}) {
  const queryClient = useQueryClient();
  const [name, setName] = useState('Producto Backoffice');
  const [sku, setSku] = useState(`BO-${Date.now().toString().slice(-5)}`);
  const [price, setPrice] = useState('250.00');
  const [categoryId, setCategoryId] = useState('');
  const createProduct = useMutation({
    mutationFn: () =>
      api.createProduct(token, {
        tenantId,
        categoryId: categoryId || undefined,
        sku,
        name,
        price,
        cost: '0',
        taxRate: '18',
        type: 'GOOD',
        unit: 'UND',
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['products'] });
      setSku(`BO-${Date.now().toString().slice(-5)}`);
    },
  });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    createProduct.mutate();
  }

  return (
    <Section
      title="Nuevo producto"
      actions={createProduct.isSuccess ? <Badge tone="success">Guardado</Badge> : null}
    >
      <form className="panel space-y-3 p-4" onSubmit={submit}>
        <label className="block space-y-2">
          <span className="label">Nombre</span>
          <input className="control" value={name} onChange={(event) => setName(event.target.value)} />
        </label>
        <label className="block space-y-2">
          <span className="label">SKU</span>
          <input className="control" value={sku} onChange={(event) => setSku(event.target.value)} />
        </label>
        <label className="block space-y-2">
          <span className="label">Categoria</span>
          <select className="control" value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
            <option value="">Sin categoria</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block space-y-2">
          <span className="label">Precio</span>
          <input className="control" value={price} onChange={(event) => setPrice(event.target.value)} />
        </label>
        <Button type="submit" disabled={!tenantId || createProduct.isPending} icon={<PackagePlus className="h-4 w-4" />}>
          Crear
        </Button>
      </form>
    </Section>
  );
}

function InventoryView({ stockLevels }: { stockLevels: StockLevel[] }) {
  return (
    <Section title="Existencias por almacen">
      {stockLevels.length === 0 ? (
        <EmptyState>No hay existencias registradas.</EmptyState>
      ) : (
        <Table
          headers={['Producto', 'Almacen', 'Sucursal', 'Cantidad', 'Minimo', 'Actualizado']}
          rows={stockLevels.map((level) => [
            level.product.name,
            level.warehouse.name,
            level.branch.name,
            numberValue(level.quantity).toLocaleString('es-DO'),
            numberValue(level.minQuantity).toLocaleString('es-DO'),
            dateTime(level.updatedAt),
          ])}
        />
      )}
    </Section>
  );
}

function PurchasesView({ data }: { data: ReturnType<typeof useProtectedData> }) {
  const invoices = data.supplierInvoices.data ?? [];
  const [tab, setTab] = useState<PurchasesTab>('invoices');
  const [selectedFileName, setSelectedFileName] = useState('');

  return (
    <div className="space-y-5">
      <SegmentedTabs
        value={tab}
        options={[
          { id: 'invoices', label: 'Facturas' },
          { id: 'import', label: 'Importar Excel' },
          { id: 'telegram', label: 'Telegram' },
        ]}
        onChange={setTab}
      />

      {tab === 'invoices' ? (
        <Section title="Facturas de proveedor">
          {invoices.length === 0 ? (
            <EmptyState>No hay facturas de proveedor registradas.</EmptyState>
          ) : (
            <Table
              headers={['Proveedor', 'Fecha', 'Lineas', 'ITBIS', 'Total']}
              rows={invoices.map((invoice) => [
                invoice.supplier.name,
                dateTime(invoice.invoiceDate),
                invoice.lines.length,
                money(invoice.itbisTotal),
                money(invoice.total),
              ])}
            />
          )}
        </Section>
      ) : null}

      {tab === 'import' ? (
        <Section title="Importar factura de compra">
          <div className="panel space-y-4 p-4">
            <label className="block space-y-2">
              <span className="label">Archivo Excel</span>
              <input
                className="control h-auto py-2"
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={(event) => setSelectedFileName(event.target.files?.[0]?.name ?? '')}
              />
            </label>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="border border-line p-3">
                <p className="label">Archivo</p>
                <p className="mt-2 text-sm font-medium text-slate-800">{selectedFileName || 'Pendiente'}</p>
              </div>
              <div className="border border-line p-3">
                <p className="label">Estado</p>
                <p className="mt-2 text-sm font-medium text-slate-800">{selectedFileName ? 'Listo para procesar' : 'Sin archivo'}</p>
              </div>
              <div className="border border-line p-3">
                <p className="label">Inventario</p>
                <p className="mt-2 text-sm font-medium text-slate-800">Pendiente</p>
              </div>
            </div>
            <Button variant="secondary" disabled={!selectedFileName}>
              Validar importacion
            </Button>
          </div>
        </Section>
      ) : null}

      {tab === 'telegram' ? (
        <Section title="Bandeja Telegram">
          {invoices.length === 0 ? (
            <EmptyState>No hay facturas pendientes desde Telegram.</EmptyState>
          ) : (
            <Table
              headers={['Proveedor', 'Fecha', 'Estado', 'Total']}
              rows={invoices.map((invoice) => [
                invoice.supplier.name,
                dateTime(invoice.invoiceDate),
                'Registrada',
                money(invoice.total),
              ])}
            />
          )}
        </Section>
      ) : null}
    </div>
  );
}
