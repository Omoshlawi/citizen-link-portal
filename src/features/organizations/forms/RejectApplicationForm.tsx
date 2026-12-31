import React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Textarea } from '@mantine/core';
import { handleApiErrors } from '@/lib/api';
import { FormPanel } from '../components';
import { useApplicationsApi } from '../hooks';
import { ReviewedApplication } from '../types';
import { RejectApplicationSchema } from '../utils/validation';

type RejectApplicationFormProps = { application: ReviewedApplication; onClose: () => void };

const RejectApplicationForm: React.FC<RejectApplicationFormProps> = ({ application, onClose }) => {
  const { reject } = useApplicationsApi();
  const form = useForm({
    resolver: zodResolver(RejectApplicationSchema),
    defaultValues: { reason: '' },
  });
  const { errors, isSubmitting } = form.formState;

  const handleSubmit = form.handleSubmit(async ({ reason }) => {
    try {
      await reject(application.id, reason);
      onClose();
    } catch (error) {
      form.setError('root', { message: handleApiErrors(error).detail ?? 'Please try again' });
    }
  });

  return (
    <FormPanel
      onSubmit={handleSubmit}
      onClose={onClose}
      submitLabel="Reject"
      isSubmitting={isSubmitting}
      error={errors.root?.message}
    >
      <Textarea
        {...form.register('reason')}
        label="Reason"
        description={`Emailed to ${application.applicant.name}, who can then apply again`}
        placeholder="e.g. The letter is not signed. Please send a signed copy."
        error={errors.reason?.message}
        minRows={4}
        autosize
        required
      />
    </FormPanel>
  );
};

export default RejectApplicationForm;
