/**
 * Centralized public environment configuration for the Bechedaw.com frontend client.
 */
export const clientEnv = {
  apiUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api",
  authUrl: process.env.NEXT_PUBLIC_AUTH_URL || "http://localhost:5000",
  appUrl: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
} as const;
