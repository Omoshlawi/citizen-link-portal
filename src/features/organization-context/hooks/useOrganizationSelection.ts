import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { showNotification } from '@mantine/notifications';
import { handleApiErrors } from '@/lib/api';
import { samePageIn } from '../utils';
import { useActiveOrganization } from './useActiveOrganization';
import { useMemberships } from './useMemberships';
import {
  clearPreferredOrganization,
  savePreferredOrganization,
  usePreferredOrganization,
} from './usePreferredOrganization';

export const useOrganizationSelection = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { memberships, isLoading } = useMemberships();
  const { organizationId } = useActiveOrganization();
  const { preferredOrganizationId } = usePreferredOrganization();

  const [search, setSearch] = useState('');
  const [picked, setPicked] = useState<string | null>(null);
  const [rememberChoice, setRemember] = useState<boolean | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // What is already active or remembered, until they change it
  const selectedId = picked ?? organizationId;
  const remember = rememberChoice ?? Boolean(preferredOrganizationId);

  const matches = memberships.filter(({ organization }) =>
    [organization.name, organization.level1, organization.level2].some((text) =>
      text?.toLowerCase().includes(search.trim().toLowerCase())
    )
  );

  const handleConfirm = async () => {
    const chosen = memberships.find((m) => m.organizationId === selectedId);
    if (!selectedId || !chosen) {
      return;
    }
    setIsSaving(true);
    try {
      if (remember) {
        await savePreferredOrganization(selectedId);
      } else if (preferredOrganizationId) {
        await clearPreferredOrganization();
      }
      // Its dashboard switches the session to it
      navigate(samePageIn(chosen.organization.slug, searchParams.get('callBackUrl')), {
        replace: true,
      });
    } catch (error) {
      showNotification({
        title: 'Could not remember your choice',
        message: handleApiErrors(error).detail,
        color: 'red',
      });
    } finally {
      setIsSaving(false);
    }
  };

  return {
    isLoading,
    memberships: matches,
    hasMemberships: memberships.length > 0,
    search,
    setSearch,
    selectedId,
    setSelectedId: setPicked,
    remember,
    setRemember,
    isSaving,
    handleConfirm,
  };
};
