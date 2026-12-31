import React from 'react';
import { Button, Group, Menu, Tooltip } from '@mantine/core';
import { launchWorkspace, TablerIcon } from '@/components';
import { useMyPermissions } from '@/features/admin/hooks/useRoleRecords';
import { useDashboardPermissions } from '@/features/dashboard/navigation/useDashboard';
import { useActiveExchange } from '@/features/exchange';
import AnonymizeCaseForm from '../forms/AnonymizeCaseForm';
import RejectFoundDocumentCaseForm from '../forms/RejectFoundDocumentCaseForm';
import ResolveExtractionForm from '../forms/ResolveExtractionForm';
import UpdateCasedetailsForm from '../forms/UpdateCasedetailsForm';
import UpdateDocumentinfoForm from '../forms/UpdateDocumentinfoForm';
import VerifyFoundDocumentCaseForm from '../forms/VerifyFoundDocumentCaseForm';
import { useRematch } from '../hooks';
import {
  CaseType,
  DocumentCase,
  ExtractionStatus,
  FoundCaseSource,
  FoundDocumentCaseStatus,
  LostDocumentCaseStatus,
} from '../types';

interface DocumentCaseActionsProps {
  caseId: string;
  caseNumber: string;
  documentCase: DocumentCase;
  reportType: CaseType;
  status: string;
}

const DocumentCaseActions: React.FC<DocumentCaseActionsProps> = ({
  documentCase,
  reportType,
  status,
}) => {
  const { permissions: platform } = useMyPermissions();
  const { may } = useDashboardPermissions();
  const { rematch, isMatching } = useRematch(documentCase.id, reportType);
  const canUpdate = may('documentCase', 'update');
  const canVerify = may('documentCase', 'verify');
  const canReject = may('documentCase', 'reject');
  const canResolveExtraction = may('documentCase', 'resolveExtraction');
  // Personal data is erased by the platform, not by whoever holds the document
  const canAnonymize = platform.documentCase?.includes('anonymize');

  const latestExtraction = documentCase.extractions
    ?.slice()
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];
  const hasUnresolvedFailure =
    latestExtraction?.extractionStatus === ExtractionStatus.FAILED &&
    !latestExtraction?.resolutionType;
  // Only an in-flight extraction blocks verification server-side. A failed one does not —
  // staff enter the fields by hand and verify as normal.
  const extractionInFlight =
    latestExtraction?.extractionStatus === ExtractionStatus.PENDING ||
    latestExtraction?.extractionStatus === ExtractionStatus.IN_PROGRESS;

  const isSubmitted = status === FoundDocumentCaseStatus.SUBMITTED;
  const isDraft =
    status === FoundDocumentCaseStatus.DRAFT || status === LostDocumentCaseStatus.DRAFT;
  const { hasActiveExchange } = useActiveExchange(
    reportType === 'FOUND' ? documentCase.foundDocumentCase?.id : undefined
  );

  const openVerify = () => {
    const close = launchWorkspace(
      <VerifyFoundDocumentCaseForm documentCase={documentCase} onClose={() => close()} />,
      { title: 'Verify Found Document Case' }
    );
  };

  const openReject = () => {
    const close = launchWorkspace(
      <RejectFoundDocumentCaseForm documentCase={documentCase} onClose={() => close()} />,
      { title: 'Reject Found Document Case' }
    );
  };

  const openAnonymize = () => {
    const close = launchWorkspace(
      <AnonymizeCaseForm documentCase={documentCase} onClose={() => close()} />,
      { title: 'Anonymize Case' }
    );
  };

  // Someone who only looks has nothing in the menu
  if (!canUpdate && !canVerify && !canReject && !canResolveExtraction && !canAnonymize) {
    return null;
  }

  return (
    <Group gap="xs" wrap="nowrap">
      <Menu shadow="md" position="bottom-end">
        <Menu.Target>
          <Button leftSection={<TablerIcon name="dotsVertical" size={14} />} variant="light">
            Actions
          </Button>
        </Menu.Target>
        <Menu.Dropdown>
          <Menu.Label>Actions</Menu.Label>

          {/* What a finder wrote stays theirs; a walk-in is the organization's own record */}
          {canUpdate && documentCase.foundDocumentCase?.source === FoundCaseSource.WALK_IN && (
            <Menu.Item
              leftSection={<TablerIcon name="edit" size={14} />}
              disabled={!isDraft || hasActiveExchange}
              onClick={() => {
                const close = launchWorkspace(
                  <UpdateCasedetailsForm
                    documentCase={documentCase}
                    closeWorkspace={() => close()}
                  />,
                  { title: 'Edit Case Details' }
                );
              }}
            >
              Edit Case Details
            </Menu.Item>
          )}
          {canUpdate && documentCase.document && (
            <Menu.Item
              leftSection={<TablerIcon name="fileText" size={14} />}
              disabled={!(isDraft || isSubmitted) || hasActiveExchange}
              onClick={() => {
                const close = launchWorkspace(
                  <UpdateDocumentinfoForm
                    document={documentCase.document!}
                    closeWorkspace={() => close()}
                  />,
                  { title: 'Edit Document Info' }
                );
              }}
            >
              Edit Document Info
            </Menu.Item>
          )}

          {canResolveExtraction && hasUnresolvedFailure && (
            <>
              <Menu.Divider />
              <Menu.Item
                leftSection={<TablerIcon name="messageCircle" size={14} />}
                color="yellow"
                onClick={() => {
                  const close = launchWorkspace(
                    <ResolveExtractionForm documentCase={documentCase} onClose={() => close()} />,
                    { title: 'Review Document Processing' }
                  );
                }}
              >
                Review Document Processing
              </Menu.Item>
            </>
          )}

          {reportType === 'FOUND' && (canVerify || canReject) && (
            <>
              <Menu.Divider />
              {canVerify && (
                <Tooltip
                  label="Document processing is still running — wait for it to finish, or retry it."
                  disabled={!extractionInFlight}
                  withArrow
                >
                  <Menu.Item
                    leftSection={<TablerIcon name="circleCheck" size={14} />}
                    onClick={openVerify}
                    disabled={!isSubmitted || extractionInFlight}
                    color="civicGreen"
                  >
                    Verify Case
                  </Menu.Item>
                </Tooltip>
              )}
              {canReject && (
                <Menu.Item
                  leftSection={<TablerIcon name="circleX" size={14} />}
                  onClick={openReject}
                  disabled={!isSubmitted}
                  color="red"
                >
                  Reject Case
                </Menu.Item>
              )}
            </>
          )}
          {reportType === 'FOUND' && canVerify && status === FoundDocumentCaseStatus.VERIFIED && (
            <Menu.Item
              leftSection={<TablerIcon name="refresh" size={14} />}
              onClick={rematch}
              disabled={isMatching}
            >
              Check for Matches
            </Menu.Item>
          )}
          {canAnonymize && !documentCase.anonymizedAt && !documentCase.voided && (
            <>
              <Menu.Divider />
              <Menu.Item
                leftSection={<TablerIcon name="shieldOff" size={14} />}
                color="red"
                onClick={openAnonymize}
              >
                Anonymize Case
              </Menu.Item>
            </>
          )}
        </Menu.Dropdown>
      </Menu>
    </Group>
  );
};

export default DocumentCaseActions;
