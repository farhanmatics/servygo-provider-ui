/**
 * Demo auth constants for the provider portal.
 * Mock-data only; `123456` is the universal OTP for every flow.
 */
export const DEMO_OTP = "123456";

export const SESSION_STORAGE_KEY = "servygo.provider.session";
export const PENDING_CHALLENGE_KEY = "servygo.provider.pendingChallenge";
export const PERSONA_OVERRIDE_KEY = "servygo.provider.personaOverride";
export const ONBOARDING_DRAFT_KEY = "servygo.provider.onboardingDraft";

export const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

/**
 * Hard-coded demo accounts the PersonaSwitcher can swap between without
 * needing to run through the OTP flow. Also used as the default seed when
 * `register` / `invite` flows don't capture all fields.
 */
export const DEMO_ACCOUNTS = {
  individual: {
    id: "usr_prov_ind_001",
    firstName: "Dana",
    lastName: "Okafor",
    email: "dana.okafor@servygo.test",
    phone: "+1 (306) 555-0118",
  },
  company: {
    id: "usr_prov_co_001",
    firstName: "Priya",
    lastName: "Raman",
    email: "priya@brightsquare.co",
    phone: "+1 (306) 555-0202",
    organizationName: "BrightSquare Services",
    organizationId: "org_brightsquare_001",
  },
  worker: {
    id: "usr_prov_wrk_001",
    firstName: "Marcus",
    lastName: "Teller",
    email: "marcus.t@brightsquare.co",
    phone: "+1 (306) 555-0177",
    workerTitle: "Lead cleaner",
    organizationId: "org_brightsquare_001",
    organizationName: "BrightSquare Services",
  },
} as const;
