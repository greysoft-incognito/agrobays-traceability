import { CalendarDays } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import type { DictionaryKey } from '@/domain/Dictionary';
import { Button, CheckRow, InputBox, Row, Text } from '@/ui/components';
import { colors, radii } from '@/ui/theme';
import type { FactForm } from './useFactForm';
import { useT } from '@/i18n/language';

/** Draws an input for each dictionary key in the form, picked by the key's value type. */
export function FactFields({ form }: { form: FactForm }) {
  const checks = form.keys.filter((entry) => entry.value_type === 'boolean');
  const fields = form.keys.filter((entry) => entry.value_type !== 'boolean');

  return (
    <View style={{ gap: 16 }}>
      {fields.map((entry) => (
        <Field key={entry.key} entry={entry} form={form} />
      ))}
      {checks.length > 0 ? (
        <View>
          {checks.map((entry, index) => (
            <View key={entry.key}>
              <CheckRow
                label={entry.label}
                checked={form.inputs[entry.key] === true}
                onToggle={() => form.set(entry.key, form.inputs[entry.key] !== true)}
                last={index === checks.length - 1 && !entry.help}
              />
              {entry.help ? (
                <Text variant="caption" style={{ paddingLeft: 40, paddingBottom: 10 }}>
                  {entry.help}
                </Text>
              ) : null}
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

function Field({ entry, form }: { entry: DictionaryKey; form: FactForm }) {
  const value =
    typeof form.inputs[entry.key] === 'string' ? (form.inputs[entry.key] as string) : '';
  const t = useT();
  const error = form.errors[entry.key];

  return (
    <View style={{ gap: 8 }}>
      <Text variant="eyebrow">{entry.label}</Text>
      {entry.value_type === 'enum' ? (
        <Choices entry={entry} value={value} onChange={(next) => form.set(entry.key, next)} />
      ) : (
        <InputBox
          accessibilityLabel={entry.label}
          value={value}
          invalid={!!error}
          onChangeText={(text) => form.set(entry.key, text)}
          keyboardType={
            entry.value_type === 'integer'
              ? 'number-pad'
              : entry.value_type === 'number'
                ? 'decimal-pad'
                : 'default'
          }
          placeholder={entry.value_type === 'date' ? 'YYYY-MM-DD' : undefined}
          suffix={
            entry.value_type === 'date' ? (
              <Button
                compact
                tone="soft"
                icon={CalendarDays}
                label={t.t('forms.today')}
                onPress={() => form.set(entry.key, today())}
              />
            ) : entry.unit ? (
              <Text weight="semibold" color={colors.inkMuted}>
                {entry.unit}
              </Text>
            ) : null
          }
        />
      )}
      {error ? (
        <Text variant="caption" weight="semibold" color={colors.danger}>
          {t.t(`forms.errors.${error}`)}
        </Text>
      ) : entry.help ? (
        <Text variant="caption">{entry.help}</Text>
      ) : null}
    </View>
  );
}

function Choices({
  entry,
  value,
  onChange,
}: {
  entry: DictionaryKey;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Row gap={8} style={{ flexWrap: 'wrap' }}>
      {entry.options.map((option) => {
        const selected = option === value;

        return (
          <Pressable
            key={option}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            onPress={() => onChange(selected ? '' : option)}
            style={({ pressed }) => ({
              minHeight: 44,
              paddingHorizontal: 16,
              justifyContent: 'center',
              borderRadius: radii.pill,
              backgroundColor: selected ? colors.forest : colors.canvas,
              opacity: pressed ? 0.8 : 1,
            })}
          >
            <Text weight="bold" color={selected ? colors.lime : colors.ink}>
              {option.charAt(0).toUpperCase() + option.slice(1)}
            </Text>
          </Pressable>
        );
      })}
    </Row>
  );
}

function today(): string {
  const date = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
