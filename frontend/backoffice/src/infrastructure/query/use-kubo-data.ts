import { useQueries, useQuery } from '@tanstack/react-query';

import { api } from '../api/api';

export function useProtectedData(token?: string, options: { includeAdminData?: boolean } = {}) {
  const enabled = Boolean(token);
  const includeAdminData = enabled && Boolean(options.includeAdminData);

  const [
    tenants,
    companies,
    branches,
    categories,
    products,
    stockLevels,
    customers,
    suppliers,
    sales,
    cashSessions,
    supplierInvoices,
  ] = useQueries({
    queries: [
      { queryKey: ['tenants'], queryFn: () => api.tenants(token!), enabled: includeAdminData },
      { queryKey: ['companies'], queryFn: () => api.companies(token!), enabled: includeAdminData },
      { queryKey: ['branches'], queryFn: () => api.branches(token!), enabled: includeAdminData },
      { queryKey: ['categories'], queryFn: () => api.categories(token!), enabled: includeAdminData },
      { queryKey: ['products'], queryFn: () => api.products(token!), enabled: includeAdminData },
      { queryKey: ['stockLevels'], queryFn: () => api.stockLevels(token!), enabled },
      { queryKey: ['customers'], queryFn: () => api.customers(token!), enabled: includeAdminData },
      { queryKey: ['suppliers'], queryFn: () => api.suppliers(token!), enabled: includeAdminData },
      { queryKey: ['sales'], queryFn: () => api.sales(token!), enabled: includeAdminData },
      { queryKey: ['cashSessions'], queryFn: () => api.cashSessions(token!), enabled: includeAdminData },
      {
        queryKey: ['supplierInvoices'],
        queryFn: () => api.supplierInvoices(token!),
        enabled: includeAdminData,
      },
    ],
  });

  const companyId = companies.data?.[0]?.id;
  const ncfSequences = useQuery({
    queryKey: ['ncfSequences', companyId],
    queryFn: () => api.ncfSequences(token!, companyId!),
    enabled: includeAdminData && Boolean(companyId),
  });
  const readiness = useQuery({
    queryKey: ['readiness'],
    queryFn: api.readiness,
    refetchInterval: 30_000,
  });

  return {
    tenants,
    companies,
    branches,
    categories,
    products,
    stockLevels,
    customers,
    suppliers,
    sales,
    cashSessions,
    supplierInvoices,
    ncfSequences,
    readiness,
    isLoading:
      tenants.isLoading ||
      companies.isLoading ||
      branches.isLoading ||
      categories.isLoading ||
      products.isLoading ||
      stockLevels.isLoading,
  };
}
