import React, { useState } from 'react';
import { Loader, Select, SelectProps } from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import { useOrganizations } from '../hooks';

type OrganizationSelectProps = Omit<SelectProps, 'data' | 'value' | 'onChange'> & {
  value: string | null;
  onChange: (organizationId: string | null) => void;
  /** Left out of the list, usually the active organization. */
  excludeId?: string | null;
};

/** Searches the open organizations by name or place. */
export const OrganizationSelect: React.FC<OrganizationSelectProps> = ({
  value,
  onChange,
  excludeId,
  ...props
}) => {
  const [search, setSearch] = useState('');
  const [debounced] = useDebouncedValue(search.trim(), 300);
  const [selected, setSelected] = useState<{ value: string; label: string } | null>(null);
  // Searching for the current selection would narrow the list to it, so only send real queries.
  const query = debounced && debounced !== selected?.label ? debounced : undefined;
  const { organizations, isLoading } = useOrganizations({ search: query, limit: 20 });

  const options = organizations
    .filter(({ id }) => id !== excludeId)
    .map(({ id, name, level1 }) => ({ value: id, label: `${name} · ${level1}` }));
  if (selected && value && !options.some((option) => option.value === value)) {
    options.unshift(selected);
  }

  return (
    <Select
      placeholder="Search by name or place…"
      {...props}
      data={options}
      value={value}
      onChange={(id, option) => {
        setSelected(id ? { value: id, label: option.label } : null);
        onChange(id);
      }}
      searchable
      clearable
      // The server searches more than the label, so don't filter its results again
      filter={({ options: all }) => all}
      searchValue={search}
      onSearchChange={setSearch}
      rightSection={isLoading ? <Loader size="xs" /> : undefined}
      nothingFoundMessage={isLoading ? 'Searching…' : 'No organizations found'}
    />
  );
};
