'use server';

import { ApiError, type ConfigurationValues } from '@agrobays/api-client';
import { SettingsCatalog } from '@/components/settings/SettingsCatalog';
import { api, guard } from '@/lib/api';

export type SaveSettingsState = {
  status: 'idle' | 'saved' | 'error';
  message: string | null;
  errors: Record<string, string>;
  values: ConfigurationValues;
  /** Changes on every successful save so the form starts clean from the saved values. */
  version: number;
};

export async function saveSettings(
  state: SaveSettingsState,
  form: FormData,
): Promise<SaveSettingsState> {
  const group = SettingsCatalog.find(String(form.get('group') ?? ''));

  if (!group) {
    return {
      ...state,
      status: 'error',
      message: 'This settings group does not exist.',
      errors: {},
    };
  }

  const values = SettingsCatalog.parse(group, form);

  try {
    const entries = await guard((await api()).configurations.save(values));

    return {
      status: 'saved',
      message: 'Settings saved.',
      errors: {},
      values: SettingsCatalog.valuesFor(group, entries),
      version: state.version + 1,
    };
  } catch (error) {
    if (!(error instanceof ApiError)) {
      throw error;
    }

    if (error.isValidation) {
      const errors = Object.fromEntries(
        Object.entries(error.errors).map(([key, messages]) => [key, messages[0] ?? '']),
      );

      return { ...state, values, status: 'error', message: 'Some values need fixing.', errors };
    }

    if (error.isForbidden) {
      return {
        ...state,
        values,
        status: 'error',
        message: 'Only platform admins can change these settings.',
        errors: {},
      };
    }

    return {
      ...state,
      values,
      status: 'error',
      message: 'We could not save. Try again in a moment.',
      errors: {},
    };
  }
}
