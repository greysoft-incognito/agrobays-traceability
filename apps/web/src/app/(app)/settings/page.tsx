import type { Metadata } from 'next';
import { Suspense } from 'react';
import { SettingsCatalog } from '@/components/settings/SettingsCatalog';
import { SettingsSkeleton, SettingsView } from '@/components/settings/SettingsView';

export const metadata: Metadata = { title: 'Settings' };

export default function SettingsPage() {
  return (
    <Suspense fallback={<SettingsSkeleton />}>
      <SettingsView group={SettingsCatalog.groups[0]!} mobile="list" />
    </Suspense>
  );
}
