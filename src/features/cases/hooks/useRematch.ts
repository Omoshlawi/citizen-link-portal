import { useState } from 'react';
import { showNotification } from '@mantine/notifications';
import { handleApiErrors, mutate } from '@/lib/api';
import { CaseType } from '../types';
import { useDocumentCaseApi } from './useDocumentCases';

/** Matching runs in the background and usually takes a few seconds. */
const REFRESH_AFTER_MS = 5_000;

/** Looks for matches to a case again. New ones are notified by the server, to both sides. */
export const useRematch = (caseId: string, caseType: CaseType) => {
  const api = useDocumentCaseApi();
  const [isMatching, setIsMatching] = useState(false);

  const rematch = async () => {
    setIsMatching(true);
    try {
      await api.rematch(caseId, caseType);
      showNotification({
        title: 'Checking for matches',
        message:
          caseType === CaseType.LOST
            ? 'This takes a few seconds. The owner is notified if there is a new match.'
            : 'This takes a few seconds. New matches show on the Matches page.',
        color: 'green',
      });
      setTimeout(() => {
        mutate('/documents/cases');
        mutate('/matching');
        setIsMatching(false);
      }, REFRESH_AFTER_MS);
    } catch (error) {
      showNotification({
        title: 'Could not check for matches',
        message: handleApiErrors(error).detail ?? 'Please try again.',
        color: 'red',
        position: 'top-right',
      });
      setIsMatching(false);
    }
  };

  return { rematch, isMatching };
};
