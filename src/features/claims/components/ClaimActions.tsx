import { FC } from 'react';
import { Button, Group, Menu } from '@mantine/core';
import { launchWorkspace, TablerIcon } from '@/components';
import { useDashboardPermissions } from '@/features/dashboard/navigation/useDashboard';
import {
  RejectClaimForm,
  RejectReviewForm,
  ReviewClaimForm,
  VerifyClaimForm,
  VerifyReviewForm,
} from '../forms';
import { Claim, ClaimStatus } from '../types';

type ClaimActionsProps = {
  claim: Claim;
};

const ClaimActions: FC<ClaimActionsProps> = ({ claim }) => {
  const { may } = useDashboardPermissions();

  const handleReject = () => {
    const dismiss = launchWorkspace(<RejectClaimForm claim={claim} onClose={() => dismiss()} />, {
      title: 'Reject Claim',
    });
  };
  const handleVerify = () => {
    const dismiss = launchWorkspace(<VerifyClaimForm claim={claim} onClose={() => dismiss()} />, {
      title: 'Verify Claim',
    });
  };
  const handleReview = () => {
    const dismiss = launchWorkspace(<ReviewClaimForm claim={claim} onClose={() => dismiss()} />, {
      title: 'Review Claim',
    });
  };
  const handleApproveReviewedClaim = () => {
    const dismiss = launchWorkspace(<VerifyReviewForm claim={claim} onClose={() => dismiss()} />, {
      title: 'Approve Claim',
    });
  };
  const handleRejectReviewedClaim = () => {
    const dismiss = launchWorkspace(<RejectReviewForm claim={claim} onClose={() => dismiss()} />, {
      title: 'Reject Claim',
    });
  };
  const verifyableStatuses: ClaimStatus[] = [ClaimStatus.PENDING, ClaimStatus.REJECTED];
  const rejectableStatuses: ClaimStatus[] = [ClaimStatus.PENDING, ClaimStatus.VERIFIED];
  const disputeStatuses: ClaimStatus[] = [ClaimStatus.DISPUTED, ClaimStatus.UNDER_REVIEW];

  const hasActions =
    (verifyableStatuses.includes(claim.status) && may('claim', 'verify')) ||
    (rejectableStatuses.includes(claim.status) && may('claim', 'reject')) ||
    (disputeStatuses.includes(claim.status) && may('claim', 'review-dispute'));
  if (!hasActions) {
    return null;
  }

  return (
    <Group gap="xs" wrap="nowrap">
      <Menu shadow="md" width={200}>
        <Menu.Target>
          <Button
            variant="light"
            aria-label="Actions"
            leftSection={
              <TablerIcon
                name="dotsVertical"
                style={{ width: '70%', height: '70%' }}
                stroke={1.5}
              />
            }
          >
            Actions
          </Button>
        </Menu.Target>
        <Menu.Dropdown>
          <Menu.Label>Actions</Menu.Label>
          <Menu.Divider />
          {claim.status === ClaimStatus.DISPUTED && may('claim', 'review-dispute') && (
            <Menu.Item
              leftSection={<TablerIcon name="check" size={14} />}
              onClick={handleReview}
              color="green"
            >
              Review Dispute
            </Menu.Item>
          )}
          {claim.status === ClaimStatus.UNDER_REVIEW && may('claim', 'review-dispute') && (
            <Menu.Item
              leftSection={<TablerIcon name="check" size={14} />}
              onClick={handleApproveReviewedClaim}
              color="green"
            >
              Approve
            </Menu.Item>
          )}
          {claim.status === ClaimStatus.UNDER_REVIEW && may('claim', 'review-dispute') && (
            <Menu.Item
              leftSection={<TablerIcon name="x" size={14} />}
              onClick={handleRejectReviewedClaim}
              color="red"
            >
              Reject
            </Menu.Item>
          )}
          {verifyableStatuses.includes(claim.status) && may('claim', 'verify') && (
            <Menu.Item
              leftSection={<TablerIcon name="check" size={14} />}
              onClick={handleVerify}
              color="green"
            >
              Verify
            </Menu.Item>
          )}
          {rejectableStatuses.includes(claim.status) && may('claim', 'reject') && (
            <Menu.Item
              leftSection={<TablerIcon name="x" size={14} />}
              onClick={handleReject}
              color="red"
            >
              Reject
            </Menu.Item>
          )}
        </Menu.Dropdown>
      </Menu>
    </Group>
  );
};

export default ClaimActions;
