import type { ContentTemplate, PublicTemplate } from '../types';

type FieldDefinition = { label: string; kind: 'text' | 'image'; max?: number; default: string | null };

type Definition = {
  label: string;
  description: string;
  public: boolean;
  args: string[];
  fields: Record<string, FieldDefinition>;
};

const APP_NAME = 'Agrobays Traceability';

/** The API's config/content-templates.php, mirrored for the mock. */
const definitions: Record<string, Definition> = {
  certificate: {
    label: 'Document PDF',
    description: 'The header, footer and logo printed on every issued certificate and package PDF.',
    public: false,
    args: ['workspace', 'app_name'],
    fields: {
      issuer: { label: 'Issuer line', kind: 'text', max: 120, default: ':workspace' },
      footer: {
        label: 'Footer',
        kind: 'text',
        max: 300,
        default: 'Generated from the traceability record. The content hash covers the JSON package of this document.',
      },
      verify_label: { label: 'Verify link heading', kind: 'text', max: 60, default: 'Verify' },
      logo: { label: 'Logo', kind: 'image', default: null },
    },
  },
  crate_page: {
    label: 'Public crate page',
    description: 'What shoppers read when they look up a crate code from the label.',
    public: true,
    args: ['app_name'],
    fields: {
      traced_badge: { label: 'Badge for a fully traced crate', kind: 'text', max: 40, default: 'Traced to source' },
      partly_traced_badge: { label: 'Badge for a partly traced crate', kind: 'text', max: 40, default: 'Partly traced' },
      journey_heading: { label: 'Journey heading', kind: 'text', max: 60, default: 'Its journey' },
      privacy_named: {
        label: 'Privacy note when the farm is named',
        kind: 'text',
        max: 300,
        default: "The farm's name is shown because the farm agreed to it. Personal details of farmers and buyers are never shown here.",
      },
      privacy_pseudonymous: {
        label: 'Privacy note when the farm is not named',
        kind: 'text',
        max: 300,
        default: 'Farms are shown by pseudonym. Personal details of farmers and buyers are never shown here.',
      },
      missing_title: { label: 'Unknown code heading', kind: 'text', max: 80, default: 'We could not find this crate' },
      missing_message: {
        label: 'Unknown code message',
        kind: 'text',
        max: 300,
        default: 'Check the code on the label. Codes look like AB-2291.',
      },
    },
  },
};

/** Content templates as the API keeps them: defaults with an admin's replacements and images laid over them. */
export class MockTemplates {
  private readonly texts = new Map<string, Record<string, string>>();
  private readonly images = new Map<string, { bytes: ArrayBuffer; type: string }>();
  private readonly updated = new Map<string, string>();

  has(key: string): boolean {
    return key in definitions;
  }

  all(): ContentTemplate[] {
    return Object.keys(definitions).map((key) => this.get(key));
  }

  get(key: string): ContentTemplate {
    const definition = definitions[key]!;
    const texts = this.texts.get(key) ?? {};

    return {
      key,
      label: definition.label,
      description: definition.description,
      public: definition.public,
      args: definition.args,
      fields: Object.entries(definition.fields).map(([name, field]) => ({
        name,
        label: field.label,
        kind: field.kind,
        max: field.max ?? null,
        default: field.kind === 'text' ? field.default : null,
        value: field.kind === 'text' ? (texts[name] ?? field.default) : null,
        custom: field.kind === 'text' ? name in texts : this.images.has(`${key}.${name}`),
        image_url: field.kind === 'image' && this.images.has(`${key}.${name}`) ? `/api/v1/admin/templates/${key}/images/${name}` : null,
      })),
      updated_at: this.updated.get(key) ?? null,
    };
  }

  /** Field problems for a text update, keyed as the API reports them. */
  problems(key: string, fields: Record<string, unknown>): Record<string, string[]> {
    const errors: Record<string, string[]> = {};

    for (const [name, value] of Object.entries(fields)) {
      const field = definitions[key]!.fields[name];

      if (field?.kind === 'text' && value !== null && (typeof value !== 'string' || value.length > (field.max ?? 1000))) {
        errors[`fields.${name}`] = [`Use at most ${field.max ?? 1000} characters.`];
      }
    }

    return errors;
  }

  saveText(key: string, fields: Record<string, unknown>): ContentTemplate {
    const texts = { ...(this.texts.get(key) ?? {}) };

    for (const [name, value] of Object.entries(fields)) {
      if (definitions[key]!.fields[name]?.kind !== 'text') {
        continue;
      }

      if (value === null || value === '') {
        delete texts[name];
      } else {
        texts[name] = String(value);
      }
    }

    this.texts.set(key, texts);
    this.touch(key);

    return this.get(key);
  }

  reset(key: string): ContentTemplate {
    this.texts.delete(key);

    for (const name of Object.keys(definitions[key]!.fields)) {
      this.images.delete(`${key}.${name}`);
    }

    this.touch(key);

    return this.get(key);
  }

  isImageField(key: string, field: string): boolean {
    return definitions[key]?.fields[field]?.kind === 'image';
  }

  saveImage(key: string, field: string, bytes: ArrayBuffer, type: string): ContentTemplate {
    this.images.set(`${key}.${field}`, { bytes, type });
    this.touch(key);

    return this.get(key);
  }

  removeImage(key: string, field: string): ContentTemplate {
    this.images.delete(`${key}.${field}`);
    this.touch(key);

    return this.get(key);
  }

  image(key: string, field: string): { bytes: ArrayBuffer; type: string } | null {
    return this.images.get(`${key}.${field}`) ?? null;
  }

  /** A public template's text with placeholders filled in. */
  publicText(key: string): PublicTemplate | null {
    if (!definitions[key]?.public) {
      return null;
    }

    return Object.fromEntries(
      this.get(key)
        .fields.filter((field) => field.kind === 'text')
        .map((field) => [field.name, (field.value ?? '').replaceAll(':app_name', APP_NAME)]),
    );
  }

  private touch(key: string): void {
    this.updated.set(key, new Date().toISOString());
  }
}
