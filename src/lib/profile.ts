export type ConnectionScope = "block" | "neighborhood" | "borough" | "citywide";

export type Profile = {
  name: string;
  bio: string;
  borough: string; // slug from the profile form: "brooklyn", "staten-island", ...
  neighborhood: string;
  block: string;
  skillsHave: string[];
  skillsNeed: string[];
  hobbies: string[];
  music: string[];
  connectionScope: ConnectionScope;
};

export const STORAGE_KEY = "amplifai.profile.v1";

const SCOPES: ConnectionScope[] = ["block", "neighborhood", "borough", "citywide"];

// Shown on /matches until the visitor creates their own profile.
export const DEMO_PROFILE: Profile = {
  name: "Sample neighbor",
  bio: "",
  borough: "brooklyn",
  neighborhood: "Bed-Stuy",
  block: "",
  skillsHave: ["Cooking", "Photography"],
  skillsNeed: ["Plumbing", "Coding", "Carpentry"],
  hobbies: ["Gardening", "Basketball", "Movies"],
  music: ["Hip Hop", "R&B", "Salsa"],
  connectionScope: "citywide",
};

const strings = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").slice(0, 100) : [];
const text = (v: unknown, max = 500): string => (typeof v === "string" ? v.slice(0, max) : "");

/** Validates anything read back from storage: it is user-editable, so never trust its shape. */
export function parseProfile(raw: unknown): Profile | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  return {
    name: text(r.name, 100),
    bio: text(r.bio),
    borough: text(r.borough, 50),
    neighborhood: text(r.neighborhood, 100),
    block: text(r.block, 100),
    skillsHave: strings(r.skillsHave),
    skillsNeed: strings(r.skillsNeed),
    hobbies: strings(r.hobbies),
    music: strings(r.music),
    connectionScope: SCOPES.includes(r.connectionScope as ConnectionScope)
      ? (r.connectionScope as ConnectionScope)
      : "neighborhood",
  };
}

export function saveProfile(profile: Profile, storage: Storage = localStorage): void {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    /* private mode or full storage: matches just fall back to the sample profile */
  }
}

export function loadProfile(storage: Storage = localStorage): Profile | null {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    return raw ? parseProfile(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}
