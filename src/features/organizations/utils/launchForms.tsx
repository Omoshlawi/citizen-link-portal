import React from 'react';
import { launchWorkspace } from '@/components/Workspace';
import ChangeRoleForm from '../forms/ChangeRoleForm';
import DeskForm from '../forms/DeskForm';
import InviteMemberForm from '../forms/InviteMemberForm';
import OrganizationRoleForm from '../forms/OrganizationRoleForm';
import { Desk, OrganizationMember, OrganizationRole } from '../types';

const launch = (title: string, render: (onClose: () => void) => React.ReactNode) => {
  const close = launchWorkspace(<>{render(() => close())}</>, { title });
};

export const launchInvite = () =>
  launch('Invite someone', (onClose) => <InviteMemberForm onClose={onClose} />);

export const launchChangeRole = (member: OrganizationMember) =>
  launch(`Roles of ${member.user.name}`, (onClose) => (
    <ChangeRoleForm member={member} onClose={onClose} />
  ));

export const launchRole = (role?: OrganizationRole) =>
  launch(role ? 'Edit role' : 'New role', (onClose) => (
    <OrganizationRoleForm role={role} onClose={onClose} />
  ));

export const launchDesk = (desk?: Desk) =>
  launch(desk ? 'Edit desk' : 'New desk', (onClose) => <DeskForm desk={desk} onClose={onClose} />);
