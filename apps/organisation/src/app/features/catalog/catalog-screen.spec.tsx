import { render } from '@testing-library/react';
import { vi } from 'vitest';
import { useCatalogQuery } from './catalog.queries';

import CatalogScreen from './catalog-screen';

vi.mock('./catalog.queries', () => ({ useCatalogQuery: vi.fn() }));

describe('CatalogScreen', () => {
  it('should render successfully', () => {
    vi.mocked(useCatalogQuery).mockReturnValue({
      data: { products: [], total: 0, skip: 0, limit: 24 },
      isPending: false,
      isError: false,
      isFetching: false,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useCatalogQuery>);
    const { getByRole } = render(<CatalogScreen />);
    expect(getByRole('heading', { name: 'Product catalog' })).toBeTruthy();
  });
});
