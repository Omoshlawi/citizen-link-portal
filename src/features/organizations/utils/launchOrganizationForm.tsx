import { launchWorkspace } from '@/components/Workspace';
import OrganizationForm from '../forms/OrganizationForm';
import { PublicOrganization } from '../types';

/** Opens the form beside the page: empty for a new organization, filled in to edit one. */
export const launchOrganizationForm = (organization?: PublicOrganization) => {
  const close = launchWorkspace(
    <OrganizationForm organization={organization} closeWorkspace={() => close()} />,
    {
      title: organization ? `Edit ${organization.name}` : 'New organization',
      width: 'wide',
      expandable: true,
    }
  );
};
