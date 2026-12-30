import {
  adminClient,
  jwtClient,
  organizationClient,
  twoFactorClient,
  usernameClient,
} from 'better-auth/client/plugins';
import { createAuthClient } from 'better-auth/react';

export const authClient = createAuthClient({
  plugins: [
    adminClient(),
    usernameClient(),
    jwtClient(),
    twoFactorClient(),
    organizationClient({ teams: { enabled: true }, dynamicAccessControl: { enabled: true } }),
  ],
});
const useAuthClent = () => {
  return authClient;
};

export default useAuthClent;
