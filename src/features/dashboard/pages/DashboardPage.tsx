import dayjs from 'dayjs';
import { Link } from 'react-router-dom';
import {
  Alert,
  Anchor,
  Box,
  Divider,
  Group,
  Paper,
  SimpleGrid,
  Skeleton,
  Stack,
  Text,
  Title,
  useComputedColorScheme,
} from '@mantine/core';
import { TablerIcon, TablerIconName } from '@/components/TablerIcon';
import { useDocumentCases } from '@/features/cases/hooks';
import { FoundDocumentCaseStatus } from '@/features/cases/types';
import { useClaims } from '@/features/claims/hooks';
import { ClaimStatus } from '@/features/claims/types';
import { useDocumentOperations, useHeldDocuments } from '@/features/custody/hooks/useCustody';
import { DocumentOperationStatus } from '@/features/custody/types';
import { ExchangeDirection, useAppointments } from '@/features/exchange';
import { useActiveOrganization } from '@/features/organization-context/hooks';
import { PLATFORM_NAV } from '../components/navConfig';
import { useDashboard, usePagePermissions } from '../navigation';

// ─── KPI card ────────────────────────────────────────────────────────────────

interface KpiCardProps {
  label: string;
  description: string;
  icon: TablerIconName;
  color: string;
  count: number;
  isLoading: boolean;
  linkTo: string;
}

function KpiCard({ label, description, icon, color, count, isLoading, linkTo }: KpiCardProps) {
  const colorScheme = useComputedColorScheme();
  return (
    <Box
      style={(theme) => ({
        border: `1px solid ${theme.colors.dark[colorScheme === 'dark' ? 6 : 2] ?? 'var(--mantine-color-default-border)'}`,
        borderLeft: `3px solid var(--mantine-color-${color}-6)`,
        padding: 'var(--mantine-spacing-md)',
        backgroundColor: 'var(--mantine-color-body)',
      })}
    >
      <Group justify="space-between" align="flex-start" mb="xs">
        <Text size="xs" fw={600} tt="uppercase" c="dimmed" style={{ letterSpacing: '0.05em' }}>
          {label}
        </Text>
        <TablerIcon
          name={icon}
          size={18}
          stroke={1.5}
          style={{ color: `var(--mantine-color-${color}-6)` }}
        />
      </Group>

      {isLoading ? (
        <Skeleton height={36} width={60} mb={4} />
      ) : (
        <Title
          order={2}
          style={{
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            fontWeight: 800,
            color: `var(--mantine-color-${color}-6)`,
            lineHeight: 1,
            marginBottom: 4,
          }}
        >
          {count}
        </Title>
      )}

      <Group justify="space-between" align="center">
        <Text size="xs" c="dimmed">
          {description}
        </Text>
        <Anchor component={Link} to={linkTo} size="xs" c={`${color}.6`}>
          View →
        </Anchor>
      </Group>
    </Box>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

const OverviewHeader = ({ title }: { title: string }) => (
  <Box>
    <Stack gap={0} mb="xs">
      <Title order={4} style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 700 }}>
        {title}
      </Title>
      <Text size="xs" c="dimmed">
        {dayjs().format('dddd, DD MMMM YYYY')}
      </Text>
    </Stack>
    <Divider />
  </Box>
);

/** `/dashboard`: the parts of the platform this person looks after. */
export const DashboardPage = () => {
  const { to } = useDashboard();
  const { canAccess } = usePagePermissions();
  const pages = PLATFORM_NAV.flatMap((entry) => (entry.type === 'group' ? entry.items : [])).filter(
    ({ href }) => canAccess(href)
  );
  return (
    <Stack gap="xl">
      <OverviewHeader title="Platform overview" />
      <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} spacing="md">
        {pages.map(({ href, icon, label }) => (
          <Paper key={href} component={Link} to={to(href)} withBorder p="md">
            <Group gap="sm" wrap="nowrap">
              <TablerIcon name={icon} size={18} stroke={1.5} />
              <Text size="sm" fw={600}>
                {label}
              </Text>
            </Group>
          </Paper>
        ))}
      </SimpleGrid>
    </Stack>
  );
};

const CounterOverview = () => {
  const { to } = useDashboard();
  const held = useHeldDocuments({ limit: 1 });
  const comingIn = useAppointments({ direction: ExchangeDirection.INBOUND, limit: 1 });
  const goingOut = useAppointments({ direction: ExchangeDirection.OUTBOUND, limit: 1 });
  const toApprove = useDocumentOperations({ status: DocumentOperationStatus.SUBMITTED, limit: 1 });

  return (
    <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} spacing="md">
      <KpiCard
        label="Documents Here"
        description="Held by your organization"
        icon="files"
        color="civicNavy"
        count={held.totalCount}
        isLoading={held.isLoading}
        linkTo={to('custody')}
      />
      <KpiCard
        label="Coming In"
        description="Finders bringing a document"
        icon="packageImport"
        color="civicBlue"
        count={comingIn.totalCount}
        isLoading={comingIn.isLoading}
        linkTo={to('handovers?direction=INBOUND')}
      />
      <KpiCard
        label="Going Out"
        description="Owners collecting or awaiting delivery"
        icon="packageExport"
        color="teal"
        count={goingOut.totalCount}
        isLoading={goingOut.isLoading}
        linkTo={to('handovers?direction=OUTBOUND')}
      />
      <KpiCard
        label="Awaiting Approval"
        description="Operations a colleague must approve"
        icon="clock"
        color="civicGold"
        count={toApprove.totalCount}
        isLoading={toApprove.isLoading}
        linkTo={to('custody/operations?status=SUBMITTED')}
      />
    </SimpleGrid>
  );
};

const CasesToVerify = () => {
  const { to } = useDashboard();
  const { totalCount, isLoading } = useDocumentCases({
    caseType: 'FOUND',
    status: FoundDocumentCaseStatus.SUBMITTED,
    limit: 1,
  });
  return (
    <KpiCard
      label="Awaiting Verification"
      description="Documents here nobody has checked yet"
      icon="fileCheck"
      color="civicBlue"
      count={totalCount}
      isLoading={isLoading}
      linkTo={to('cases?status=SUBMITTED')}
    />
  );
};

const ClaimsToDecide = () => {
  const { to } = useDashboard();
  const { totalCount, isLoading } = useClaims({ status: ClaimStatus.PENDING, limit: 1 });
  return (
    <KpiCard
      label="Claims Pending"
      description="Owners waiting for a decision"
      icon="filterQuestion"
      color="civicGold"
      count={totalCount}
      isLoading={isLoading}
      linkTo={to('claims?status=PENDING')}
    />
  );
};

/** `/organization/:slug`: what is happening in one organization. */
export const OrganizationDashboardPage = () => {
  const { canAccess, isLoading } = usePagePermissions();
  const { organization } = useActiveOrganization();
  const counter = canAccess('custody');
  const cases = canAccess('cases');
  const claims = canAccess('claims');

  return (
    <Stack gap="xl">
      <OverviewHeader title={organization?.name ?? 'Overview'} />
      {counter && <CounterOverview />}
      {(cases || claims) && (
        <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} spacing="md">
          {cases && <CasesToVerify />}
          {claims && <ClaimsToDecide />}
        </SimpleGrid>
      )}
      {!isLoading && !counter && !cases && !claims && organization && (
        <Alert color="yellow" icon={<TablerIcon name="infoCircle" size={16} />}>
          Your role at {organization.name} doesn't include working with documents yet. Ask its
          administrator to change it.
        </Alert>
      )}
    </Stack>
  );
};
