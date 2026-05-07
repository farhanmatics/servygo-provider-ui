"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  DEMO_ACCOUNTS,
  DEMO_OTP,
  PENDING_CHALLENGE_KEY,
  PERSONA_OVERRIDE_KEY,
  SESSION_STORAGE_KEY,
  SESSION_TTL_MS,
} from "./constants";
import type {
  ActivationStatus,
  AuthSession,
  AuthUser,
  OrganizationSummary,
  OtpChallenge,
  OtpChannel,
  OtpPurpose,
  ProviderPersona,
  WorkerInvite,
} from "./types";

type RequestOtpInput = {
  channel: OtpChannel;
  destination: string;
  purpose: OtpPurpose;
  persona?: ProviderPersona;
  bootstrap?: OtpChallenge["bootstrap"];
};

type VerifyOtpInput = {
  challengeId: string;
  code: string;
};

type RegisterInput = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  persona: "individual" | "company";
  organizationName?: string; // required for company
  channel: OtpChannel;
};

type AcceptInviteInput = {
  invite: WorkerInvite;
  firstName: string;
  lastName: string;
  phone: string;
  channel: OtpChannel;
};

type AuthContextValue = {
  session: AuthSession | null;
  user: AuthUser | null;
  persona: ProviderPersona | null;
  status: "loading" | "authenticated" | "guest";

  /** In-flight OTP challenge (rehydrated from sessionStorage on mount). */
  pendingChallenge: OtpChallenge | null;

  requestOtp: (input: RequestOtpInput) => Promise<OtpChallenge>;
  verifyOtp: (input: VerifyOtpInput) => Promise<AuthSession>;

  /** Self-registration — individual pros + company admins. Workers use `acceptInvite`. */
  register: (input: RegisterInput) => Promise<OtpChallenge>;

  /** Worker-only entry point: redeems an invite token and issues an OTP. */
  acceptInvite: (input: AcceptInviteInput) => Promise<OtpChallenge>;

  /** Mock social login — bootstraps a session for the persona asked for. */
  signInWithProvider: (
    provider: "google" | "apple",
    persona?: ProviderPersona
  ) => Promise<AuthSession>;

  /** Patches user fields during onboarding. */
  patchUser: (patch: Partial<AuthUser>) => void;
  completeOnboarding: () => void;

  /**
   * Dev-only helper to simulate admin verification outcomes
   * (pending → active / rejected). Real flow lives server-side.
   */
  setActivationStatus: (status: ActivationStatus, note?: string) => void;

  /** Toggle the shift-active state shown in the topbar / mobile pill. */
  setShiftActive: (active: boolean) => void;

  /**
   * Dev-only persona override. Lets the demo hop between Individual / Company
   * / Worker dashboards without signing out. Persisted to localStorage so
   * refreshes preserve the illusion.
   */
  switchPersona: (persona: ProviderPersona) => void;

  signOut: () => void;
  clearPendingChallenge: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

/* --------------------------------------------------------------------------
 * Demo fixtures
 * ------------------------------------------------------------------------ */

const DEMO_ORG: OrganizationSummary = {
  id: DEMO_ACCOUNTS.company.organizationId,
  legalName: "BrightSquare Services Inc.",
  displayName: DEMO_ACCOUNTS.company.organizationName,
  logoUrl: null,
  categories: ["cleaning", "lawn"],
  territories: ["Saskatoon Metro", "Warman"],
  verificationStatus: "verified",
  subscriptionTier: "growth",
};

function seedUser(persona: ProviderPersona): AuthUser {
  const now = new Date().toISOString();
  if (persona === "company") {
    const a = DEMO_ACCOUNTS.company;
    return {
      id: a.id,
      persona: "company",
      firstName: a.firstName,
      lastName: a.lastName,
      email: a.email,
      phone: a.phone,
      onboardingComplete: true,
      activationStatus: "active",
      organization: DEMO_ORG,
      ratingAverage: 4.8,
      ratingCount: 214,
      shiftActive: false,
      createdAt: now,
    };
  }
  if (persona === "worker") {
    const a = DEMO_ACCOUNTS.worker;
    return {
      id: a.id,
      persona: "worker",
      firstName: a.firstName,
      lastName: a.lastName,
      email: a.email,
      phone: a.phone,
      onboardingComplete: true,
      activationStatus: "active",
      organization: DEMO_ORG,
      workerTitle: a.workerTitle,
      workerActive: true,
      ratingAverage: 4.9,
      ratingCount: 87,
      shiftActive: true,
      createdAt: now,
    };
  }
  const a = DEMO_ACCOUNTS.individual;
  return {
    id: a.id,
    persona: "individual",
    firstName: a.firstName,
    lastName: a.lastName,
    email: a.email,
    phone: a.phone,
    onboardingComplete: true,
    activationStatus: "active",
    ratingAverage: 4.7,
    ratingCount: 63,
    shiftActive: false,
    createdAt: now,
  };
}

/* --------------------------------------------------------------------------
 * Storage helpers
 * ------------------------------------------------------------------------ */

function loadSession(): AuthSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    if (parsed.expiresAt < Date.now()) {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function persistSession(session: AuthSession | null) {
  if (typeof window === "undefined") return;
  if (!session) {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
    return;
  }
  window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
}

function loadPendingChallenge(): OtpChallenge | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(PENDING_CHALLENGE_KEY);
    return raw ? (JSON.parse(raw) as OtpChallenge) : null;
  } catch {
    return null;
  }
}

function persistPendingChallenge(c: OtpChallenge | null) {
  if (typeof window === "undefined") return;
  if (!c) {
    window.sessionStorage.removeItem(PENDING_CHALLENGE_KEY);
    return;
  }
  window.sessionStorage.setItem(PENDING_CHALLENGE_KEY, JSON.stringify(c));
}

function loadPersonaOverride(): ProviderPersona | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PERSONA_OVERRIDE_KEY);
    if (raw === "individual" || raw === "company" || raw === "worker") {
      return raw;
    }
    return null;
  } catch {
    return null;
  }
}

function persistPersonaOverride(p: ProviderPersona | null) {
  if (typeof window === "undefined") return;
  if (!p) {
    window.localStorage.removeItem(PERSONA_OVERRIDE_KEY);
    return;
  }
  window.localStorage.setItem(PERSONA_OVERRIDE_KEY, p);
}

function makeChallenge(input: RequestOtpInput): OtpChallenge {
  return {
    id: `otp_${Math.random().toString(36).slice(2, 10)}`,
    channel: input.channel,
    destination: input.destination,
    purpose: input.purpose,
    persona: input.persona,
    bootstrap: input.bootstrap,
    issuedAt: Date.now(),
  };
}

/**
 * Creates a fresh provider user from the OTP bootstrap payload. Used on the
 * register + invite flows so what the user typed into the form is what lands
 * in the newly-minted account.
 */
function hydrateUserFromBootstrap(
  bootstrap: NonNullable<OtpChallenge["bootstrap"]>
): AuthUser {
  const now = new Date().toISOString();
  const base: AuthUser = {
    id: `usr_${Math.random().toString(36).slice(2, 10)}`,
    persona: bootstrap.persona,
    firstName: bootstrap.firstName,
    lastName: bootstrap.lastName,
    email: bootstrap.email,
    phone: bootstrap.phone,
    onboardingComplete: false,
    activationStatus: "onboarding",
    createdAt: now,
  };

  if (bootstrap.persona === "company") {
    base.organization = {
      id: `org_${Math.random().toString(36).slice(2, 10)}`,
      legalName: bootstrap.organizationName ?? "Untitled Company",
      displayName: bootstrap.organizationName ?? "Untitled Company",
      logoUrl: null,
      categories: [],
      territories: [],
      verificationStatus: "pending",
      subscriptionTier: "starter",
    };
  }

  if (bootstrap.persona === "worker") {
    base.organization = DEMO_ORG;
    base.workerActive = true;
  }

  return base;
}

/* --------------------------------------------------------------------------
 * Provider
 * ------------------------------------------------------------------------ */

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [pendingChallenge, setPendingChallenge] =
    useState<OtpChallenge | null>(null);
  const [status, setStatus] = useState<AuthContextValue["status"]>("loading");

  // One-shot hydration on first mount. We set state synchronously here on
  // purpose: reading `localStorage` before render would cause a server/client
  // hydration mismatch. The `react-hooks/set-state-in-effect` rule is
  // disabled for this block because this is the canonical "load
  // persisted auth state" pattern.
  useEffect(() => {
    const loaded = loadSession();
    const override = loadPersonaOverride();
    const pending = loadPendingChallenge();

    if (override && !loaded) {
      const user = seedUser(override);
      const now = Date.now();
      const minted: AuthSession = {
        user,
        issuedAt: now,
        expiresAt: now + SESSION_TTL_MS,
      };
      persistSession(minted);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- initial hydration from localStorage, see comment above
      setSession(minted);
      setStatus("authenticated");
    } else if (override && loaded && loaded.user.persona !== override) {
      const user = seedUser(override);
      const now = Date.now();
      const reseated: AuthSession = {
        user,
        issuedAt: now,
        expiresAt: now + SESSION_TTL_MS,
      };
      persistSession(reseated);
      setSession(reseated);
      setStatus("authenticated");
    } else {
      setSession(loaded);
      setStatus(loaded ? "authenticated" : "guest");
    }
    setPendingChallenge(pending);
  }, []);

  const requestOtp = useCallback<AuthContextValue["requestOtp"]>(
    async (input) => {
      await new Promise((r) => setTimeout(r, 350));
      const challenge = makeChallenge(input);
      setPendingChallenge(challenge);
      persistPendingChallenge(challenge);
      return challenge;
    },
    []
  );

  const register = useCallback<AuthContextValue["register"]>(
    async ({
      firstName,
      lastName,
      email,
      phone,
      persona,
      organizationName,
      channel,
    }) => {
      return requestOtp({
        channel,
        destination: channel === "email" ? email : phone,
        purpose: "register",
        persona,
        bootstrap: {
          firstName,
          lastName,
          email,
          phone,
          persona,
          organizationName,
        },
      });
    },
    [requestOtp]
  );

  const acceptInvite = useCallback<AuthContextValue["acceptInvite"]>(
    async ({ invite, firstName, lastName, phone, channel }) => {
      return requestOtp({
        channel,
        destination: channel === "email" ? invite.invitedEmail : phone,
        purpose: "invite",
        persona: "worker",
        bootstrap: {
          firstName,
          lastName,
          email: invite.invitedEmail,
          phone,
          persona: "worker",
          inviteToken: invite.token,
        },
      });
    },
    [requestOtp]
  );

  const verifyOtp = useCallback<AuthContextValue["verifyOtp"]>(
    async ({ challengeId, code }) => {
      await new Promise((r) => setTimeout(r, 450));
      if (code !== DEMO_OTP) {
        throw new Error("Invalid code. For the demo, use 123456.");
      }
      const challenge = pendingChallenge;
      if (!challenge || challenge.id !== challengeId) {
        throw new Error("This verification has expired. Please start over.");
      }

      // For register / invite we hydrate a fresh user from bootstrap and start
      // them in onboarding. For login / social / reset we load the demo
      // account that matches the target persona (or default to individual).
      let baseUser: AuthUser;
      if (
        (challenge.purpose === "register" || challenge.purpose === "invite") &&
        challenge.bootstrap
      ) {
        baseUser = hydrateUserFromBootstrap(challenge.bootstrap);
      } else {
        baseUser = seedUser(challenge.persona ?? "individual");
      }

      const onboardingComplete =
        challenge.purpose === "login" || challenge.purpose === "social"
          ? true
          : baseUser.onboardingComplete;

      const now = Date.now();
      const nextSession: AuthSession = {
        user: { ...baseUser, onboardingComplete },
        issuedAt: now,
        expiresAt: now + SESSION_TTL_MS,
      };

      setSession(nextSession);
      setStatus("authenticated");
      persistSession(nextSession);

      if (challenge.purpose !== "reset") {
        setPendingChallenge(null);
        persistPendingChallenge(null);
      }
      return nextSession;
    },
    [pendingChallenge]
  );

  const signInWithProvider = useCallback<
    AuthContextValue["signInWithProvider"]
  >(async (provider, persona = "individual") => {
    await new Promise((r) => setTimeout(r, 800));
    const baseUser: AuthUser = {
      ...seedUser(persona),
      id: `usr_${provider}_${Math.random().toString(36).slice(2, 8)}`,
      firstName: provider === "google" ? "Jordan" : "Riley",
      lastName: provider === "google" ? "Lee" : "Park",
      email:
        provider === "google"
          ? "jordan.lee@gmail.test"
          : "riley.park@icloud.test",
      onboardingComplete: false, // first-time social → onboard
    };
    const now = Date.now();
    const nextSession: AuthSession = {
      user: baseUser,
      issuedAt: now,
      expiresAt: now + SESSION_TTL_MS,
    };
    setSession(nextSession);
    setStatus("authenticated");
    persistSession(nextSession);
    return nextSession;
  }, []);

  const patchUser = useCallback<AuthContextValue["patchUser"]>((patch) => {
    setSession((prev) => {
      if (!prev) return prev;
      const next: AuthSession = {
        ...prev,
        user: { ...prev.user, ...patch },
      };
      persistSession(next);
      return next;
    });
  }, []);

  const completeOnboarding = useCallback<
    AuthContextValue["completeOnboarding"]
  >(() => {
    setSession((prev) => {
      if (!prev) return prev;
      // Fresh onboarders flip to `pending-verification`. Users who
      // already had `active` status (demo accounts, persona-switch) keep
      // it so the rest of the demo stays walkable.
      const prevStatus = prev.user.activationStatus;
      const activationStatus: ActivationStatus =
        prevStatus === "active" ? "active" : "pending-verification";
      const next: AuthSession = {
        ...prev,
        user: {
          ...prev.user,
          onboardingComplete: true,
          activationStatus,
          onboardingSubmittedAt:
            prev.user.onboardingSubmittedAt ?? new Date().toISOString(),
        },
      };
      persistSession(next);
      return next;
    });
  }, []);

  const setActivationStatus = useCallback<
    AuthContextValue["setActivationStatus"]
  >((status, note) => {
    setSession((prev) => {
      if (!prev) return prev;
      const next: AuthSession = {
        ...prev,
        user: {
          ...prev.user,
          activationStatus: status,
          activationNote: note ?? prev.user.activationNote,
        },
      };
      persistSession(next);
      return next;
    });
  }, []);

  const setShiftActive = useCallback<AuthContextValue["setShiftActive"]>(
    (active) => {
      setSession((prev) => {
        if (!prev) return prev;
        const next: AuthSession = {
          ...prev,
          user: { ...prev.user, shiftActive: active },
        };
        persistSession(next);
        return next;
      });
    },
    []
  );

  const switchPersona = useCallback<AuthContextValue["switchPersona"]>(
    (persona) => {
      const user = seedUser(persona);
      const now = Date.now();
      const nextSession: AuthSession = {
        user,
        issuedAt: now,
        expiresAt: now + SESSION_TTL_MS,
      };
      persistPersonaOverride(persona);
      persistSession(nextSession);
      setSession(nextSession);
      setStatus("authenticated");
    },
    []
  );

  const signOut = useCallback<AuthContextValue["signOut"]>(() => {
    setSession(null);
    setStatus("guest");
    persistSession(null);
    setPendingChallenge(null);
    persistPendingChallenge(null);
    persistPersonaOverride(null);
  }, []);

  const clearPendingChallenge = useCallback<
    AuthContextValue["clearPendingChallenge"]
  >(() => {
    setPendingChallenge(null);
    persistPendingChallenge(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      persona: session?.user.persona ?? null,
      status,
      pendingChallenge,
      requestOtp,
      verifyOtp,
      register,
      acceptInvite,
      signInWithProvider,
      patchUser,
      completeOnboarding,
      setActivationStatus,
      setShiftActive,
      switchPersona,
      signOut,
      clearPendingChallenge,
    }),
    [
      session,
      status,
      pendingChallenge,
      requestOtp,
      verifyOtp,
      register,
      acceptInvite,
      signInWithProvider,
      patchUser,
      completeOnboarding,
      setActivationStatus,
      setShiftActive,
      switchPersona,
      signOut,
      clearPendingChallenge,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within <AuthProvider>");
  }
  return ctx;
}
