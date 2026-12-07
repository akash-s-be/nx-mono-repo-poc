import { render } from '@testing-library/react';
import { vi } from 'vitest';
import { useUsersQuery } from '../query/data.queries';

import UsersScreen from './users-screen';

vi.mock('../query/data.queries', () => ({ useUsersQuery: vi.fn() }));

describe('UsersScreen', () => {
  it('should render successfully', () => {
    vi.mocked(useUsersQuery).mockReturnValue({
      data: [],
      isPending: false,
      isError: false,
      isFetching: false,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useUsersQuery>);
    const { baseElement } = render(<UsersScreen />);
    expect(baseElement).toBeTruthy();
  });
});
