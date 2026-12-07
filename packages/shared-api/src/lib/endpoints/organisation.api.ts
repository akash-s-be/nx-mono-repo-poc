import type { ProductsResponse } from '@org/shared-types';
import { requestClient } from '../client/api-client.js';
import { API_CONFIG, API_ENDPOINTS } from '../constants/api.constants.js';

export function getOrganisationProducts(): Promise<ProductsResponse> {
  return requestClient<ProductsResponse>(
    `${API_CONFIG.dummyJsonBaseUrl}${API_ENDPOINTS.organisationProducts}`,
  );
}
