import { render } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { useOperationsQuery } from './features/operations/operations.queries';

import App from './app';

vi.mock('./features/operations/operations.queries', () => ({
  useOperationsQuery: vi.fn(),
}));

vi.mocked(useOperationsQuery).mockReturnValue({
  data: [],
  isPending: false,
  isError: false,
  isFetching: false,
  refetch: vi.fn(),
} as unknown as ReturnType<typeof useOperationsQuery>);

describe('App', () => {
  it('should render successfully', () => {
    const { baseElement } = render(
      <BrowserRouter>
        <App />
      </BrowserRouter>,
    );
    expect(baseElement).toBeTruthy();
  });

  it('should render the backoffice dashboard', () => {
    const { getByRole } = render(
      <BrowserRouter>
        <App />
      </BrowserRouter>,
    );
    expect(getByRole('heading', { name: 'Backoffice overview' })).toBeTruthy();
  });
});
