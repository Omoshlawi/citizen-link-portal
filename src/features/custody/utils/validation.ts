import { z } from 'zod';

/** Follows the chosen operation type, which decides what else is required. */
export const makeNewOperationSchema = (opType?: {
  requiresNotes?: boolean;
  requiresCounterpartOrganization?: boolean;
}) =>
  z
    .object({
      foundCaseIds: z.array(z.string()).min(1, 'Select at least one document'),
      counterpartOrganizationId: z.string().nullable(),
      responsiblePersonId: z.string().nullable(),
      notes: z.string(),
    })
    .superRefine((data, ctx) => {
      if (opType?.requiresCounterpartOrganization && !data.counterpartOrganizationId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Choose the other organization',
          path: ['counterpartOrganizationId'],
        });
      }
      if (opType?.requiresNotes && !data.notes.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Notes are required for this operation',
          path: ['notes'],
        });
      }
    });
