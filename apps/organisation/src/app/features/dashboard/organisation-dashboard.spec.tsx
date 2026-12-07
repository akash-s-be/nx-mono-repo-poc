import { render } from '@testing-library/react';
import { vi } from 'vitest';
import { useCatalogQuery } from '../catalog/catalog.queries';

import OrganisationDashboard from './organisation-dashboard';

vi.mock('../catalog/catalog.queries', () => ({ useCatalogQuery: vi.fn() }));

describe('OrganisationDashboard', () => {
  it('should render successfully', () => {
    vi.mocked(useCatalogQuery).mockReturnValue({
      data: {
        products: [
          {
            id: 1,
            title: 'Desk lamp',
            description: 'Lamp',
            category: 'home',
            price: 40,
            rating: 4.5,
            stock: 12,
            thumbnail: '',
          },
        ],
        total: 1,
        skip: 0,
        limit: 24,
      },
      isPending: false,
      isError: false,
      isFetching: false,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useCatalogQuery>);
    const { getByText } = render(<OrganisationDashboard />);
    expect(getByText('Desk lamp')).toBeTruthy();
  });
});
