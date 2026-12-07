import { getPosts, getUsers } from '@org/shared-api';
import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from './query-keys';

export function useUsersQuery() {
  return useQuery({ queryKey: QUERY_KEYS.users, queryFn: getUsers });
}

export function usePostsQuery() {
  return useQuery({ queryKey: QUERY_KEYS.posts, queryFn: getPosts });
}
