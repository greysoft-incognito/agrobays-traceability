import 'server-only';

export const config = {
  apiBaseUrl: process.env.API_BASE_URL ?? 'http://localhost:8000/api/v1',
  useMockApi: (process.env.API_MOCK ?? 'true') === 'true',
  appUrl: process.env.APP_URL ?? 'http://localhost:3000',
  secureCookies: process.env.NODE_ENV === 'production',
};
