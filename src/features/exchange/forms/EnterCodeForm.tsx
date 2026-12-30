import React, { useState } from 'react';
import { Alert, Button, Group, PinInput, Stack, Text } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { TablerIcon } from '@/components';
import { handleApiErrors } from '@/lib/api';
import { useExchangeApi } from '../hooks/useExchanges';
import { ExchangeDirection, ExchangeTarget } from '../types';

const AUTOFOCUS = { 'data-autofocus': true };

interface EnterCodeFormProps {
  target: ExchangeTarget;
  onClose: () => void;
}

/** Confirms a handover with the code the finder or owner reads out. */
const EnterCodeForm: React.FC<EnterCodeFormProps> = ({ target, onClose }) => {
  const { verifyCode } = useExchangeApi();
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isInbound = target.direction === ExchangeDirection.INBOUND;

  const handleConfirm = async (entered: string) => {
    setError(null);
    setIsLoading(true);
    try {
      await verifyCode(target, entered);
      showNotification({
        title: isInbound ? 'Document received' : 'Document handed over',
        message: isInbound ? 'It is now held here.' : 'It is back with its owner.',
        color: 'green',
      });
      onClose();
    } catch (err) {
      setError(handleApiErrors(err).detail ?? 'That code did not work.');
      setCode('');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Stack gap="md">
      <Text size="sm" c="dimmed">
        Ask the {isInbound ? 'finder' : 'owner'} to read out the 6-digit code in their app.
      </Text>
      <Group justify="center">
        <PinInput
          length={6}
          type="number"
          size="xl"
          value={code}
          onChange={setCode}
          onComplete={handleConfirm}
          disabled={isLoading}
          // The dialog moves focus to this when it opens
          getInputProps={(index) => (index === 0 ? AUTOFOCUS : {})}
        />
      </Group>
      {error && (
        <Alert variant="light" color="red" icon={<TablerIcon name="alertTriangle" size={16} />}>
          {error}
        </Alert>
      )}
      <Group justify="flex-end">
        <Button variant="default" onClick={onClose} disabled={isLoading}>
          Go back
        </Button>
        <Button
          loading={isLoading}
          disabled={code.length !== 6}
          onClick={() => handleConfirm(code)}
        >
          Confirm
        </Button>
      </Group>
    </Stack>
  );
};

export default EnterCodeForm;
