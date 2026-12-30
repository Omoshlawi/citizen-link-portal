import React, { useState } from 'react';
import { Alert, Button, Group, Stack, Text, Textarea } from '@mantine/core';
import { TablerIcon } from '@/components';
import { handleApiErrors } from '@/lib/api';

const MIN_LENGTH = 5;

interface ReasonFormProps {
  explain: string;
  placeholder: string;
  submitLabel: string;
  onSubmit: (reason: string) => Promise<void>;
  onClose: () => void;
}

/** Asks why before stopping something. */
const ReasonForm: React.FC<ReasonFormProps> = ({
  explain,
  placeholder,
  submitLabel,
  onSubmit,
  onClose,
}) => {
  const [reason, setReason] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isReady = reason.trim().length >= MIN_LENGTH;

  const handleSubmit = async () => {
    setError(null);
    setIsLoading(true);
    try {
      await onSubmit(reason.trim());
      onClose();
    } catch (err) {
      setError(handleApiErrors(err).detail ?? 'That did not work. Try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Stack gap="md">
      <Text size="sm" c="dimmed">
        {explain}
      </Text>
      <Textarea
        label="Reason"
        description={`At least ${MIN_LENGTH} characters`}
        placeholder={placeholder}
        value={reason}
        onChange={(e) => setReason(e.currentTarget.value)}
        autosize
        minRows={3}
        required
        data-autofocus
      />
      {error && (
        <Alert variant="light" color="red" icon={<TablerIcon name="alertTriangle" size={16} />}>
          {error}
        </Alert>
      )}
      <Group justify="flex-end">
        <Button variant="default" onClick={onClose} disabled={isLoading}>
          Go back
        </Button>
        <Button color="orange" loading={isLoading} disabled={!isReady} onClick={handleSubmit}>
          {submitLabel}
        </Button>
      </Group>
    </Stack>
  );
};

export default ReasonForm;
