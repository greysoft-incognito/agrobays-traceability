import { router } from 'expo-router';

export function showSaved(title: string, code?: string, detail?: string): void {
  router.replace({
    pathname: '/saved',
    params: { title, ...(code ? { code } : {}), ...(detail ? { detail } : {}) },
  });
}
