import React, { useState } from 'react';
import { Alert, Button, Group, Select, Stack, Text, Textarea } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { TablerIcon } from '@/components';
import { useTransitionReasons } from '@/features/status-transitions/hooks';
import { handleApiErrors } from '@/lib/api';
import { cancelOperation, rejectOperation } from '../hooks/useCustody';
import { DocumentOperation, DocumentOperationStatus } from '../types';

const COPY = {
  reject: {
    explain: 'It goes back to draft, so it can be corrected and sent again.',
    submit: 'Send back',
    done: 'Sent back to draft',
    toStatus: DocumentOperationStatus.REJECTED,
    run: rejectOperation,
  },
  cancel: {
    explain: 'Nothing is moved, and this can’t be undone.',
    submit: 'Cancel operation',
    done: 'Operation cancelled',
    toStatus: DocumentOperationStatus.CANCELLED,
    run: cancelOperation,
  },
};

interface OperationReasonFormProps {
  operation: DocumentOperation;
  kind: keyof typeof COPY;
  onClose: () => void;
}

/** Stops an operation, recording why. */
const OperationReasonForm: React.FC<OperationReasonFormProps> = ({ operation, kind, onClose }) => {
  const copy = COPY[kind];
  const { reasons } = useTransitionReasons({
    entityType: 'DocumentOperation',
    fromStatus: operation.status,
    toStatus: copy.toStatus,
    auto: 'false',
  });
  const [reasonCode, setReasonCode] = useState<string | null>(null);
  const [comment, setComment] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!reasonCode) {
      return;
    }
    setError(null);
    setIsLoading(true);
    try {
      await copy.run(operation.id, { reasonCode, comment: comment.trim() || undefined });
      showNotification({ title: copy.done, message: operation.operationNumber, color: 'teal' });
      onClose();
    } catch (err) {
      setError(handleApiErrors(err).detail ?? 'That did not work. Try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Stack p="md" h="100%" justify="space-between">
      <Stack gap="md">
        <Text size="sm" c="dimmed">
          {copy.explain}
        </Text>
        <Select
          label="Reason"
          placeholder="Select a reason"
          data={reasons.map(({ code, label }) => ({ value: code, label }))}
          value={reasonCode}
          onChange={setReasonCode}
          required
        />
        <Textarea
          label="Comment"
          placeholder="Optional"
          value={comment}
          onChange={(e) => setComment(e.currentTarget.value)}
          autosize
          minRows={3}
        />
        {error && (
          <Alert variant="light" color="red" icon={<TablerIcon name="alertTriangle" size={16} />}>
            {error}
          </Alert>
        )}
      </Stack>
      <Group gap={1}>
        <Button flex={1} variant="default" radius={0} onClick={onClose} disabled={isLoading}>
          Go back
        </Button>
        <Button
          flex={1}
          radius={0}
          color="red"
          loading={isLoading}
          disabled={!reasonCode}
          onClick={handleSubmit}
        >
          {copy.submit}
        </Button>
      </Group>
    </Stack>
  );
};

export default OperationReasonForm;
