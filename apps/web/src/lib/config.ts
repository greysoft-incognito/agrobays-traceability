import 'server-only';

export const config = {
  apiBaseUrl: process.env.API_BASE_URL ?? 'http://localhost:8000/api/v1',
  /** The mock answers any demo login, so a production build only uses it when API_MOCK=true is set. */
  useMockApi: (process.env.API_MOCK ?? String(process.env.NODE_ENV !== 'production')) === 'true',
  appUrl: process.env.APP_URL ?? 'http://localhost:3000',
  secureCookies: process.env.NODE_ENV === 'production',
};
