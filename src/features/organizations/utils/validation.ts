import { z } from 'zod';
import { OpeningHours } from './openingHours';

/** An emptied field clears the saved value, so it is sent as null. */
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, 'Too long')
    .transform((value) => value || null);

// The input holds partial text like "-" or "1." while typing, so convert only on submit.
const coordinate = (limit: number) =>
  z
    .union([z.number(), z.string()])
    .nullable()
    .transform((value) => (value === '' || value === null ? null : Number(value)))
    .pipe(
      z
        .number({ invalid_type_error: 'Enter a number' })
        .min(-limit, `Must be between -${limit} and ${limit}`)
        .max(limit, `Must be between -${limit} and ${limit}`)
        .nullable()
    );

/** Mirrors the API's rules for an organization's details; the country comes from the server. */
export const OrganizationSchema = z
  .object({
    name: z.string().trim().min(1, 'Name is required').max(255, 'Too long'),
    categoryId: z.string().min(1, 'Choose what kind of place it is'),
    level1: z.string().min(1, 'This field is required'),
    level2: optionalText(100),
    level3: optionalText(100),
    address1: z.string().trim().min(1, 'Address is required').max(200, 'Too long'),
    address2: optionalText(200),
    landmark: optionalText(200),
    postalCode: optionalText(20),
    latitude: coordinate(90),
    longitude: coordinate(180),
    phoneNumber: z
      .string()
      .trim()
      .regex(/^([1-9]\d{6,11})?$/, 'Enter the number without the country code or leading 0')
      .transform((value) => value || null),
    email: z
      .union([z.literal(''), z.string().trim().email('Enter a valid email')])
      .transform((value) => value || null),
    openingHours: z.array(z.string()).superRefine((periods, ctx) => {
      const message = OpeningHours.problem(periods);
      if (message) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message });
      }
    }),
  })
  .refine(({ latitude, longitude }) => (latitude === null) === (longitude === null), {
    message: 'Give both latitude and longitude, or neither',
    path: ['latitude'],
  });

export const OrganizationCategorySchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100, 'Too long'),
  code: z
    .string()
    .trim()
    .regex(/^[A-Z][A-Z0-9_]*$/, 'Use capitals and underscores, e.g. BUS_STATION'),
  description: optionalText(500),
});

const roles = z.array(z.string()).min(1, 'Choose at least one role');

export const InviteMemberSchema = z.object({
  email: z.string().trim().email('Enter a valid email'),
  roles,
  deskIds: z.array(z.string()),
});

export const ChangeRoleSchema = z.object({ roles });

export const OrganizationRoleSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'At least 2 characters')
    .max(50, 'Too long')
    .regex(/^[a-zA-Z0-9][a-zA-Z0-9 _-]*$/, 'Use letters, numbers, spaces and hyphens only'),
  description: z.string().trim().max(200, 'Too long'),
  permission: z
    .record(z.array(z.string()))
    .refine((permission) => Object.values(permission).some((actions) => actions.length > 0), {
      message: 'Choose at least one thing this role can do',
    }),
});

export const DeskSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100, 'Too long'),
  memberIds: z.array(z.string()),
});

export const InvitationSignUpSchema = z
  .object({
    name: z.string().trim().min(2, 'Enter your full name').max(100, 'Too long'),
    password: z.string().min(8, 'At least 8 characters'),
    confirmPassword: z.string(),
    acceptTerms: z.boolean().refine(Boolean, 'You must accept these to continue'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: "Passwords don't match",
  });
