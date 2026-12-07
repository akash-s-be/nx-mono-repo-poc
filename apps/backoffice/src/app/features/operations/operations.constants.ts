export const OPERATIONS_QUERY_KEY = [
  'backoffice',
  'operations',
  'todos',
] as const;
export const OPERATIONS_FILTERS = ['all', 'open', 'completed'] as const;
export const OPERATIONS_PAGE_SIZE = 10;
export type OperationsFilter = (typeof OPERATIONS_FILTERS)[number];
