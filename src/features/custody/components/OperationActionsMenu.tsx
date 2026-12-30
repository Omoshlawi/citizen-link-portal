import React from 'react';
import { ActionIcon, Menu, Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import { showNotification } from '@mantine/notifications';
import { TablerIcon } from '@/components';
import { launchWorkspace } from '@/components/Workspace';
import { useOrganizationPermissions } from '@/features/organization-context/hooks';
import { authClient, handleApiErrors } from '@/lib/api';
import AddItemsForm from '../forms/AddItemsForm';
import OperationReasonForm from '../forms/OperationReasonForm';
import {
  approveOperation,
  executeOperation,
  submitOperation,
  useDocumentOperationTypes,
} from '../hooks/useCustody';
import { DocumentOperation, DocumentOperationStatus } from '../types';
import { OPERATION_ACTION } from '../utils/operationLabels';

/** What this person can do next with an operation. Nothing is shown when that is nothing. */
export const OperationActionsMenu: React.FC<{ operation: DocumentOperation }> = ({ operation }) => {
  const { data: session } = authClient.useSession();
  const { mayHandle } = useOrganizationPermissions();
  const { operationTypes } = useDocumentOperationTypes({ limit: 50 });

  const { status, operationType, operationNumber } = operation;
  const isDraft = status === DocumentOperationStatus.DRAFT;
  const isSubmitted = status === DocumentOperationStatus.SUBMITTED;
  const isApproved = status === DocumentOperationStatus.APPROVED;

  const action = OPERATION_ACTION[operationType.code];
  const mayRun = Boolean(action && mayHandle(action));
  const mayApprove = isSubmitted && mayHandle('approve');
  // The person who started it can't also approve it
  const isOwn = operation.createdBy.id === session?.user?.id;
  const needsApproval =
    operationTypes.find(({ id }) => id === operationType.id)?.isHighPrivilege ?? true;

  if (!(isDraft || isSubmitted || isApproved) || !(mayRun || mayApprove)) {
    return null;
  }

  const confirm = (
    title: string,
    explain: string,
    label: string,
    run: (id: string) => Promise<unknown>
  ) =>
    modals.openConfirmModal({
      title: `${title}: ${operationNumber}`,
      children: <Text size="sm">{explain}</Text>,
      labels: { confirm: label, cancel: 'Go back' },
      onConfirm: async () => {
        try {
          await run(operation.id);
          showNotification({ title: 'Done', message: operationNumber, color: 'teal' });
        } catch (error) {
          showNotification({
            title: 'That did not work',
            message: handleApiErrors(error).detail,
            color: 'red',
          });
        }
      },
    });

  const openAddItems = () => {
    const close = launchWorkspace(<AddItemsForm operation={operation} onClose={() => close()} />, {
      title: `Add documents to ${operationNumber}`,
    });
  };

  const openReason = (kind: 'reject' | 'cancel', title: string) => {
    const close = launchWorkspace(
      <OperationReasonForm operation={operation} kind={kind} onClose={() => close()} />,
      { title: `${title} ${operationNumber}` }
    );
  };

  return (
    <Menu position="bottom-end" width={200}>
      <Menu.Target>
        <ActionIcon variant="subtle" size="sm" aria-label="Operation actions">
          <TablerIcon name="dots" size={14} stroke={1.5} />
        </ActionIcon>
      </Menu.Target>
      <Menu.Dropdown>
        {mayRun && isDraft && (
          <Menu.Item leftSection={<TablerIcon name="filePlus" size={14} />} onClick={openAddItems}>
            Add documents
          </Menu.Item>
        )}
        {mayRun && isDraft && needsApproval && (
          <Menu.Item
            leftSection={<TablerIcon name="send" size={14} />}
            onClick={() =>
              confirm(
                'Send for approval',
                'A colleague who can approve must agree before it is carried out.',
                'Send',
                submitOperation
              )
            }
          >
            Send for approval
          </Menu.Item>
        )}
        {mayRun && (isApproved || (isDraft && !needsApproval)) && (
          <Menu.Item
            leftSection={<TablerIcon name="bolt" size={14} />}
            onClick={() =>
              confirm(
                'Carry out',
                `${operationType.name} will be recorded for every document still on it.`,
                'Carry out',
                executeOperation
              )
            }
          >
            Carry out
          </Menu.Item>
        )}
        {mayApprove && !isOwn && (
          <Menu.Item
            leftSection={<TablerIcon name="check" size={14} />}
            color="teal"
            onClick={() =>
              confirm('Approve', 'It can then be carried out.', 'Approve', approveOperation)
            }
          >
            Approve
          </Menu.Item>
        )}
        {mayApprove && isOwn && (
          <Menu.Item leftSection={<TablerIcon name="clock" size={14} />} disabled>
            Waiting for a colleague to approve
          </Menu.Item>
        )}
        {mayApprove && (
          <Menu.Item
            leftSection={<TablerIcon name="arrowBackUp" size={14} />}
            color="orange"
            onClick={() => openReason('reject', 'Send back')}
          >
            Send back
          </Menu.Item>
        )}
        {mayRun && (
          <Menu.Item
            leftSection={<TablerIcon name="ban" size={14} />}
            color="red"
            onClick={() => openReason('cancel', 'Cancel')}
          >
            Cancel operation
          </Menu.Item>
        )}
      </Menu.Dropdown>
    </Menu>
  );
};
