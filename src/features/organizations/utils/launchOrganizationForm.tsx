import { launchWorkspace } from '@/components/Workspace';
import OrganizationForm from '../forms/OrganizationForm';
import { PublicOrganization } from '../types';

const launch = (title: string, target: React.ComponentProps<typeof OrganizationForm>['target']) => {
  const close = launchWorkspace(
    <OrganizationForm target={target} closeWorkspace={() => close()} />,
    { title, width: 'wide', expandable: true }
  );
};

export const launchOrganizationForm = (organization: PublicOrganization) =>
  launch(`Edit ${organization.name}`, { organization });

export const launchBranchForm = (main: PublicOrganization) =>
  launch(`New branch of ${main.name}`, { main });
