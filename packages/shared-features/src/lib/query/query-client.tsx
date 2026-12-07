import {
  QueryClient,
  QueryClientProvider,
  type QueryClientConfig,
} from '@tanstack/react-query';
import { useState, type PropsWithChildren } from 'react';

export const DEFAULT_QUERY_CLIENT_CONFIG: QueryClientConfig = {
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
};

export function AppQueryProvider({ children }: PropsWithChildren) {
  const [queryClient] = useState(
    () => new QueryClient(DEFAULT_QUERY_CLIENT_CONFIG),
  );

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
