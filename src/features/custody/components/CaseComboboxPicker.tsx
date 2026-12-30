import React from 'react';
import { Combobox, Group, Input, Pill, PillsInput, Text, useCombobox } from '@mantine/core';
import { CustodyDocument } from '../types';

interface CaseComboboxPickerProps {
  selectedIds: string[];
  labels: Record<string, string>;
  options: CustodyDocument[];
  isLoading: boolean;
  search: string;
  error?: string;
  disabled?: boolean;
  onSearchChange: (value: string) => void;
  onAdd: (foundCaseId: string, label: string) => void;
  onRemove: (foundCaseId: string) => void;
  placeholder?: string;
}

export const CaseComboboxPicker: React.FC<CaseComboboxPickerProps> = ({
  selectedIds,
  labels,
  options,
  isLoading,
  search,
  error,
  disabled,
  onSearchChange,
  onAdd,
  onRemove,
  placeholder = 'Search by case number…',
}) => {
  const combobox = useCombobox({ onDropdownClose: () => combobox.resetSelectedOption() });

  return (
    <Input.Wrapper label="Documents" required error={error}>
      <Combobox
        store={combobox}
        onOptionSubmit={(val) => {
          const option = options.find((o) => o.foundCaseId === val);
          if (option) {
            onAdd(val, `${option.caseNumber} · ${option.documentType ?? 'Document'}`);
            combobox.closeDropdown();
          }
        }}
      >
        <Combobox.DropdownTarget>
          <PillsInput
            onClick={() => !disabled && combobox.openDropdown()}
            error={!!error}
            disabled={disabled}
          >
            <Pill.Group>
              {selectedIds.map((id) => (
                <Pill key={id} withRemoveButton onRemove={() => onRemove(id)}>
                  {labels[id] ?? id}
                </Pill>
              ))}
              <Combobox.EventsTarget>
                <PillsInput.Field
                  placeholder={placeholder}
                  value={search}
                  disabled={disabled}
                  onChange={(e) => {
                    if (!disabled) {
                      onSearchChange(e.currentTarget.value);
                      combobox.openDropdown();
                    }
                  }}
                  onFocus={() => !disabled && combobox.openDropdown()}
                  onBlur={() => combobox.closeDropdown()}
                />
              </Combobox.EventsTarget>
            </Pill.Group>
          </PillsInput>
        </Combobox.DropdownTarget>

        <Combobox.Dropdown>
          <Combobox.Options>
            {isLoading ? (
              <Combobox.Empty>Searching…</Combobox.Empty>
            ) : options.length === 0 ? (
              <Combobox.Empty>No matching documents</Combobox.Empty>
            ) : (
              options.map((option) => (
                <Combobox.Option key={option.foundCaseId} value={option.foundCaseId}>
                  <Group gap="xs" wrap="nowrap">
                    <Text size="sm" fw={500}>
                      {option.caseNumber}
                    </Text>
                    <Text size="xs" c="dimmed">
                      {option.documentType ?? '—'}
                    </Text>
                  </Group>
                </Combobox.Option>
              ))
            )}
          </Combobox.Options>
        </Combobox.Dropdown>
      </Combobox>
    </Input.Wrapper>
  );
};
