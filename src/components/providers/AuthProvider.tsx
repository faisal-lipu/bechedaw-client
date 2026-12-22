"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { apiFetch, clearCachedJwt, setCachedJwt } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import type { UserProfile } from "@/types/marketplace";

interface AuthContextValue {
  user: UserProfile | null;
  isLoading: boolean;
  refreshUser: () => Promise<UserProfile | null>;
  hydrateUserFromAuth: (rawUser: Record<string, unknown>) => UserProfile;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function mapAuthUserToProfile(raw: Record<string, unknown>): UserProfile {
  return {
    id: String(raw.id || ""),
    name: String(raw.name || "User"),
    email: String(raw.email || ""),
    profileImage: typeof raw.image === "string" ? raw.image : typeof raw.profileImage === "string" ? raw.profileImage : "",
    phone: typeof raw.phone === "string" ? raw.phone : "",
    address: typeof raw.address === "string" ? raw.address : "",
    role: (raw.role as UserProfile["role"]) || "user",
    sellerStatus: (raw.sellerStatus as UserProfile["sellerStatus"]) ?? null,
    businessName: typeof raw.businessName === "string" ? raw.businessName : "",
    businessDescription: typeof raw.businessDescription === "string" ? raw.businessDescription : "",
    isBanned: Boolean(raw.isBanned),
    wishlist: Array.isArray(raw.wishlist) ? (raw.wishlist as string[]) : [],
  };
}

async function fetchCurrentUser(): Promise<UserProfile | null> {
  try {
    let prefetchedJwt: string | null = null;
    const sessionRes = await authClient.getSession({
      fetchOptions: {
        onSuccess(ctx) {
          const jwt = ctx.response.headers.get("set-auth-jwt");
          if (jwt) {
            prefetchedJwt = jwt;
          }
        },
      },
    });
    if (!sessionRes.data?.session) {
      clearCachedJwt();
      return null;
    }

    if (prefetchedJwt) {
      setCachedJwt(prefetchedJwt);
    }

    return await apiFetch<UserProfile>("/me", { authRequired: true });
  } catch {
    clearCachedJwt();
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async (): Promise<UserProfile | null> => {
    const profile = await fetchCurrentUser();
    setUser(profile);
    setIsLoading(false);
    return profile;
  }, []);

  const hydrateUserFromAuth = useCallback((rawUser: Record<string, unknown>): UserProfile => {
    const profile = mapAuthUserToProfile(rawUser);
    setUser(profile);
    setIsLoading(false);
    return profile;
  }, []);

  useEffect(() => {
    let active = true;
    fetchCurrentUser().then((profile) => {
      if (active) {
        setUser(profile);
        setIsLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleSignOut = useCallback(async () => {
    try {
      await authClient.signOut();
    } finally {
      clearCachedJwt();
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      refreshUser,
      hydrateUserFromAuth,
      signOut: handleSignOut,
    }),
    [user, isLoading, refreshUser, hydrateUserFromAuth, handleSignOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return context;
}
