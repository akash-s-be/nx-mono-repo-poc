export const API_CONFIG = {
  baseUrl: 'https://jsonplaceholder.typicode.com',
  dummyJsonBaseUrl: 'https://dummyjson.com',
  timeoutMs: 10_000,
} as const;

export const API_ENDPOINTS = {
  users: '/users',
  posts: '/posts',
  backofficeTodos: '/todos',
  organisationProducts:
    '/products?limit=24&select=title,description,category,price,rating,stock,thumbnail',
} as const;
