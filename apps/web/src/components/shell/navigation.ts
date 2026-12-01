import {
  FileText,
  GitBranch,
  Layers,
  LayoutGrid,
  Lock,
  MapPin,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

export const navigation: { section: string; items: NavItem[] }[] = [
  {
    section: 'Operations',
    items: [
      { href: '/', label: 'Command center', icon: LayoutGrid },
      { href: '/genealogy', label: 'Batch genealogy', icon: GitBranch },
      { href: '/registry', label: 'Actors and origins', icon: MapPin },
    ],
  },
  {
    section: 'Compliance',
    items: [
      { href: '/validation', label: 'Validation', icon: ShieldCheck },
      { href: '/documents', label: 'Documents', icon: FileText },
      { href: '/profiles', label: 'Destination profiles', icon: Layers },
    ],
  },
  {
    section: 'Admin',
    items: [{ href: '/access', label: 'Access and workspace', icon: Lock }],
  },
];
