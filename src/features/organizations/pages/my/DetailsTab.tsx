import { Alert, Button, Card, Group, Loader, SimpleGrid, Stack, Text } from '@mantine/core';
import { ErrorState, TablerIcon } from '@/components';
import {
  useActiveOrganization,
  useOrganizationPermissions,
} from '@/features/organization-context/hooks';
import { formatDate } from '@/lib/utils/helpers';
import { useOrganization } from '../../hooks';
import { launchOrganizationForm } from '../../utils/launchOrganizationForm';
import { DAYS, OpeningHours } from '../../utils/openingHours';

const Detail = ({ label, value }: { label: string; value?: string | null }) => (
  <Stack gap={0}>
    <Text size="xs" c="dimmed">
      {label}
    </Text>
    <Text size="sm" fw={500}>
      {value || '—'}
    </Text>
  </Stack>
);

export const DetailsTab = () => {
  const { organizationId } = useActiveOrganization();
  const { may } = useOrganizationPermissions();
  const { organization, isLoading, error } = useOrganization(organizationId);

  if (isLoading) {
    return <Loader size="sm" />;
  }
  if (!organization) {
    return <ErrorState error={error} />;
  }

  const periods = OpeningHours.parse(organization.openingHours);
  const hoursOn = (day: string) =>
    periods
      .filter((period) => period.day === day)
      .map(({ open, close }) => `${open}–${close}`)
      .join(', ') || 'Closed';
  const area = [organization.level3, organization.level2, organization.level1];

  return (
    <Stack gap="md">
      {organization.closedAt && (
        <Alert color="yellow" icon={<TablerIcon name="alertCircle" size={16} />}>
          Closed on {formatDate(organization.closedAt)}. The public can’t choose it for new
          handovers.
        </Alert>
      )}
      <Card withBorder>
        <Stack gap="lg">
          <Group justify="space-between">
            <Text size="sm" c="dimmed">
              Anyone looking for a place to take or collect a document sees this.
            </Text>
            {may('organization', 'update') && (
              <Button
                size="xs"
                variant="light"
                leftSection={<TablerIcon name="edit" size={14} />}
                onClick={() => launchOrganizationForm(organization)}
              >
                Edit
              </Button>
            )}
          </Group>
          <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }}>
            <Detail label="Name" value={organization.name} />
            <Detail label="Category" value={organization.category.name} />
            <Detail label="Area" value={area.filter(Boolean).join(', ')} />
            <Detail
              label="Address"
              value={[organization.address1, organization.address2].filter(Boolean).join(', ')}
            />
            <Detail label="Landmark" value={organization.landmark} />
            <Detail label="Postal code" value={organization.postalCode} />
            <Detail label="Phone number" value={organization.phoneNumber} />
            <Detail label="Email" value={organization.email} />
            <Detail
              label="Map position"
              value={organization.latitude && `${organization.latitude}, ${organization.longitude}`}
            />
          </SimpleGrid>
          <Stack gap="xs">
            <Text size="sm" fw={600}>
              Opening hours
            </Text>
            {periods.length ? (
              <SimpleGrid cols={{ base: 2, sm: 4 }}>
                {DAYS.map(({ key, label }) => (
                  <Detail key={key} label={label} value={hoursOn(key)} />
                ))}
              </SimpleGrid>
            ) : (
              <Text size="sm" c="dimmed">
                Not given yet
              </Text>
            )}
          </Stack>
        </Stack>
      </Card>
    </Stack>
  );
};
