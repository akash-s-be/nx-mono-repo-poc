import { sharedRedux } from './shared-redux.js';

describe('sharedRedux', () => {
  it('should work', () => {
    expect(sharedRedux()).toEqual('shared-redux');
  });
});
