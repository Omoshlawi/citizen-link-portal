import { Navigate } from 'react-router-dom';
import { Paper, Stack } from '@mantine/core';
import { CaseCustodyPanel } from '@/features/custody/components';
import { useDashboard } from '@/features/dashboard/navigation/useDashboard';
import {
  AdditionalDetails,
  ContactFooter,
  DocumentImages,
  DocumentInformation,
  ExchangesPanel,
  ExtractionInteractionsPanel,
  LocationInformation,
  ReportDetails,
} from '../components';
import { useCaseDetail } from './DocumentCaseDetail';

/** Sends a deep link to a tab this case doesn't show back to the first tab. */
const FirstTabRedirect = ({ caseId }: { caseId: string }) => {
  const { to } = useDashboard();
  return <Navigate to={to(`cases/${caseId}/document`)} replace />;
};

export const CaseDocumentTab = () => {
  const { reportData, reportType, status } = useCaseDetail();
  return (
    <Paper withBorder p="lg">
      <DocumentInformation
        document={reportData.document!}
        reportType={reportType}
        status={status}
      />
    </Paper>
  );
};

export const CaseImagesTab = () => {
  const { reportData, reportType, status } = useCaseDetail();
  return (
    <Paper withBorder p="lg">
      <DocumentImages document={reportData.document!} reportType={reportType} status={status} />
    </Paper>
  );
};

export const CaseLocationTab = () => {
  const { reportData, reportType, status } = useCaseDetail();
  return (
    <Paper withBorder p="lg">
      <LocationInformation documentCase={reportData} reportType={reportType} status={status} />
    </Paper>
  );
};

export const CaseDetailsTab = () => {
  const { reportData, reportType } = useCaseDetail();
  return (
    <Paper withBorder p="lg">
      <Stack gap="lg">
        <ReportDetails
          lostOrFoundDate={reportData.eventDate}
          createdAt={reportData.createdAt}
          description={reportData.description}
          tags={reportData.tags}
          lostDocumentCase={reportData.lostDocumentCase}
          foundDocumentCase={reportData.foundDocumentCase}
          documentCase={reportData}
        />
        <ContactFooter reportType={reportType} foundDocumentCase={reportData.foundDocumentCase} />
      </Stack>
    </Paper>
  );
};

export const CaseAdditionalTab = () => {
  const { reportData, reportType, status } = useCaseDetail();
  return (
    <Paper withBorder p="lg">
      <AdditionalDetails
        caseId={reportData.id}
        caseNumber={reportData.caseNumber}
        reportType={reportType}
        status={status}
        document={reportData.document}
        lostDocumentCase={reportData.lostDocumentCase}
      />
    </Paper>
  );
};

export const CaseAiProcessingTab = () => {
  const { reportData, showProcessing } = useCaseDetail();
  if (!showProcessing) {
    return <FirstTabRedirect caseId={reportData.id} />;
  }
  return (
    <Paper withBorder p="lg">
      <ExtractionInteractionsPanel extractions={reportData.extractions ?? []} />
    </Paper>
  );
};

export const CaseExchangesTab = () => {
  const { reportData, foundCaseId, showExchanges } = useCaseDetail();
  if (!foundCaseId || !showExchanges) {
    return <FirstTabRedirect caseId={reportData.id} />;
  }
  return <ExchangesPanel foundCaseId={foundCaseId} />;
};

export const CaseCustodyTab = () => {
  const { reportData } = useCaseDetail();
  const foundCase = reportData.foundDocumentCase;
  if (!foundCase) {
    return <FirstTabRedirect caseId={reportData.id} />;
  }
  return <CaseCustodyPanel foundCase={foundCase} />;
};
