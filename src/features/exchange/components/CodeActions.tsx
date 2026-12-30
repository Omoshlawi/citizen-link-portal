import React, { useState } from 'react';
import { Button, Group } from '@mantine/core';
import { closeModal, openModal } from '@mantine/modals';
import { showNotification } from '@mantine/notifications';
import { TablerIcon } from '@/components';
import { useOrganizationPermissions } from '@/features/organization-context/hooks';
import { handleApiErrors } from '@/lib/api';
import EnterCodeForm from '../forms/EnterCodeForm';
import ReasonForm from '../forms/ReasonForm';
import { useExchangeApi } from '../hooks/useExchanges';
import { CaseLookup, ExchangeDirection, ExchangeMethod, ExchangeStatus } from '../types';

/** Every step staff can take on the exchange of a looked-up document. */
export const CodeActions: React.FC<{ found: CaseLookup }> = ({ found }) => {
  const { mayHandle } = useOrganizationPermissions();
  const { issueCode, cancelCode, failDelivery, downloadDeliveryLabel } = useExchangeApi();
  const [busy, setBusy] = useState(false);
  const { exchange, actions, foundCaseId } = found;

  if (!exchange) {
    return null;
  }
  const { direction, exchangeNumber, method, status } = exchange;
  const isInbound = direction === ExchangeDirection.INBOUND;
  const person = isInbound ? 'finder' : 'owner';
  const target = { direction, exchangeNumber, foundCaseId };

  if (!mayHandle(isInbound ? 'receive' : 'handover')) {
    return null;
  }

  const run = async (step: () => Promise<void>, done?: { title: string; message: string }) => {
    setBusy(true);
    try {
      await step();
      if (done) {
        showNotification({ ...done, color: 'green' });
      }
    } catch (error) {
      showNotification({
        title: 'That did not work',
        message: handleApiErrors(error).detail,
        color: 'red',
      });
    } finally {
      setBusy(false);
    }
  };

  const sendCode = () =>
    run(() => issueCode(target), {
      title: 'Code sent',
      message:
        method === ExchangeMethod.COURIER_DELIVERY
          ? 'Print the label and attach it before the courier leaves.'
          : `Ask the ${person} to read it out to you.`,
    });

  const openEnterCode = () => {
    const id = openModal({
      title: 'Enter handover code',
      children: <EnterCodeForm target={target} onClose={() => closeModal(id)} />,
    });
  };

  const openRevoke = () => {
    const id = openModal({
      title: 'Cancel the code',
      children: (
        <ReasonForm
          explain={`The code stops working and the ${person} is told. The appointment stays, so you can send a new one.`}
          placeholder="e.g. Sent before they arrived"
          submitLabel="Cancel code"
          onSubmit={(reason) => cancelCode(target, reason)}
          onClose={() => closeModal(id)}
        />
      ),
    });
  };

  const openFailed = () => {
    const id = openModal({
      title: 'Delivery failed',
      children: (
        <ReasonForm
          explain="The owner is told and can arrange another delivery if they have attempts left."
          placeholder="e.g. Nobody was home"
          submitLabel="Record failure"
          onSubmit={(reason) => failDelivery(exchangeNumber, reason)}
          onClose={() => closeModal(id)}
        />
      ),
    });
  };

  const isOutForDelivery =
    method === ExchangeMethod.COURIER_DELIVERY && status === ExchangeStatus.IN_PROGRESS;

  return (
    <Group gap="xs">
      {actions.includes('ENTER_CODE') && (
        <Button
          size="sm"
          leftSection={<TablerIcon name="circleCheck" size={14} />}
          onClick={openEnterCode}
        >
          Enter code
        </Button>
      )}
      {actions.includes('ISSUE_CODE') && (
        <Button
          size="sm"
          leftSection={<TablerIcon name="send" size={14} />}
          loading={busy}
          onClick={sendCode}
        >
          Send code
        </Button>
      )}
      {isOutForDelivery && (
        <Button
          size="sm"
          variant="light"
          leftSection={<TablerIcon name="printer" size={14} />}
          loading={busy}
          onClick={() => run(() => downloadDeliveryLabel(exchangeNumber))}
        >
          Delivery label
        </Button>
      )}
      {actions.includes('RESEND_CODE') && (
        <Button size="sm" variant="light" loading={busy} onClick={sendCode}>
          Send a new code
        </Button>
      )}
      {isOutForDelivery && (
        <Button size="sm" variant="light" color="orange" onClick={openFailed}>
          Delivery failed
        </Button>
      )}
      {actions.includes('REVOKE_CODE') && (
        <Button size="sm" variant="subtle" color="red" onClick={openRevoke}>
          Cancel code
        </Button>
      )}
    </Group>
  );
};
