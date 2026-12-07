import type { Post } from '@org/shared-types';
import { apiClient } from '../client/api-client.js';
import { API_ENDPOINTS } from '../constants/api.constants.js';

export function getPosts(): Promise<Post[]> {
  return apiClient<Post[]>(API_ENDPOINTS.posts);
}
