import {
  Building2,
  FilePenLine,
  FileText,
  GitBranch,
  Layers,
  LayoutGrid,
  Lock,
  MapPin,
  ReceiptText,
  Send,
  Settings,
  TicketPlus,
  SlidersHorizontal,
  ShieldCheck,
  TriangleAlert,
  type LucideIcon,
} from 'lucide-react';

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Shown only to members who may validate batches. */
  staffOnly?: boolean;
  /** Shown only to platform admins. */
  platformOnly?: boolean;
  /** Shown only to the workspace's client admins. */
  clientAdminOnly?: boolean;
};

export const navigation: { section: string; items: NavItem[] }[] = [
  {
    section: 'Operations',
    items: [
      { href: '/', label: 'Command center', icon: LayoutGrid },
      { href: '/genealogy', label: 'Batch genealogy', icon: GitBranch },
      { href: '/registry', label: 'Actors and origins', icon: MapPin },
      { href: '/review', label: 'Flagged events', icon: TriangleAlert, staffOnly: true },
    ],
  },
  {
    section: 'Compliance',
    items: [
      { href: '/validation', label: 'Validation', icon: ShieldCheck, staffOnly: true },
      { href: '/documents', label: 'Documents', icon: FileText },
      { href: '/submissions', label: 'Filings', icon: Send, staffOnly: true },
      { href: '/profiles', label: 'Destination profiles', icon: Layers },
    ],
  },
  {
    section: 'Admin',
    items: [
      { href: '/access', label: 'Access and workspace', icon: Lock, staffOnly: true },
      { href: '/workspace', label: 'Workspace setup', icon: SlidersHorizontal, staffOnly: true },
      { href: '/usage', label: 'Usage and billing', icon: ReceiptText, clientAdminOnly: true },
      { href: '/admin/workspaces', label: 'Workspaces', icon: Building2, platformOnly: true },
      { href: '/admin/invites', label: 'Invites', icon: TicketPlus, platformOnly: true },
      { href: '/admin/templates', label: 'Templates', icon: FilePenLine, platformOnly: true },
      { href: '/settings', label: 'Settings', icon: Settings, platformOnly: true },
    ],
  },
];
