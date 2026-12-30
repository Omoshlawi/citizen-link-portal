import { z } from 'zod';
import { OrganizationSchema } from './utils/validation';

export interface OrganizationCategory {
  id: string;
  code: string;
  name: string;
  icon: string | null;
}

/** A place that takes in or gives out documents, as anyone may see it. */
export interface PublicOrganization {
  id: string;
  name: string;
  slug: string;
  logo: string | null;
  category: OrganizationCategory;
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
