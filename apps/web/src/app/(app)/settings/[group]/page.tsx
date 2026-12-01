import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { SettingsCatalog } from '@/components/settings/SettingsCatalog';
import { SettingsSkeleton, SettingsView } from '@/components/settings/SettingsView';

export async function generateMetadata({
  params,
}: PageProps<'/settings/[group]'>): Promise<Metadata> {
  const group = SettingsCatalog.find((await params).group);

  return { title: group ? `${group.title} settings` : 'Settings' };
}

export default function SettingsGroupPage({ params }: PageProps<'/settings/[group]'>) {
  return (
    <Suspense fallback={<SettingsSkeleton />}>
      <SettingsGroup params={params} />
    </Suspense>
  );
}

async function SettingsGroup({ params }: Pick<PageProps<'/settings/[group]'>, 'params'>) {
  const group = SettingsCatalog.find((await params).group);

  if (!group) {
    notFound();
  }

  return <SettingsView group={group} mobile="form" />;
}
