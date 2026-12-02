'use client';

import type { TemplateField } from '@agrobays/api-client';
import { buttonClasses } from '@agrobays/ui/web';
import { ImageOff, Trash2, Upload } from 'lucide-react';
import { useActionState } from 'react';
import {
  removeTemplateImage,
  uploadTemplateImage,
  type ImageState,
} from '@/app/(app)/admin/templates/actions';
import { FileField } from '@/components/forms/FileField';
import { FormAlert } from '@/components/forms/Field';
import { SubmitButton } from '@/components/forms/SubmitButton';
import { routes } from '@/lib/routes';

/** An image field: the saved image or the default's absence, an upload, and a way to remove it. */
export function ImageFieldForm({
  templateKey,
  field,
  version,
}: {
  templateKey: string;
  field: TemplateField;
  version: string | null;
}) {
  const [state, action] = useActionState<ImageState, FormData>(uploadTemplateImage, {
    status: 'idle',
    message: null,
  });

  return (
    <div className="flex flex-col gap-4 rounded-2xl bg-canvas p-4 sm:flex-row sm:items-start">
      <div className="flex size-28 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-surface">
        {field.custom ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={routes.templateImage(templateKey, field.name, version)}
            alt={`${field.label} in use`}
            className="size-full object-contain p-2"
          />
        ) : (
          <span className="flex flex-col items-center gap-1 text-center text-xs text-muted">
            <ImageOff aria-hidden="true" size={22} />
            None
          </span>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-3">
        {state.message ? (
          <FormAlert tone={state.status === 'done' ? 'success' : 'error'}>
            {state.message}
          </FormAlert>
        ) : null}
        <form action={action} className="flex flex-col gap-3">
          <input type="hidden" name="template" value={templateKey} />
          <input type="hidden" name="field" value={field.name} />
          <FileField
            key={`${state.status}-${version}`}
            name="image"
            optional={false}
            label={field.label}
            accept="image/jpeg,image/png,image/webp"
            prompt="Choose an image"
            hint="JPEG, PNG or WebP up to 2 MB"
            help="Printed at up to 600 px wide."
          />
          <div className="flex flex-wrap gap-2">
            <SubmitButton
              pendingLabel="Uploading"
              className="h-10 px-4 text-sm"
              icon={<Upload aria-hidden="true" size={16} className="text-lime" />}
            >
              {field.custom ? 'Replace image' : 'Upload image'}
            </SubmitButton>
            {field.custom ? (
              <button
                type="submit"
                formAction={removeTemplateImage}
                formNoValidate
                className={buttonClasses('soft', 'h-10 px-4 text-sm')}
              >
                <Trash2 aria-hidden="true" size={16} />
                Remove image
              </button>
            ) : null}
          </div>
        </form>
      </div>
    </div>
  );
}
