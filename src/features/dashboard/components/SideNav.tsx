import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AppShell, Avatar, Box, NavLink, ScrollArea, Stack, Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import { TablerIcon } from '@/components/TablerIcon';
import { useMyPermissions } from '@/features/admin/hooks/useRoleRecords';
import { authClient } from '@/lib/api';
import { getNameInitials } from '@/lib/utils';
import { hasAnyPermission, PLATFORM_STAFF, useDashboard, usePagePermissions } from '../navigation';
import { NavEntry, NavItem, ORGANIZATION_NAV, PLATFORM_NAV } from './navConfig';

// ─── Component ───────────────────────────────────────────────────────────────

type SideNavProps = { onClose?: () => void };

const SideNav: React.FC<SideNavProps> = ({ onClose }) => {
  const location = useLocation();
  const { data: session } = authClient.useSession();
  const user = session?.user;
  const { inOrganization, to } = useDashboard();
  const { canAccess } = usePagePermissions();
  const { permissions } = useMyPermissions();

  // Gated pages stay hidden until permissions load, so forbidden links never flash.
  const visibleNav = (inOrganization ? ORGANIZATION_NAV : PLATFORM_NAV).flatMap<NavEntry>(
    (entry) => {
      if (entry.type === 'item') {
        return canAccess(entry.href) ? [entry] : [];
      }
      const items = entry.items.filter((item) => canAccess(item.href));
      return items.length > 0 ? [{ ...entry, items }] : [];
    }
  );

  function isActive(href: string) {
    const path = to(href);
    return href === ''
      ? location.pathname === path
      : location.pathname === path || location.pathname.startsWith(`${path}/`);
  }

  function renderItem(item: NavItem) {
    const active = isActive(item.href);
    return (
      <NavLink
        key={item.href}
        component={Link}
        to={to(item.href)}
        active={active}
        label={item.label}
        color="civicBlue"
        fw={active ? 600 : 400}
        leftSection={<TablerIcon name={item.icon} size={15} stroke={active ? 2 : 1.5} />}
        onClick={onClose}
      />
    );
  }

  return (
    <>
      {/* ── User profile ───────────────────────────────────── */}
      <AppShell.Section>
        <Box
          px="sm"
          py="xs"
          style={{
            background: 'var(--mantine-color-civicNavy-7)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.625rem',
            minHeight: 60,
          }}
        >
          <Avatar
            size={36}
            style={{
              background: 'rgba(255,255,255,0.15)',
              color: 'white',
              fontWeight: 700,
              flexShrink: 0,
              fontFamily: '"Plus Jakarta Sans", sans-serif',
            }}
          >
            {user ? getNameInitials(user.name) : '?'}
          </Avatar>
          <Box style={{ minWidth: 0 }}>
            <Text
              size="sm"
              fw={600}
              c="white"
              truncate
              style={{ fontFamily: '"Plus Jakarta Sans", sans-serif' }}
            >
              {user?.name ?? '—'}
            </Text>
            <Text size="xs" truncate style={{ color: 'rgba(255,255,255,0.55)' }}>
              {user?.email ?? '—'}
            </Text>
          </Box>
        </Box>
      </AppShell.Section>

      {/* ── Navigation ─────────────────────────────────────── */}
      <AppShell.Section grow component={ScrollArea} px={4}>
        <Stack gap={0} pt={4}>
          {visibleNav.map((entry, i) => {
            if (entry.type === 'item') {
              return renderItem(entry);
            }

            // Check if any child is active (to keep group open by default)
            // const anyChildActive = entry.items.some((item) => isActive(item.href));

            return (
              <NavLink
                key={entry.label}
                label={
                  <Text size="xs" fw={600} tt="uppercase" style={{ letterSpacing: '0.06em' }}>
                    {entry.label}
                  </Text>
                }
                defaultOpened
                childrenOffset={12}
                style={{ marginTop: i > 0 ? 4 : 0 }}
                styles={{
                  root: { color: 'var(--mantine-color-dimmed)' },
                  chevron: { color: 'var(--mantine-color-dimmed)' },
                }}
              >
                {entry.items.map((item) => renderItem(item))}
              </NavLink>
            );
          })}
        </Stack>
      </AppShell.Section>

      {/* ── Sign out ───────────────────────────────────────── */}
      <AppShell.Section px={4} pb="xs">
        {inOrganization && hasAnyPermission(permissions, PLATFORM_STAFF) && (
          <NavLink
            component={Link}
            to="/dashboard"
            label="Platform dashboard"
            leftSection={<TablerIcon name="arrowLeft" size={15} stroke={1.5} />}
            onClick={onClose}
          />
        )}
        <NavLink
          label="Sign out"
          color="red"
          leftSection={<TablerIcon name="logout" size={15} stroke={1.5} />}
          onClick={() =>
            modals.openConfirmModal({
              title: 'Sign out',
              children: <Text size="sm">Are you sure you want to sign out?</Text>,
              labels: { confirm: 'Sign out', cancel: 'Cancel' },
              confirmProps: { color: 'red' },
              onConfirm: () => {
                onClose?.();
                authClient.signOut();
              },
            })
          }
        />
      </AppShell.Section>
    </>
  );
};

export default SideNav;
