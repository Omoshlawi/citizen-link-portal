import { TablerIconName } from '@/components';

/** Maps each backend operation code to a Tabler icon name. */
export const OPERATION_ICONS: Record<string, TablerIconName> = {
  RECEIPT: 'packageImport',
  TRANSFER_OUT: 'arrowRight',
  TRANSFER_IN: 'arrowLeft',
  REQUISITION: 'clipboardList',
  HANDOVER: 'userCheck',
  DISPOSAL: 'trash',
  RETURN: 'arrowBack',
};

export const getOperationIcon = (code: string): TablerIconName => OPERATION_ICONS[code] ?? 'bolt';
