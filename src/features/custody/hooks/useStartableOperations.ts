import { useOrganizationPermissions } from '@/features/organization-context/hooks';
import { OPERATION_ACTION } from '../utils/operationLabels';
import { useDocumentOperationTypes } from './useCustody';

/** The operations this person's role lets them start in the active organization. */
export const useStartableOperations = () => {
  const { mayHandle, isLoading: permissionsLoading } = useOrganizationPermissions();
  const { operationTypes, isLoading } = useDocumentOperationTypes({ limit: 50 });
  return {
    operationTypes: operationTypes.filter(({ code }) => {
      const action = OPERATION_ACTION[code];
      return action && mayHandle(action);
    }),
    isLoading: permissionsLoading || isLoading,
  };
};
