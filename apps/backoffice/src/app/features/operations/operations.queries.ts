import { getBackofficeTodos } from '@org/shared-api';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import {
  OPERATIONS_PAGE_SIZE,
  OPERATIONS_QUERY_KEY,
} from './operations.constants';

export function useOperationsQuery() {
  return useQuery({
    queryKey: OPERATIONS_QUERY_KEY,
    queryFn: () => getBackofficeTodos(),
  });
}

export function useOperationsInfiniteQuery() {
  return useInfiniteQuery({
    queryKey: [...OPERATIONS_QUERY_KEY, 'infinite'],
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      getBackofficeTodos({ page: pageParam, limit: OPERATIONS_PAGE_SIZE }),
    getNextPageParam: (lastPage, allPages) =>
      lastPage.length === OPERATIONS_PAGE_SIZE
        ? allPages.length + 1
        : undefined,
  });
}
