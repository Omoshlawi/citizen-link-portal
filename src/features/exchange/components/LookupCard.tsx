import React, { useState } from 'react';
import {
  Alert,
  Badge,
  Button,
  Card,
  CloseButton,
  Divider,
  Group,
  SimpleGrid,
  Skeleton,
  Stack,
  Text,
  TextInput,
} from '@mantine/core';
import { StatusBadge, TablerIcon } from '@/components';
import { handleApiErrors } from '@/lib/api';
import { formatDateTime } from '@/lib/utils/helpers';
import { useCaseLookup } from '../hooks/useExchanges';
import { CaseLookup, EXCHANGE_METHOD_LABEL, ExchangeDirection } from '../types';
import { CodeActions } from './CodeActions';

const Detail: React.FC<{ label: string; value: string | null }> = ({ label, value }) => (
  <Stack gap={0}>
    <Text size="xs" c="dimmed">
      {label}
    </Text>
    <Text size="sm" fw={600}>
      {value ?? '—'}
    </Text>
  </Stack>
);

const LookupResult: React.FC<{ found: CaseLookup }> = ({ found }) => {
  const { exchange } = found;
  return (
    <Stack gap="md">
      <Group justify="space-between">
        <Text fw={700} ff="monospace">
          {found.caseNumber}
        </Text>
        <StatusBadge status={found.custodyStatus} />
      </Group>
      <SimpleGrid cols={{ base: 1, xs: 3 }}>
        <Detail label="Document" value={found.documentType} />
        <Detail label="Name on it" value={found.maskedName} />
        <Detail label="Number on it" value={found.maskedNumber} />
      </SimpleGrid>

      {exchange ? (
        <>
          <Divider />
          <Group gap="xs">
            <Badge
              variant="light"
              color={exchange.direction === ExchangeDirection.INBOUND ? 'civicBlue' : 'teal'}
            >
              {exchange.direction === ExchangeDirection.INBOUND ? 'Coming in' : 'Going out'}
            </Badge>
            <Text size="sm">{EXCHANGE_METHOD_LABEL[exchange.method]}</Text>
            <Text size="sm" c="dimmed" ff="monospace">
              {exchange.exchangeNumber}
            </Text>
          </Group>
          {exchange.codeExpiresAt && (
            <Text size="sm" c="dimmed">
              Code valid until {formatDateTime(exchange.codeExpiresAt)}
              {exchange.attemptsLeft !== null && ` · ${exchange.attemptsLeft} attempt(s) left`}
            </Text>
          )}
          {found.paymentRequired && (
            <Alert
              color="yellow"
              variant="light"
              icon={<TablerIcon name="alertCircle" size={16} />}
            >
              The owner has to pay in the app before you can hand this over.
            </Alert>
          )}
          <CodeActions found={found} />
        </>
      ) : (
        <Text size="sm" c="dimmed">
          Held here. Nobody has arranged to collect it yet.
        </Text>
      )}
    </Stack>
  );
};

interface LookupCardProps {
  number: string | null;
  onChange: (number: string | null) => void;
}

/** Finds the document someone at the counter has come about. */
export const LookupCard: React.FC<LookupCardProps> = ({ number, onChange }) => {
  const { found, error, isLoading } = useCaseLookup(number);
  const [input, setInput] = useState(number ?? '');

  return (
    <Card withBorder>
      <Stack gap="md">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onChange(input.trim() || null);
          }}
        >
          <Group align="flex-end" gap="xs" wrap="nowrap">
            <TextInput
              flex={1}
              label="Find by number"
              description="The full case, claim or appointment number from the person's app"
              value={input}
              onChange={(e) => setInput(e.currentTarget.value)}
              leftSection={<TablerIcon name="search" size={16} />}
              rightSection={
                input && (
                  <CloseButton
                    size="sm"
                    aria-label="Clear"
                    onClick={() => {
                      setInput('');
                      onChange(null);
                    }}
                  />
                )
              }
              autoFocus
            />
            <Button type="submit" disabled={!input.trim()}>
              Find
            </Button>
          </Group>
        </form>
        {isLoading && <Skeleton height={90} />}
        {Boolean(error) && !isLoading && (
          <Alert color="red" variant="light" icon={<TablerIcon name="alertCircle" size={16} />}>
            {error.response?.status === 404
              ? 'Nothing found with that number. Check it, or the document may be held somewhere else.'
              : handleApiErrors(error).detail}
          </Alert>
        )}
        {found && !isLoading && <LookupResult found={found} />}
      </Stack>
    </Card>
  );
};
