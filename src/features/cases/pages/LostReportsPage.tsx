import { FormEvent, useState } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { Link, useSearchParams } from 'react-router-dom';
import { Anchor, Badge, Button, Group, Paper, Select, Stack, Text, TextInput } from '@mantine/core';
import { DashboardPageHeader, StateFullDataTable, TablerIcon } from '@/components';
import { useDocumentTypes } from '@/features/admin/hooks/useDocumentTypes';
import { useDashboard } from '@/features/dashboard/navigation/useDashboard';
import { formatDate } from '@/lib/utils/helpers';
import { LOST_REPORT_STAGE } from '../components/LostReportProgress';
import { useLostReportSearch } from '../hooks';
import { LostReport } from '../types';

/** Words without a digit are a name, and names repeat. */
const isName = (search: string) => !/\d/.test(search);

/**
 * Finds a citizen's lost report for someone who calls or visits. Shows nothing until a search:
 * these reports belong to the people who made them.
 */
const LostReportsPage = () => {
  const { to } = useDashboard();
  const [params, setParams] = useSearchParams();
  const searched = params.get('search');
  const searchedType = params.get('documentType');
  const [search, setSearch] = useState(searched ?? '');
  const [documentType, setDocumentType] = useState(searchedType);
  const [errors, setErrors] = useState<{ search?: string; documentType?: string }>({});
  const { documentTypes } = useDocumentTypes();
  const { reports, isLoading, error } = useLostReportSearch(searched, searchedType);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const value = search.trim();
    const problems = {
      search: value.length < 3 ? 'Enter at least 3 characters' : undefined,
      documentType: value && isName(value) && !documentType ? 'Needed with a name' : undefined,
    };
    setErrors(problems);
    if (!problems.search && !problems.documentType) {
      setParams({ search: value, ...(documentType && { documentType }) });
    }
  };

  const columns: ColumnDef<LostReport>[] = [
    {
      header: 'Case No.',
      accessorKey: 'caseNumber',
      cell: ({ row: { original } }) => (
        <Anchor component={Link} to={to(`lost-reports/${original.id}`)} size="sm">
          {original.caseNumber}
        </Anchor>
      ),
    },
    { header: 'Name', id: 'name', accessorFn: ({ document }) => document?.fullName ?? '—' },
    { header: 'Document', id: 'type', accessorFn: ({ document }) => document?.type?.name ?? '—' },
    {
      header: 'Number',
      id: 'number',
      accessorFn: ({ document }) => document?.documentNumber ?? '—',
    },
    { header: 'Reported by', id: 'user', accessorFn: ({ user }) => user?.name ?? '—' },
    { header: 'Reported', id: 'createdAt', accessorFn: ({ createdAt }) => formatDate(createdAt) },
    {
      header: 'Where it stands',
      id: 'progress',
      cell: ({
        row: {
          original: { progress },
        },
      }) => (
        <>
          <Badge size="sm" variant="light" color={LOST_REPORT_STAGE[progress.stage].color}>
            {LOST_REPORT_STAGE[progress.stage].label}
          </Badge>
          {progress.heldBy && (
            <Text size="xs" c="dimmed">
              at {progress.heldBy.name}
            </Text>
          )}
        </>
      ),
    },
  ];

  return (
    <Stack gap="md">
      <DashboardPageHeader
        title="Lost Reports"
        subTitle="Find the report of someone who calls or visits"
        icon="fileSearch"
      />
      <Paper withBorder p="md">
        <form onSubmit={handleSubmit} noValidate>
          <Stack gap="xs">
            <Group align="flex-start" gap="sm">
              <TextInput
                flex={1}
                miw={240}
                label="Number or name"
                placeholder="Case number, document number, or full name"
                leftSection={<TablerIcon name="search" size={14} />}
                value={search}
                onChange={(e) => setSearch(e.currentTarget.value)}
                error={errors.search}
              />
              <Select
                w={220}
                label="Document type"
                placeholder="Any"
                data={documentTypes.map(({ id, name }) => ({ value: id, label: name }))}
                value={documentType}
                onChange={setDocumentType}
                error={errors.documentType}
                searchable
                clearable
              />
              <Button type="submit" mt={25} loading={isLoading}>
                Search
              </Button>
            </Group>
            <Text size="xs" c="dimmed">
              Enter the whole number, or the full name as it is on the document with its type.
              Searches are recorded.
            </Text>
          </Stack>
        </form>
      </Paper>
      {searched && (
        <StateFullDataTable
          data={reports}
          isLoading={isLoading}
          error={error}
          columns={columns}
          nothingFoundMessage="No lost report has exactly these details. Check the spelling, or try the document number."
        />
      )}
    </Stack>
  );
};

export default LostReportsPage;
