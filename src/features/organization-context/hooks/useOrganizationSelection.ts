import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { showNotification } from '@mantine/notifications';
import { handleApiErrors } from '@/lib/api';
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
  const { organizationId, setActive } = useActiveOrganization();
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
    if (!selectedId) {
      return;
    }
    setIsSaving(true);
    try {
      await setActive(selectedId);
      if (remember) {
        await savePreferredOrganization(selectedId);
      } else if (preferredOrganizationId) {
        await clearPreferredOrganization();
      }
      navigate(searchParams.get('callBackUrl') || '/dashboard', { replace: true });
    } catch (error) {
      showNotification({
        title: 'Could not open the organization',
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
