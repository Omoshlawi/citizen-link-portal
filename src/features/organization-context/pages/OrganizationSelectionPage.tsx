import React from 'react';
import {
  Box,
  Button,
  Checkbox,
  Divider,
  Group,
  Loader,
  Radio,
  ScrollArea,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { TablerIcon } from '@/components';
import { PendingInvitations } from '@/features/organizations/components';
import { SelectableOrganizationTile } from '../components';
import { useOrganizationSelection } from '../hooks/useOrganizationSelection';

const OrganizationSelectionPage: React.FC = () => {
  const {
    isLoading,
    memberships,
    hasMemberships,
    search,
    setSearch,
    selectedId,
    setSelectedId,
    remember,
    setRemember,
    isSaving,
    handleConfirm,
  } = useOrganizationSelection();

  return (
    <Stack gap="xl" w="100%" maw={520}>
      <Box>
        <Stack gap={2} mb="sm">
          <Title
            order={3}
            style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 800 }}
          >
            Choose your organization
          </Title>
          <Text size="sm" c="dimmed">
            Where are you working today?
          </Text>
        </Stack>
        <Divider />
      </Box>

      <PendingInvitations />

      <TextInput
        placeholder="Search your organizations…"
        leftSection={<TablerIcon name="search" size={16} />}
        value={search}
        onChange={(e) => setSearch(e.currentTarget.value)}
        autoFocus
      />

      {isLoading ? (
        <Group justify="center" py="xl">
          <Loader size="sm" />
        </Group>
      ) : memberships.length === 0 ? (
        <Text size="sm" c="dimmed" ta="center" py="xl">
          {hasMemberships
            ? 'None of your organizations match your search.'
            : "You don't belong to an organization yet. Ask its administrator to invite you."}
        </Text>
      ) : (
        <ScrollArea.Autosize mah={320}>
          <Radio.Group value={selectedId} onChange={setSelectedId}>
            <Stack gap="xs">
              {memberships.map((membership) => (
                <SelectableOrganizationTile key={membership.id} membership={membership} />
              ))}
            </Stack>
          </Radio.Group>
        </ScrollArea.Autosize>
      )}

      <Stack gap="md">
        <Checkbox
          label="Open this organization every time I sign in"
          checked={remember}
          onChange={(e) => setRemember(e.currentTarget.checked)}
        />
        <Button
          fullWidth
          disabled={!selectedId || isLoading}
          loading={isSaving}
          onClick={handleConfirm}
          rightSection={<TablerIcon name="arrowRight" size={16} />}
        >
          Continue
        </Button>
      </Stack>
    </Stack>
  );
};

export default OrganizationSelectionPage;
