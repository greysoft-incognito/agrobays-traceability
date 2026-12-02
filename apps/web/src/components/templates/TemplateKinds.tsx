import { SegmentedLinks } from '@agrobays/ui/web';
import Link from 'next/link';
import { routes } from '@/lib/routes';

/** Switches between document and page templates and email and SMS messages. */
export function TemplateKinds({ active }: { active: 'templates' | 'messages' }) {
  return (
    <SegmentedLinks
      label="Template kind"
      link={Link}
      active={active}
      className="w-max"
      segments={[
        { key: 'templates', label: 'Documents and pages', href: routes.templates() },
        { key: 'messages', label: 'Emails and SMS', href: routes.messages() },
      ]}
    />
  );
}
