import { render } from '@testing-library/react';
import { afterEach, vi } from 'vitest';
import { useOperationsInfiniteQuery } from './operations.queries';

import OperationsScreen from './operations-screen';

vi.mock('./operations.queries', () => ({
  useOperationsInfiniteQuery: vi.fn(),
}));

describe('OperationsScreen', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('should render successfully', () => {
    vi.mocked(useOperationsInfiniteQuery).mockReturnValue({
      data: { pages: [[]], pageParams: [1] },
      isPending: false,
      isError: false,
      isFetching: false,
      isRefetching: false,
      isFetchingNextPage: false,
      hasNextPage: false,
      fetchNextPage: vi.fn(),
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useOperationsInfiniteQuery>);
    const { getByRole } = render(<OperationsScreen />);
    expect(getByRole('heading', { name: 'Operations queue' })).toBeTruthy();
  });

  it('fetches the next page when the load sentinel enters the viewport', () => {
    const fetchNextPage = vi.fn();
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(
          callback: (entries: Array<{ isIntersecting: boolean }>) => void,
        ) {
          callback([{ isIntersecting: true }]);
        }
        observe = vi.fn();
        disconnect = vi.fn();
        unobserve = vi.fn();
        takeRecords() {
          return [];
        }
        readonly root = null;
        readonly rootMargin = '';
        readonly thresholds = [];
      },
    );
    vi.mocked(useOperationsInfiniteQuery).mockReturnValue({
      data: { pages: [[]], pageParams: [1] },
      isPending: false,
      isError: false,
      isFetching: false,
      isRefetching: false,
      isFetchingNextPage: false,
      hasNextPage: true,
      fetchNextPage,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useOperationsInfiniteQuery>);

    render(<OperationsScreen />);
    expect(fetchNextPage).toHaveBeenCalledOnce();
  });
});
