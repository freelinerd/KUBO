export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000/api/v1';

export type LoginRequest = {
  tenantSlug: string;
  email: string;
  password: string;
};

export type UserSession = {
  id: string;
  email: string;
  fullName: string;
  tenantId: string;
  roles: string[];
};

export type LoginResponse = {
  accessToken: string;
  user: UserSession;
};

export type Tenant = {
  id: string;
  name: string;
  slug: string;
  status: string;
  createdAt: string;
};

export type Company = {
  id: string;
  tenantId: string;
  legalName: string;
  tradeName?: string | null;
  rnc: string;
};

export type Branch = {
  id: string;
  companyId: string;
  name: string;
  code: string;
  status: string;
  company?: Company;
};

export type Category = {
  id: string;
  tenantId: string;
  name: string;
  slug: string;
  description?: string | null;
};

export type Product = {
  id: string;
  tenantId: string;
  categoryId?: string | null;
  sku: string;
  barcode?: string | null;
  name: string;
  description?: string | null;
  type: string;
  unit: string;
  cost: string;
  price: string;
  taxRate: string;
  isActive: boolean;
  category?: Category | null;
};

export type StockLevel = {
  id: string;
  branchId: string;
  warehouseId: string;
  productId: string;
  quantity: string;
  minQuantity: string;
  updatedAt: string;
  product: Product;
  branch: Branch;
  warehouse: {
    id: string;
    branchId: string;
    name: string;
    code: string;
  };
};

export type Customer = {
  id: string;
  companyId: string;
  name: string;
  rnc?: string | null;
  email?: string | null;
};

export type Supplier = Customer;

export type Sale = {
  id: string;
  receiptNumber: string;
  status: string;
  soldAt: string;
  subtotal: string;
  itbisTotal: string;
  total: string;
  customer?: Customer | null;
  employee?: Employee | null;
  lines: Array<{
    id: string;
    productId: string;
    quantity: string;
    unitPrice: string;
    total: string;
    product: Product;
  }>;
  payments: Array<{
    id: string;
    method: string;
    amount: string;
  }>;
};

export type CashSession = {
  id: string;
  status: string;
  openedAt: string;
  openingAmount: string;
  expectedCash: string;
  countedCash?: string | null;
  difference?: string | null;
  branch: Branch;
  posDevice: {
    id: string;
    displayName: string;
    platform: string;
  };
};

export type SupplierInvoice = {
  id: string;
  invoiceDate: string;
  subtotal: string;
  itbisTotal: string;
  total: string;
  supplier: Supplier;
  lines: Array<{
    id: string;
    description: string;
    quantity: string;
    total: string;
  }>;
};

export type NcfSequence = {
  id: string;
  companyId: string;
  documentType: string;
  prefix: string;
  nextNumber: number;
  endNumber: number;
  isActive: boolean;
};

export type Employee = {
  id: string;
  companyId: string;
  employeeNumber: string;
  fullName: string;
  department?: string | null;
  subsidyBalance: string;
  creditBalance: string;
  isActive: boolean;
};

export type Readiness = {
  status: 'ok' | 'degraded';
  checks: {
    database: 'ok' | 'error';
    redis: 'ok' | 'error';
  };
};

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

type RequestOptions = {
  token?: string;
  body?: unknown;
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
};

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: options.method ?? (options.body ? 'POST' : 'GET'),
    headers: {
      'content-type': 'application/json',
      ...(options.token ? { authorization: `Bearer ${options.token}` } : {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const text = await response.text();
  const payload = text ? (JSON.parse(text) as unknown) : null;

  if (!response.ok) {
    const message =
      payload && typeof payload === 'object' && 'message' in payload
        ? String((payload as { message: unknown }).message)
        : `Request failed with status ${response.status}`;

    throw new ApiError(message, response.status);
  }

  return payload as T;
}

export const api = {
  login: (body: LoginRequest) => request<LoginResponse>('/auth/login', { body }),
  readiness: () => request<Readiness>('/health/ready'),
  tenants: (token: string) => request<Tenant[]>('/organizations/tenants', { token }),
  companies: (token: string) => request<Company[]>('/organizations/companies', { token }),
  branches: (token: string) => request<Branch[]>('/organizations/branches', { token }),
  categories: (token: string) => request<Category[]>('/catalog/categories', { token }),
  products: (token: string) => request<Product[]>('/catalog/products', { token }),
  stockLevels: (token: string) => request<StockLevel[]>('/inventory/stock-levels', { token }),
  customers: (token: string) => request<Customer[]>('/parties/customers', { token }),
  suppliers: (token: string) => request<Supplier[]>('/parties/suppliers', { token }),
  sales: (token: string) => request<Sale[]>('/sales', { token }),
  cashSessions: (token: string) => request<CashSession[]>('/cash/sessions', { token }),
  supplierInvoices: (token: string) =>
    request<SupplierInvoice[]>('/purchases/supplier-invoices', { token }),
  ncfSequences: (token: string, companyId: string) =>
    request<NcfSequence[]>(`/fiscal/ncf-sequences?companyId=${encodeURIComponent(companyId)}`, {
      token,
    }),
  lookupEmployee: (token: string, companyId: string, query: string) =>
    request<Employee>(
      `/workforce/employees/lookup?companyId=${encodeURIComponent(companyId)}&query=${encodeURIComponent(query)}`,
      { token },
    ),
  searchEmployees: (token: string, companyId: string, query: string) =>
    request<Employee[]>(
      `/workforce/employees/search?companyId=${encodeURIComponent(companyId)}&query=${encodeURIComponent(query)}`,
      { token },
    ),
  createProduct: (token: string, body: unknown) =>
    request<Product>('/catalog/products', { token, body }),
  createSale: (token: string, body: unknown) => request<Sale>('/sales', { token, body }),
  createOcrJob: (token: string, body: unknown) => request('/ocr/jobs', { token, body }),
};
