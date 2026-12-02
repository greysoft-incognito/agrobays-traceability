import type { MessageChannel, MessageTemplate } from '../types';

type Text = { subject: string | null; body: string | null; sms: string | null };

type Definition = Text & { label: string; channels: MessageChannel[]; args: string[] };

const LIMITS: Record<keyof Text, number> = { subject: 150, body: 5000, sms: 320 };

/** The API's config/messages.php, mirrored for the mock. */
const definitions: Record<string, Definition> = {
  'send_code::verify-phone': {
    label: 'Phone sign-in and verification code',
    channels: ['sms'],
    args: ['code', 'duration', 'app_name', 'firstname'],
    subject: null,
    body: null,
    sms: 'Your :app_name code is :code. It expires in :duration. Do not share it.',
  },
  'send_code::verify': {
    label: 'Email verification code',
    channels: ['mail'],
    args: ['firstname', 'code', 'duration', 'label', 'app_name', 'app_url', 'type', 'token'],
    subject: 'Verify your account on :app_name',
    body: [
      'Hello :firstname,',
      'You created an account on **:app_name**. Use the code or the button below to verify your :label.',
      '## :code',
      '[Verify account](:app_url/account/verify/:type?token=:token)',
      "The code expires in :duration. If this wasn't you, you can ignore this email.",
    ].join('\n\n'),
    sms: null,
  },
  'send_code::reset': {
    label: 'Password reset code',
    channels: ['mail', 'sms'],
    args: ['firstname', 'code', 'duration', 'app_name', 'app_url', 'token'],
    subject: 'Reset your :app_name password',
    body: [
      'Hello :firstname,',
      'We received a request to reset the password of your :app_name account. Use the code or the button below.',
      '## :code',
      '[Reset password](:app_url/reset/password?token=:token)',
      "The code expires in :duration. If you didn't ask for this, no action is needed.",
    ].join('\n\n'),
    sms: 'Your :app_name password reset code is :code. It expires in :duration.',
  },
  send_verified: {
    label: 'Account verified welcome',
    channels: ['mail', 'sms'],
    args: ['firstname', 'label', 'app_name', 'app_url'],
    subject: 'Welcome to :app_name',
    body: [
      'Hello :firstname,',
      'Your :app_name account :label is verified. Welcome aboard.',
      '[Get started](:app_url/login)',
    ].join('\n\n'),
    sms: 'Hello :firstname, your :app_name account is verified. Welcome aboard.',
  },
  send_report: {
    label: 'Export ready',
    channels: ['mail'],
    args: ['form_name', 'period', 'link', 'ttl', 'mailto', 'app_name'],
    subject: 'Your :form_name export is ready',
    body: [
      'Your :period export of :form_name is ready.',
      '[Download export](:link)',
      'For your security the link expires in :ttl and works once. Questions? Write to :mailto.',
    ].join('\n\n'),
    sms: null,
  },
};

/** Email and SMS wording as the API keeps it: defaults with an admin's replacements laid over them. */
export class MockMessages {
  private readonly saved = new Map<string, Partial<Text>>();
  private readonly updated = new Map<string, string>();

  has(key: string): boolean {
    return key in definitions;
  }

  all(): MessageTemplate[] {
    return Object.keys(definitions).map((key) => this.get(key));
  }

  get(key: string): MessageTemplate {
    const { label, channels, args, ...defaults } = definitions[key]!;
    const saved = this.saved.get(key) ?? {};
    const fields = Object.keys(saved) as (keyof Text)[];

    return {
      key,
      label,
      channels,
      args,
      subject: saved.subject ?? defaults.subject,
      body: saved.body ?? defaults.body,
      sms: saved.sms ?? defaults.sms,
      custom: fields.length > 0,
      custom_fields: fields,
      defaults,
      updated_at: this.updated.get(key) ?? null,
    };
  }

  problems(changes: Record<string, unknown>): Record<string, string[]> {
    const errors: Record<string, string[]> = {};

    for (const [field, max] of Object.entries(LIMITS)) {
      const value = changes[field];

      if (
        value !== undefined &&
        value !== null &&
        (typeof value !== 'string' || value.length > max)
      ) {
        errors[field] = [`Use at most ${max} characters.`];
      }
    }

    return errors;
  }

  save(key: string, changes: Record<string, unknown>): MessageTemplate {
    const definition = definitions[key]!;
    const saved = { ...(this.saved.get(key) ?? {}) };

    for (const field of Object.keys(LIMITS) as (keyof Text)[]) {
      if (!(field in changes) || definition[field] === null) {
        continue;
      }

      const value = changes[field];

      if (value === null || value === '') {
        delete saved[field];
      } else {
        saved[field] = String(value);
      }
    }

    this.saved.set(key, saved);
    this.updated.set(key, new Date().toISOString());

    return this.get(key);
  }

  reset(key: string): MessageTemplate {
    this.saved.delete(key);
    this.updated.set(key, new Date().toISOString());

    return this.get(key);
  }
}
