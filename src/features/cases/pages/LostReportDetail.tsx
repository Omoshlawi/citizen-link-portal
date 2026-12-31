import { Outlet, useParams } from 'react-router-dom';
import { Button, Group, Stack, Text } from '@mantine/core';
import {
  DashboardPageHeader,
  ErrorState,
  RouteTab,
  RouteTabs,
  StatusBadge,
  TablerIcon,
} from '@/components';
import { TablerIconName } from '@/components/TablerIcon';
import { useDashboard } from '@/features/dashboard/navigation/useDashboard';
import { LostReportProgress } from '../components';
import { useLostReport, useRematch } from '../hooks';
import { CaseType, LostDocumentCaseStatus } from '../types';
import { CaseDetailContext } from './DocumentCaseDetail';
import DocumentCaseDetailSkeleton from './DocumentCaseDetailSkeleton';

const TABS: RouteTab[] = [
  { value: 'document', label: 'Document', icon: 'id' },
  { value: 'images', label: 'Images', icon: 'photo' },
  { value: 'location', label: 'Location', icon: 'mapPin' },
  { value: 'details', label: 'Report Details', icon: 'infoCircle' },
  { value: 'additional', label: 'Additional', icon: 'fileText' },
];

/** A citizen's lost report. It stays theirs to change; staff can only look and check for matches. */
const LostReportDetail = () => {
  const { to } = useDashboard();
  const { reportId } = useParams<{ reportId: string }>();
  const { report, isLoading, error } = useLostReport(reportId);
  const { rematch, isMatching } = useRematch(reportId ?? '', CaseType.LOST);

  if (isLoading) {
    return <DocumentCaseDetailSkeleton />;
  }
  if (error || !report) {
    return <ErrorState error={error} message="No report data available" title="Lost Report" />;
  }

  const status = report.lostDocumentCase?.status ?? LostDocumentCaseStatus.SUBMITTED;
  const context: CaseDetailContext = {
    reportData: report,
    reportType: CaseType.LOST,
    status,
    showProcessing: false,
    showExchanges: false,
  };

  return (
    <Stack gap="xl">
      <DashboardPageHeader
        icon={(report.document?.type?.icon || 'id') as TablerIconName}
        title={`Lost ${report.document?.type?.name ?? 'Document'}`}
        subTitle={() => (
          <Group gap="sm">
            <Text size="sm" c="dimmed" ff="monospace">
              {report.caseNumber}
            </Text>
            <StatusBadge status={status} />
            {report.user && (
              <Text size="sm" c="dimmed">
                Reported by {report.user.name}
              </Text>
            )}
          </Group>
        )}
        traiiling={
          status === LostDocumentCaseStatus.SUBMITTED && (
            <Button
              variant="light"
              leftSection={<TablerIcon name="refresh" size={14} />}
              onClick={rematch}
              loading={isMatching}
            >
              Check for Matches
            </Button>
          )
        }
      />
      <LostReportProgress progress={report.progress} />
      <Stack gap="md">
        <RouteTabs basePath={to(`lost-reports/${report.id}`)} tabs={TABS} iconSize={16} />
        <Outlet context={context} />
      </Stack>
    </Stack>
  );
};

export default LostReportDetail;
