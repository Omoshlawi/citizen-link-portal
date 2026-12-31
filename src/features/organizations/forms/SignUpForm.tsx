import React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { Alert, Anchor, Button, Checkbox, PasswordInput, Stack, TextInput } from '@mantine/core';
import { CURRENT_TERMS_VERSION, PUBLIC_WEB_URL } from '@/constants';
import { authClient, handleApiErrors } from '@/lib/api';
import { SignUpFormData } from '../types';
import { SignUpSchema } from '../utils/validation';

type SignUpFormProps = {
  /** Fixed when it comes from an invitation, since only that address can accept it. */
  email?: string;
  onDone: (email: string) => void;
};

const LegalLink = ({ page, children }: React.PropsWithChildren<{ page: string }>) => (
  <Anchor href={`${PUBLIC_WEB_URL}/${page}`} target="_blank" rel="noreferrer" inherit>
    {children}
  </Anchor>
);

/** Creates an account. The person must still confirm the email address before signing in. */
const SignUpForm: React.FC<SignUpFormProps> = ({ email: fixedEmail, onDone }) => {
  const form = useForm<SignUpFormData>({
    resolver: zodResolver(SignUpSchema),
    defaultValues: {
      email: fixedEmail ?? '',
      name: '',
      password: '',
      confirmPassword: '',
      acceptTerms: false,
    },
  });
  const { errors, isSubmitting } = form.formState;

  const handleSubmit = form.handleSubmit(async ({ email, name, password }) => {
    try {
      const account = { email, name, password, acceptedTermsVersion: CURRENT_TERMS_VERSION };
      const { error } = await authClient.signUp.email(account);
      if (error) {
        throw error;
      }
      onDone(email);
    } catch (error) {
      form.setError('root', {
        message:
          handleApiErrors(error).detail ?? (error as Error).message ?? 'Something went wrong',
      });
    }
  });

  return (
    <form onSubmit={handleSubmit} noValidate style={{ width: '100%' }}>
      <Stack gap="md">
        <TextInput
          {...form.register('email')}
          label="Email"
          type="email"
          autoComplete="email"
          readOnly={Boolean(fixedEmail)}
          variant={fixedEmail ? 'filled' : undefined}
          error={errors.email?.message}
          required
        />
        <TextInput
          {...form.register('name')}
          label="Full name"
          autoComplete="name"
          error={errors.name?.message}
          required
        />
        <PasswordInput
          {...form.register('password')}
          label="Password"
          autoComplete="new-password"
          error={errors.password?.message}
          required
        />
        <PasswordInput
          {...form.register('confirmPassword')}
          label="Confirm password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          required
        />
        <Controller
          control={form.control}
          name="acceptTerms"
          render={({ field, fieldState }) => (
            <Checkbox
              checked={field.value}
              onChange={field.onChange}
              error={fieldState.error?.message}
              label={
                <>
                  I accept the <LegalLink page="terms">Terms of Service</LegalLink> and{' '}
                  <LegalLink page="privacy">Privacy Policy</LegalLink>
                </>
              }
            />
          )}
        />
        {errors.root && (
          <Alert color="red" variant="light">
            {errors.root.message}
          </Alert>
        )}
        <Button type="submit" loading={isSubmitting}>
          Create account
        </Button>
      </Stack>
    </form>
  );
};

export default SignUpForm;
