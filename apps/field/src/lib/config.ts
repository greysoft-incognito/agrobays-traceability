const traceUrl = process.env.EXPO_PUBLIC_TRACE_URL?.replace(/\/$/, '') ?? '';
const apiUrl = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '') ?? '';

export const config = {
  apiUrl,
  /** Without an API URL the app runs against the in-app demo server. */
  useMockApi: apiUrl === '' || process.env.EXPO_PUBLIC_API_MODE === 'mock',
  /** Public crate lookup base; labels encode `${traceUrl}/{code}` when set, else the bare code. */
  traceUrl,
  syncBatchSize: 50,
  syncIntervalMs: 60_000,
  offlineGraceDays: 14,
} as const;
