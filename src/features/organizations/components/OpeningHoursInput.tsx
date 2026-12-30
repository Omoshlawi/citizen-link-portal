import React from 'react';
import { ActionIcon, Button, Group, Input, Stack, Text } from '@mantine/core';
import { TimeInput } from '@mantine/dates';
import { TablerIcon } from '@/components';
import { DAYS, OpeningHours, Period } from '../utils/openingHours';

type OpeningHoursInputProps = {
  value: string[];
  onChange: (periods: string[]) => void;
  error?: string;
};

// A time input can't hold 24:00, which is how a day that runs to midnight ends.
const toInput = (time: string) => (time === '24:00' ? '00:00' : time);
const fromClosing = (time: string) => (time === '00:00' ? '24:00' : time);

/** Hours for each day of the week. More than one period leaves a break between them. */
export const OpeningHoursInput: React.FC<OpeningHoursInputProps> = ({ value, onChange, error }) => {
  const periods = OpeningHours.parse(value);
  const save = (next: Period[]) => onChange(OpeningHours.format(next));
  const change = (index: number, times: Partial<Period>) =>
    save(periods.map((period, i) => (i === index ? { ...period, ...times } : period)));

  return (
    <Input.Wrapper error={error}>
      <Stack gap="xs" mb={error ? 4 : 0}>
        {DAYS.map(({ key, label }) => {
          const own = periods
            .map((period, index) => ({ ...period, index }))
            .filter(({ day }) => day === key);
          return (
            <Group key={key} align="flex-start" gap="sm" wrap="nowrap">
              <Text size="sm" w={92} pt={5}>
                {label}
              </Text>
              <Stack gap={4} flex={1}>
                {own.length === 0 && (
                  <Text size="sm" c="dimmed" pt={5}>
                    Closed
                  </Text>
                )}
                {own.map(({ index, open, close }) => (
                  <Group key={index} gap={6} wrap="nowrap">
                    <TimeInput
                      size="xs"
                      aria-label={`${label} opens`}
                      value={open}
                      onChange={(e) => change(index, { open: e.currentTarget.value })}
                    />
                    <Text size="xs" c="dimmed">
                      to
                    </Text>
                    <TimeInput
                      size="xs"
                      aria-label={`${label} closes`}
                      value={toInput(close)}
                      onChange={(e) => change(index, { close: fromClosing(e.currentTarget.value) })}
                    />
                    <ActionIcon
                      variant="subtle"
                      color="gray"
                      size="sm"
                      aria-label={`Remove ${label} hours`}
                      onClick={() => save(periods.filter((_, i) => i !== index))}
                    >
                      <TablerIcon name="x" size={14} />
                    </ActionIcon>
                  </Group>
                ))}
              </Stack>
              <Button
                size="compact-xs"
                variant="subtle"
                mt={4}
                onClick={() =>
                  save([
                    ...periods,
                    own.length
                      ? { day: key, open: '', close: '' }
                      : { day: key, open: '08:00', close: '17:00' },
                  ])
                }
              >
                Add hours
              </Button>
            </Group>
          );
        })}
      </Stack>
    </Input.Wrapper>
  );
};
