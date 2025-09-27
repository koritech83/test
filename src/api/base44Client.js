import { createClient } from '@base44/sdk';
// import { getAccessToken } from '@base44/sdk/utils/auth-utils';

// Create a client with authentication required
export const base44 = createClient({
  //appId: "68ab155e593a34f217b4f597",
  appId: "689c22e5977c731b31b59c30", 
  requiresAuth: true // Ensure authentication is required for all operations
});
