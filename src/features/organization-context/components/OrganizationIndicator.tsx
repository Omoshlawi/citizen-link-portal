import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Group, Loader, Text, Tooltip, UnstyledButton } from '@mantine/core';
import { TablerIcon } from '@/components';
import { useActiveOrganization } from '../hooks/useActiveOrganization';
import { useMemberships } from '../hooks/useMemberships';

/** Header chip naming the active organization; opens the picker. Icon only on small screens. */
const OrganizationIndicator: React.FC = () => {
  const navigate = useNavigate();
  const { pathname, search, hash } = useLocation();
  const { memberships } = useMemberships();
  const { organization, isLoading } = useActiveOrganization();

  if (isLoading) {
    return <Loader size={12} />;
  }
  if (memberships.length === 0) {
    return null;
  }

  const label = organization?.name ?? 'Select organization';
  const color = organization ? 'civicBlue.7' : 'yellow.7';
  const callBackUrl = encodeURIComponent(`${pathname}${search}${hash}`);

  return (
    <Tooltip label={organization ? 'Switch organization' : label} withArrow>
      <UnstyledButton
        onClick={() => navigate(`/select-organization?callBackUrl=${callBackUrl}`)}
        aria-label={`${label}. Switch organization`}
      >
        <Group gap={6} align="center" wrap="nowrap" c={color}>
          <TablerIcon name="building" size={16} />
          <Text
            size="xs"
            fw={600}
            truncate
            maw={260}
            visibleFrom="sm"
            style={{ fontFamily: '"Plus Jakarta Sans", sans-serif' }}
          >
            {label}
          </Text>
          <TablerIcon name="chevronRight" size={12} />
        </Group>
      </UnstyledButton>
    </Tooltip>
  );
};

export default OrganizationIndicator;
