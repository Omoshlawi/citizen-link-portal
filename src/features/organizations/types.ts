import { z } from 'zod';
import {
  ApplicationSchema,
  ChangeRoleSchema,
  DeskSchema,
  InviteMemberSchema,
  OrganizationCategorySchema,
  OrganizationRoleSchema,
  OrganizationSchema,
  SignUpSchema,
} from './utils/validation';

export interface OrganizationCategory {
  id: string;
  code: string;
  name: string;
  description: string | null;
  icon: string | null;
  /** Retired: no new organization can choose it. */
  voided: boolean;
}

/** A place that takes in or gives out documents, as anyone may see it. */
export interface PublicOrganization {
  id: string;
  name: string;
  slug: string;
  logo: string | null;
  category: Pick<OrganizationCategory, 'id' | 'code' | 'name' | 'icon'>;
  /** The main organization of a branch; null for a main one. */
  parent: { id: string; name: string } | null;
  country: string;
  level1: string;
  level2: string | null;
  level3: string | null;
  address1: string;
  address2: string | null;
  landmark: string | null;
  postalCode: string | null;
  /** Text, as the API sends every decimal. */
  latitude: string | null;
  longitude: string | null;
  /** Subscriber digits, without the country code. */
  phoneNumber: string | null;
  email: string | null;
  /** e.g. `mon 08:00-17:00`; a day not listed is closed. */
  openingHours: string[];
  closedAt: string | null;
}

export type OrganizationFormInput = z.input<typeof OrganizationSchema>;
export type OrganizationFormData = z.output<typeof OrganizationSchema>;

export type OrganizationCategoryFormInput = z.input<typeof OrganizationCategorySchema>;
export type OrganizationCategoryFormData = z.output<typeof OrganizationCategorySchema>;

export interface OrganizationMember {
  id: string;
  userId: string;
  /** Role slugs, comma-separated. */
  role: string;
  createdAt: string;
  user: { id: string; name: string; email: string; image?: string | null };
}

export type InvitationStatus = 'pending' | 'accepted' | 'rejected' | 'canceled';

export interface Invitation {
  id: string;
  organizationId: string;
  email: string;
  role: string;
  status: InvitationStatus;
  expiresAt: string;
  createdAt: string;
}

/** An invitation as the invited person sees it. */
export interface ReceivedInvitation extends Invitation {
  organizationName: string;
}

/** What anyone holding the link in an invitation email may see before signing in. */
export interface InvitationPreview {
  email: string;
  organizationName: string;
}

export interface OrganizationRole {
  id: string;
  role: string;
  description?: string | null;
  permission: Record<string, string[]>;
  /** Owner, admin and member exist everywhere and can't be changed. */
  isBuiltIn: boolean;
}

/** A privilege an organization can give to its own roles. */
export interface OrganizationResource {
  slug: string;
  name: string;
  description: string | null;
  actions: { slug: string; name: string }[];
}

/** A place of work inside the organization, such as Gate A. Better Auth calls it a team. */
export interface Desk {
  id: string;
  name: string;
  createdAt: string;
  members: { userId: string; name: string }[];
}

export type InviteMemberFormData = z.infer<typeof InviteMemberSchema>;
export type ChangeRoleFormData = z.infer<typeof ChangeRoleSchema>;
export type OrganizationRoleFormData = z.infer<typeof OrganizationRoleSchema>;
export type SignUpFormData = z.infer<typeof SignUpSchema>;
export type DeskFormData = z.infer<typeof DeskSchema>;

export type ApplicationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

/** An institution asking to join. The only way a main organization comes to exist. */
export interface OrganizationApplication {
  id: string;
  number: string;
  status: ApplicationStatus;
  /** The applicant's job there. */
  position: string;
  name: string;
  category: Pick<OrganizationCategory, 'id' | 'code' | 'name'>;
  level1: string;
  level2: string | null;
  level3: string | null;
  address1: string;
  address2: string | null;
  landmark: string | null;
  postalCode: string | null;
  phoneNumber: string;
  email: string | null;
  registrationNumber: string | null;
  proofMimeType: string;
  reviewedAt: string | null;
  rejectionReason: string | null;
  /** Created by the approval. */
  organization: { id: string; name: string; slug: string } | null;
  createdAt: string;
}

/** An application as the people who decide on it see it. */
export interface ReviewedApplication extends OrganizationApplication {
  applicant: { id: string; name: string; email: string };
  reviewedBy: { id: string; name: string } | null;
}

export type ApplicationFormInput = z.input<typeof ApplicationSchema>;
export type ApplicationFormData = z.output<typeof ApplicationSchema>;
