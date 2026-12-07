import { render } from '@testing-library/react';
import { vi } from 'vitest';
import { usePostsQuery } from '../query/data.queries';

import PostsScreen from './posts-screen';

vi.mock('../query/data.queries', () => ({ usePostsQuery: vi.fn() }));

describe('PostsScreen', () => {
  it('should render successfully', () => {
    vi.mocked(usePostsQuery).mockReturnValue({
      data: [],
      isPending: false,
      isError: false,
      isFetching: false,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof usePostsQuery>);
    const { baseElement } = render(<PostsScreen />);
    expect(baseElement).toBeTruthy();
  });
});
