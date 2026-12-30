import { showNotification } from '@mantine/notifications';
import { handleApiErrors } from '@/lib/api';

/** Runs a change and says how it went. Resolves to whether it worked. */
export const runAction = async (
  action: () => Promise<unknown>,
  done: { title: string; message: string }
) => {
  try {
    await action();
    showNotification({ ...done, color: 'green' });
    return true;
  } catch (error) {
    showNotification({
      title: 'That did not work',
      message: handleApiErrors(error).detail,
      color: 'red',
    });
    return false;
  }
};
