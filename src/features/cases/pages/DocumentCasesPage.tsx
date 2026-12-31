import { useMemo } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { Link, useSearchParams } from 'react-router-dom';
import { Anchor, Select, Stack, Text, TextInput } from '@mantine/core';
import { DashboardPageHeader, StateFullDataTable, StatusBadge, TablerIcon } from '@/components';
import { useDocumentTypes } from '@/features/admin/hooks/useDocumentTypes';
import { useDashboard } from '@/features/dashboard/navigation/useDashboard';
import { useTableUrlFilters } from '@/hooks/useTableUrlFilters';
import { formatDate } from '@/lib/utils/helpers';
import { useDocumentCases } from '../hooks';
import { DocumentCase, FoundDocumentCaseStatus } from '../types';

const FOUND_STATUS_OPTIONS = [
  { label: 'Draft', value: FoundDocumentCaseStatus.DRAFT },
  { label: 'Submitted', value: FoundDocumentCaseStatus.SUBMITTED },
  { label: 'Verified', value: FoundDocumentCaseStatus.VERIFIED },
  { label: 'Rejected', value: FoundDocumentCaseStatus.REJECTED },
  { label: 'Completed', value: FoundDocumentCaseStatus.COMPLETED },
];

const EXTRACTION_STATUS_OPTIONS = [
  { label: 'Processing: Pending', value: 'PENDING' },
  { label: 'Processing: In Progress', value: 'IN_PROGRESS' },
  { label: 'Processing: Completed', value: 'COMPLETED' },
  { label: 'Processing: Failed', value: 'FAILED' },
];

const DocumentCasesTable = () => {
  const { to } = useDashboard();
  const [searchParams, setSearchParams] = useSearchParams();

  const {
    page,
    pageSize,
    status,
    search,
    searchInput,
    setSearchInput,
    setStatus,
    setPage,
    setPageSize,
  } = useTableUrlFilters();

  const extractionStatus = searchParams.get('extractionStatus');

  const setExtractionStatus = (value: string | null) => {
    setSearchParams(
      (prev) => {
        if (value) {
          prev.set('extractionStatus', value);
        } else {
          prev.delete('extractionStatus');
        }
        prev.set('page', '1');
        return prev;
      },
      { replace: true }
    );
  };

  const documentType = searchParams.get('documentType');

  const setDocumentType = (value: string | null) => {
    setSearchParams(
      (prev) => {
        if (value) {
          prev.set('documentType', value);
        } else {
          prev.delete('documentType');
        }
        prev.set('page', '1');
        return prev;
      },
      { replace: true }
    );
  };

  const documentCasesAsync = useDocumentCases({
    caseType: 'FOUND',
    page,
    limit: pageSize,
    ...(search && { search }),
    ...(status && { status }),
    ...(extractionStatus && { extractionStatus }),
    ...(documentType && { documentType }),
  });

  const { documentTypes } = useDocumentTypes();
  const documentTypeOptions = useMemo(
    () => documentTypes.map((type) => ({ label: type.name, value: type.id })),
    [documentTypes]
  );

  const columns = useMemo<ColumnDef<DocumentCase>[]>(
    () => [
      {
        header: 'Case No.',
        accessorKey: 'caseNumber',
        enableHiding: false,
        cell({ row: { original: documentCase } }) {
          return (
            <Anchor component={Link} to={to(`cases/${documentCase.id}`)} size="sm">
              {documentCase.caseNumber}
            </Anchor>
          );
        },
      },
      {
        header: 'Owner Name',
        accessorKey: 'document.fullName',
        cell: ({ row: { original } }) => original.document?.fullName ?? '—',
      },
      {
        header: 'Reported By',
        id: 'reportedBy',
        cell: ({ row: { original } }) => {
          const user = original.user;
          if (!user) {
            return (
              <Text size="sm" c="dimmed">
                —
              </Text>
            );
          }
          const display =
            (user as any).displayUsername || (user as any).username || user.name || user.email;
          return (
            <Text size="sm" title={user.email}>
              {display}
            </Text>
          );
        },
      },
      {
        header: 'Document Type',
        accessorKey: 'document.type.name',
        cell: ({ row: { original } }) => original.document?.type?.name ?? '—',
      },
      {
        header: 'Found Date',
        accessorKey: 'eventDate',
        cell: ({ row: { original } }) => formatDate(original.eventDate),
      },
      {
        header: 'Status',
        id: 'status',
        cell: ({ row: { original } }) => {
          const caseStatus = original.foundDocumentCase?.status;
          return <StatusBadge status={caseStatus} />;
        },
      },
      {
        header: 'AI Processing',
        id: 'extraction',
        cell: ({ row: { original } }) => {
          const extraction = original.extractions
            ?.slice()
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];
          if (!extraction) {
            return (
              <Text size="sm" c="dimmed">
                —
              </Text>
            );
          }
          const STEP_LABEL: Record<string, string> = {
            VISION: 'Image Scan',
            STRUCTURE: 'Data Reading',
          };
          return (
            <Stack gap={2}>
              <StatusBadge status={extraction.extractionStatus} />
              {extraction.currentStep && (
                <Text size="xs" c="dimmed">
                  {STEP_LABEL[extraction.currentStep] ?? extraction.currentStep}
                </Text>
              )}
            </Stack>
          );
        },
      },
      {
        header: 'Reported',
        accessorKey: 'createdAt',
        cell: ({ row: { original } }) => formatDate(original.createdAt),
      },
    ],
    [to]
  );
  return (
    <StateFullDataTable
      {...documentCasesAsync}
      data={documentCasesAsync.reports}
      columns={columns}
      renderActions={() => (
        <>
          <TextInput
            placeholder="Search cases..."
            leftSection={<TablerIcon name="search" size={14} />}
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            size="xs"
            w={200}
          />
          <Select
            placeholder="Status"
            data={FOUND_STATUS_OPTIONS}
            value={status}
            onChange={setStatus}
            size="xs"
            clearable
            w={140}
          />
          <Select
            placeholder="Document Type"
            data={documentTypeOptions}
            value={documentType}
            onChange={setDocumentType}
            size="xs"
            clearable
            w={160}
            searchable
          />
          <Select
            placeholder="AI Processing"
            data={EXTRACTION_STATUS_OPTIONS}
            value={extractionStatus}
            onChange={setExtractionStatus}
            size="xs"
            clearable
            w={160}
          />
        </>
      )}
      pagination={{
        totalCount: documentCasesAsync.totalCount,
        currentPage: page,
        pageSize,
        onChange: setPage,
        onPageSizeChange: setPageSize,
      }}
    />
  );
};

/** Found documents only: a lost report belongs to no organization. */
const DocumentCasesPage = () => (
  <Stack gap="md">
    <DashboardPageHeader title="Cases" subTitle="Found documents held here" icon="files" />
    <DocumentCasesTable />
  </Stack>
);

export default DocumentCasesPage;
