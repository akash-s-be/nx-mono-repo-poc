import type { Todo } from '@org/shared-types';
import { apiClient } from '../client/api-client.js';
import { API_ENDPOINTS } from '../constants/api.constants.js';

export interface GetBackofficeTodosParams {
  page?: number;
  limit?: number;
}

export function getBackofficeTodos({
  page = 1,
  limit = 30,
}: GetBackofficeTodosParams = {}): Promise<Todo[]> {
  const params = new URLSearchParams({
    _page: String(page),
    _limit: String(limit),
  });
  return apiClient<Todo[]>(`${API_ENDPOINTS.backofficeTodos}?${params}`);
}
