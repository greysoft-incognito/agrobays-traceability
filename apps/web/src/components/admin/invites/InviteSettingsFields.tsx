'use client';

import type { Workspace } from '@agrobays/api-client';
import { Building2, CalendarClock } from 'lucide-react';
import { useState } from 'react';
import { accessLevels } from '@/components/access/accessLevels';
import { ChoiceCards } from '@/components/forms/ChoiceCards';
import { SelectField, TextField } from '@/components/forms/Field';
import type { InviteSettingsValues } from '@/app/(app)/admin/invites/actions';

/** Expiry and the optional workspace an invite places people in, with their access level. */
export function InviteSettingsFields({
  values,
  errors,
  workspaces,
  expiryHelp,
}: {
  values: InviteSettingsValues;
  errors: Record<string, string>;
  workspaces: Pick<Workspace, 'id' | 'name'>[];
  expiryHelp: string;
}) {
  const [workspace, setWorkspace] = useState(values.workspace_id);
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="flex flex-col gap-6">

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          name="expires_at"
          label="Valid until"
          type="date"
          min={today}
          defaultValue={values.expires_at}
          help={expiryHelp}
          error={errors.expires_at}
          optional
          icon={<CalendarClock aria-hidden="true" size={18} />}
        />
        <SelectField
          name="workspace_id"
          label="Add them to a workspace"
          placeholder="No workspace yet"
          options={workspaces.map((candidate) => ({ value: candidate.id, label: candidate.name }))}
          defaultValue={values.workspace_id}
          onChange={(event) => setWorkspace(event.target.value)}
          help="Without one they wait until a workspace admin adds them."
          error={errors.workspace_id}
          optional
          icon={<Building2 aria-hidden="true" size={18} />}
        />
      </div>

      {workspace ? (
        <ChoiceCards
          name="access_level"
          legend="Access in that workspace"
          choices={accessLevels}
          defaultValue={values.access_level || 'producer'}
          error={errors.access_level}
        />
      ) : null}
    </div>
  );
}
