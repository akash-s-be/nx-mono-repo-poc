import { render } from '@testing-library/react';

import OrgSharedFeatures from './shared-features';

describe('OrgSharedFeatures', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<OrgSharedFeatures />);
    expect(baseElement).toBeTruthy();
  });
});
