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
