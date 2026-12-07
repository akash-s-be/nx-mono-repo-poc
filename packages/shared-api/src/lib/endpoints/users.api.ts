import type { User } from '@org/shared-types';
import { apiClient } from '../client/api-client.js';
import { API_ENDPOINTS } from '../constants/api.constants.js';

export function getUsers(): Promise<User[]> {
  return apiClient<User[]>(API_ENDPOINTS.users);
}
