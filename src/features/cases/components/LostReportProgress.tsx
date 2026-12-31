import { Alert } from '@mantine/core';
import { TablerIcon, TablerIconName } from '@/components';
import { LostCaseStage, LostReport } from '../types';

type Answer = { label: string; color: string; icon: TablerIconName; say: string };

/** What each stage means and what staff can tell the person asking. */
export const LOST_REPORT_STAGE: Record<LostCaseStage, Answer> = {
  NOT_SUBMITTED: {
    label: 'Not sent yet',
    color: 'gray',
    icon: 'pencil',
    say: 'They started this report but never sent it, so we are not looking yet. They can finish it in the app.',
  },
  SEARCHING: {
    label: 'Still looking',
    color: 'civicBlue',
    icon: 'search',
    say: 'No match yet. We keep looking and will notify them as soon as there is one.',
  },
  MATCHED: {
    label: 'Match found',
    color: 'civicGold',
    icon: 'bell',
    say: 'A document that looks like theirs was found. They should open the app to check and claim it.',
  },
  CLAIMED: {
    label: 'Claimed',
    color: 'teal',
    icon: 'fileCheck',
    say: 'They have already claimed a match. The app shows what is left to do.',
  },
  RETURNED: {
    label: 'Returned',
    color: 'civicGreen',
    icon: 'circleCheck',
    say: 'The document was given back to its owner.',
  },
};

export const LostReportProgress = ({ progress }: { progress: LostReport['progress'] }) => {
  const { label, color, icon, say } = LOST_REPORT_STAGE[progress.stage];
  return (
    <Alert
      variant="light"
      color={color}
      icon={<TablerIcon name={icon} size={16} />}
      title={progress.heldBy ? `${label}, at ${progress.heldBy.name}` : label}
    >
      {say}
    </Alert>
  );
};
