import React from 'react';
import { launchWorkspace } from '@/components/Workspace';
import ChangeRoleForm from '../forms/ChangeRoleForm';
import DeskForm from '../forms/DeskForm';
import InviteMemberForm from '../forms/InviteMemberForm';
import OrganizationCategoryForm from '../forms/OrganizationCategoryForm';
import OrganizationRoleForm from '../forms/OrganizationRoleForm';
import RejectApplicationForm from '../forms/RejectApplicationForm';
import {
  Desk,
  OrganizationCategory,
  OrganizationMember,
  OrganizationRole,
  ReviewedApplication,
} from '../types';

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

export const launchCategory = (category?: OrganizationCategory) =>
  launch(category ? `Edit ${category.name}` : 'New category', (onClose) => (
    <OrganizationCategoryForm category={category} onClose={onClose} />
  ));

export const launchReject = (application: ReviewedApplication) =>
  launch(`Reject ${application.name}`, (onClose) => (
    <RejectApplicationForm application={application} onClose={onClose} />
  ));
