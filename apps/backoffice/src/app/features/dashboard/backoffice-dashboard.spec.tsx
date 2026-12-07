import { render } from '@testing-library/react';
import { vi } from 'vitest';
import { useOperationsQuery } from '../operations/operations.queries';

import BackofficeDashboard from './backoffice-dashboard';

vi.mock('../operations/operations.queries', () => ({
  useOperationsQuery: vi.fn(),
}));

describe('BackofficeDashboard', () => {
  it('should render successfully', () => {
    vi.mocked(useOperationsQuery).mockReturnValue({
      data: [
        { id: 1, userId: 7, title: 'Review access request', completed: true },
      ],
      isPending: false,
      isError: false,
      isFetching: false,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useOperationsQuery>);
    const { getByText } = render(<BackofficeDashboard />);
    expect(getByText('Review access request')).toBeTruthy();
  });
});
