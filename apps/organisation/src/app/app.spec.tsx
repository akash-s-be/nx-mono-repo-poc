import { render } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { useCatalogQuery } from './features/catalog/catalog.queries';

import App from './app';

vi.mock('./features/catalog/catalog.queries', () => ({
  useCatalogQuery: vi.fn(),
}));

vi.mocked(useCatalogQuery).mockReturnValue({
  data: { products: [], total: 0, skip: 0, limit: 24 },
  isPending: false,
  isError: false,
  isFetching: false,
  refetch: vi.fn(),
} as unknown as ReturnType<typeof useCatalogQuery>);

describe('App', () => {
  it('should render successfully', () => {
    const { baseElement } = render(
      <BrowserRouter>
        <App />
      </BrowserRouter>,
    );
    expect(baseElement).toBeTruthy();
  });

  it('should render the organisation dashboard', () => {
    const { getByRole } = render(
      <BrowserRouter>
        <App />
      </BrowserRouter>,
    );
    expect(
      getByRole('heading', { name: 'Organisation overview' }),
    ).toBeTruthy();
  });
});
