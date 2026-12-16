"use client";

import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";
import { clientEnv } from "@/lib/env";

export const authClient = createAuthClient({
  baseURL: clientEnv.authUrl,
  fetchOptions: {
    credentials: "include",
  },
  plugins: [jwtClient()],
});
