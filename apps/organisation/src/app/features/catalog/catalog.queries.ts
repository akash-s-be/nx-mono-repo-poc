import { getOrganisationProducts } from '@org/shared-api';
import { useQuery } from '@tanstack/react-query';
import { CATALOG_QUERY_KEY } from './catalog.constants';

export function useCatalogQuery() {
  return useQuery({
    queryKey: CATALOG_QUERY_KEY,
    queryFn: getOrganisationProducts,
  });
}
