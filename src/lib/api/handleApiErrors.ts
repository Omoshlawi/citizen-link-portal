import { isAxiosError } from 'axios';

/** Every message under a field; the API nests them for lists and objects. */
const collectMessages = (value: unknown): string[] => {
  if (Array.isArray(value)) {
    return value.flatMap(collectMessages);
  }
  if (value && typeof value === 'object') {
    return Object.values(value).flatMap(collectMessages);
  }
  return typeof value === 'string' ? [value] : [];
};

const handleApiErrors = <T extends Record<string, unknown>>(
  error: any
): { [field in keyof T]?: string } & { detail?: string } => {
  if (isAxiosError(error)) {
    if (error.response?.status === 400 && error.response?.data?.errors) {
      return Object.entries((error.response?.data ?? {})?.errors ?? {}).reduce(
        (prev, [key, value]) => {
          const message = collectMessages(value).join(', ');
          return { ...prev, [key === '_errors' ? 'detail' : key]: message };
        },
        {}
      );
    }
    return {
      detail:
        error?.response?.data?.detail ??
        error?.response?.data?.message ??
        error.message ??
        'Unknown error occured',
    };
  }
  return {
    detail: error?.message ?? 'Unknown error occured',
  };
};
export default handleApiErrors;
