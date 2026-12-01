import type { ConfigurationEntry, ConfigurationValues } from '@agrobays/api-client';
import { BellRing, Gauge, Globe, ReceiptText, UserPlus, type LucideIcon } from 'lucide-react';

type BaseField = { key: string; label: string; help: string };

export type SettingField =
  | (BaseField & { kind: 'boolean' })
  | (BaseField & { kind: 'number'; unit?: string; min?: number; max?: number; step?: number })
  | (BaseField & { kind: 'text' | 'email'; placeholder?: string });

export type SettingGroup = {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  fields: SettingField[];
};

/**
 * The platform settings the web app edits, grouped for the settings page. Values live in the
 * API's configurations; keys the API does not send are left off the page.
 */
export class SettingsCatalog {
  static readonly groups: SettingGroup[] = [
    {
      id: 'access',
      title: 'Sign-up and sign-in',
      description: 'Who can create an account and how sign-in codes behave.',
      icon: UserPlus,
      fields: [
        {
          key: 'registration_open',
          kind: 'boolean',
          label: 'Open sign-ups',
          help: 'Let anyone create an account from the sign-up page. When off, only workspace admins can add people.',
        },
        {
          key: 'verify_email',
          kind: 'boolean',
          label: 'Verify email addresses',
          help: 'New accounts must confirm their email with a code before it counts as verified.',
        },
        {
          key: 'verify_phone',
          kind: 'boolean',
          label: 'Verify phone numbers',
          help: 'New accounts must confirm their phone number with a code before it counts as verified.',
        },
        {
          key: 'token_lifespan',
          kind: 'number',
          label: 'Code lifetime',
          help: 'How long a verification or password reset code stays valid.',
          unit: 'seconds',
          min: 30,
        },
      ],
    },
    {
      id: 'limits',
      title: 'Limits',
      description: 'How much one request or one field download may ask of the server.',
      icon: Gauge,
      fields: [
        {
          key: 'field_download_limit',
          kind: 'number',
          label: 'Field download limit',
          help: 'The most origins, and the most batches, a field device downloads at a time.',
          unit: 'records',
          min: 50,
          max: 5000,
        },
        {
          key: 'query_timeout',
          kind: 'number',
          label: 'Query timeout',
          help: 'How long one database query may run for an app request before it is stopped. 0 turns the limit off.',
          unit: 'seconds',
          min: 0,
          max: 300,
        },
      ],
    },
    {
      id: 'operations',
      title: 'Operations alerts',
      description: 'Who hears about it when the hourly health check finds a problem.',
      icon: BellRing,
      fields: [
        {
          key: 'ops_alert_emails',
          kind: 'text',
          label: 'Alert emails',
          help: 'Separate addresses with commas. Each gets an email for every problem found.',
          placeholder: 'ops@example.com, oncall@example.com',
        },
        {
          key: 'ops_alert_phones',
          kind: 'text',
          label: 'Alert phone numbers',
          help: 'Separate numbers with commas and include the country code. Each gets an SMS for the same problems.',
          placeholder: '+2348012345678',
        },
      ],
    },
    {
      id: 'billing',
      title: 'Billing',
      description: 'What a workspace pays for each field device active in a month.',
      icon: ReceiptText,
      fields: [
        {
          key: 'billing_device_rate',
          kind: 'number',
          label: 'Price per active device',
          help: 'Charged for each field device that synced at least once in the month. Leave empty to count devices without pricing them.',
          unit: 'per month',
          min: 0,
          step: 0.01,
        },
        {
          key: 'billing_currency',
          kind: 'text',
          label: 'Currency',
          help: 'Three-letter currency code used on monthly statements.',
          placeholder: 'NGN',
        },
      ],
    },
    {
      id: 'general',
      title: 'General',
      description: 'The name and contact address used in emails and messages.',
      icon: Globe,
      fields: [
        {
          key: 'app_name',
          kind: 'text',
          label: 'App name',
          help: 'Shown in emails, texts and sign-in codes.',
        },
        {
          key: 'app_email',
          kind: 'email',
          label: 'Support email',
          help: 'Where people can write for help.',
          placeholder: 'support@example.com',
        },
      ],
    },
  ];

  static find(id: string): SettingGroup | undefined {
    return SettingsCatalog.groups.find((group) => group.id === id);
  }

  /** The group's fields that the API knows about, with their current values. */
  static valuesFor(group: SettingGroup, entries: ConfigurationEntry[]): ConfigurationValues {
    const byKey = new Map(entries.map((entry) => [entry.key, entry.value]));
    const values: ConfigurationValues = {};

    for (const field of group.fields) {
      if (byKey.has(field.key)) {
        values[field.key] = SettingsCatalog.normalise(field, byKey.get(field.key));
      }
    }

    return values;
  }

  /** Reads the submitted form back into typed values for the fields the page showed. */
  static parse(group: SettingGroup, form: FormData): ConfigurationValues {
    const shown = new Set(form.getAll('shown').map(String));
    const values: ConfigurationValues = {};

    for (const field of group.fields.filter((candidate) => shown.has(candidate.key))) {
      const raw = form.get(field.key);

      if (field.kind === 'boolean') {
        values[field.key] = raw === 'on';
      } else if (field.kind === 'number') {
        values[field.key] = raw === null || raw === '' ? null : Number(raw);
      } else {
        values[field.key] = String(raw ?? '').trim();
      }
    }

    return values;
  }

  private static normalise(field: SettingField, value: unknown): string | number | boolean | null {
    if (value === null || value === undefined) {
      return null;
    }

    if (field.kind === 'boolean') {
      return value === true || value === 1 || value === '1' || value === 'true';
    }

    if (field.kind === 'number') {
      return Number(value);
    }

    return String(value);
  }
}
