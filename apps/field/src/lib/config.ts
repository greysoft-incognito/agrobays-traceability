const traceUrl = process.env.EXPO_PUBLIC_TRACE_URL?.replace(/\/$/, '') ?? '';
const apiUrl = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '') ?? '';

export const config = {
  apiUrl,
  /** The in-app demo server: asked for explicitly, or a dev run with no API URL. Release builds without a URL fail to build. */
  useMockApi: process.env.EXPO_PUBLIC_API_MODE === 'mock' || (apiUrl === '' && __DEV__),
  /** Public crate lookup base; labels encode `${traceUrl}/{code}` when set, else the bare code. */
  traceUrl,
  syncBatchSize: 50,
  syncIntervalMs: 60_000,
  offlineGraceDays: 14,
} as const;
